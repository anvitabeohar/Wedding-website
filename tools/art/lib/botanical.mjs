// Mughal-miniature botanicals and birds: painted banana plants, rose-ringed parakeets,
// flowering stems, pomegranates and the pair of long-winged birds. Softer outlines, feathered detail.
import {
  F, TAU, add, body, catmull, clamp, dist, dotD, ellipse, fill, line, lineD, lerp, mul, norm, polar,
  resample, rng, rotate, smoothD, sub, taper, brushD, uvRow, uvCol, Walker, dashD, circle,
} from './core.mjs';
import { C, shape, contourLines, dotsIn, scaleArcs, leafD, flower5 } from './gond.mjs';

const placer = (ox, oy, s, flip, rot = 0) => (p) => {
  const q = rotate([(flip ? -p[0] : p[0]) * s, p[1] * s], rot);
  return [ox + q[0], oy + q[1]];
};

/* ---------- watercolour: pigment blooms, paper grain and a darker rim ---------- */

export function watercolorFilter(doc, { w, h, id = 'wc', blot = 0.012, strength = 0.22, seed = 7 } = {}) {
  const fid = `${doc.id}${id}`;
  doc.def(`<filter id="${fid}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${blot}" numOctaves="3" seed="${seed}" result="n1"/>
    <feColorMatrix in="n1" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${1.6 * strength * 4} 0 0 0 ${-0.62 * strength * 4}" result="blot"/>
    <feFlood flood-color="#3B1A0C" result="dark"/>
    <feBlend in="SourceGraphic" in2="SourceGraphic" mode="multiply" result="deep"/>
    <feComposite in="deep" in2="blot" operator="in" result="pool"/>
    <feComposite in="pool" in2="SourceAlpha" operator="in" result="stainRaw"/>
    <feComponentTransfer in="stainRaw" result="stainIn"><feFuncA type="linear" slope=".7"/></feComponentTransfer>
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed + 5}" result="n2"/>
    <feColorMatrix in="n2" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .96  0 0 0 -2.4 1.1" result="grain"/>
    <feComposite in="grain" in2="SourceAlpha" operator="in" result="grainRaw"/>
    <feComponentTransfer in="grainRaw" result="grainIn"><feFuncA type="linear" slope=".4"/></feComponentTransfer>
    <feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="er"/>
    <feComposite in="SourceAlpha" in2="er" operator="out" result="rim"/>
    <feGaussianBlur in="rim" stdDeviation=".7" result="rimB"/>
    <feComposite in="dark" in2="rimB" operator="in" result="rimC"/>
    <feComponentTransfer in="rimC" result="rimSoft"><feFuncA type="linear" slope=".35"/></feComponentTransfer>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="stainIn"/><feMergeNode in="grainIn"/><feMergeNode in="rimSoft"/></feMerge>
  </filter>`);
  return `url(#${fid})`;
}

/* ---------- banana plant ---------- */

const SAGE = { base: '#A8BC6A', dark: '#6E8A3C', vein: '#7F9A48', rib: '#E3E6BE', edge: '#5C7431' };
const MINT = { base: '#93C8B2', dark: '#5E9C86', vein: '#6FAE98', rib: '#EAF3E6', edge: '#4F8A76' };

export function bananaPlant(doc, x, gy, s, { rand = rng(501), decorated = true } = {}) {
  const W = (v) => v * s;
  let out = '';
  // pseudostem
  const crown = [x + W(4), gy - W(470)];
  const trunk = body([[x, gy], [x - W(6), gy - W(220)], crown], (u) => W(30 - 12 * u));
  const ts = shape(trunk.outline, { fill: '#9AA25A', stroke: '#6B7436', sw: W(1.4), amp: W(0.4) });
  let stripes = '';
  for (const v of [-0.55, -0.1, 0.35, 0.7]) stripes += smoothD(uvRow(trunk, v, 0.02, 0.98, 20));
  out += ts.fillOnly + line(stripes, '#C9CD8C', W(1.2), 'opacity=".8"') + fill(lineD([...uvRow(trunk, 0.55, 0, 1, 20), ...uvRow(trunk, 1, 1, 0, 20)], true), '#7E873F', 'opacity=".5"') + ts.strokeOnly;
  // leaves: [angle (deg, 0 = up), length, width, droop, palette, decorated]
  const leaves = [
    [-78, 250, 62, 0.35, SAGE, false], [80, 260, 64, 0.4, SAGE, false],
    [-52, 300, 70, 0.18, MINT, true], [48, 300, 70, 0.2, MINT, true],
    [-22, 280, 60, 0.08, SAGE, false], [24, 290, 62, 0.08, SAGE, false],
    [-4, 320, 66, 0.02, MINT, true],
    [-118, 250, 62, 0.25, MINT, true], [120, 250, 60, 0.28, SAGE, false],
    [-140, 220, 56, 0.1, SAGE, false], [146, 230, 58, 0.12, MINT, true],
  ];
  // back leaves first: the ones pointing up, then the drooping side leaves in front
  const order = [...leaves].sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).reverse();
  for (const [deg, len, wid, droop, pal, deco] of order) {
    const a = (deg * Math.PI) / 180;
    const dir = [Math.sin(a), -Math.cos(a)];
    const side = Math.sign(dir[0]) || 1;
    // lower, more drooping leaves spring from lower down the stem
    const node = [crown[0], crown[1] + W(Math.min(90, Math.abs(deg) * 0.55))];
    const p0 = add(node, mul(dir, W(34)));
    const p1 = add(node, mul(dir, W(len * 0.55)));
    const p2 = add(add(node, mul(dir, W(len))), [0, W(len * droop)]);
    const mid = add(p1, [side * W(6), W(len * droop * 0.3)]);
    // stalk
    out += line(smoothD([node, lerp(node, p0, 0.5), p0]), '#7E8C44', W(4));
    const leaf = body([p0, mid, p2], (u) => W(wid) * Math.pow(Math.sin(Math.PI * clamp(0.04 + u * 0.93)), 0.62), { capEnd: true, capDepth: 0.5, n: 70 });
    const ls = shape(leaf.outline, { fill: pal.base, stroke: pal.edge, sw: W(1.1), amp: W(0.5), step: 3 });
    out += ls.fillOnly;
    // herringbone veins angled towards the tip
    let veins = '';
    for (let u = 0.04; u < 0.96; u += 0.016) {
      for (const sgn of [-1, 1]) veins += lineD([leaf.uv(u, 0), leaf.uv(Math.min(0.99, u + 0.05), sgn * 0.94)]);
    }
    out += doc.clipped(ls.d, line(veins, pal.vein, W(0.7), 'opacity=".75"'));
    out += line(smoothD(uvRow(leaf, 0, 0.0, 0.97, 30)), pal.rib, W(2.2));
    if (deco && decorated) out += leafMotifs(leaf, W, rand);
    out += ls.strokeOnly;
  }
  return out;
}

function leafMotifs(leaf, W, rand) {
  const ochre = '#E3A33B', deep = '#C9832A', olive = '#5E7A36';
  let s = '';
  const at = (u, v) => leaf.uv(u, v);
  const ang = (u) => { const a = leaf.uv(u, 0), b = leaf.uv(Math.min(1, u + 0.01), 0); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const us = [0.2, 0.38, 0.56, 0.74, 0.88];
  us.forEach((u, i) => {
    const c = at(u, 0), a = ang(u);
    const r = leaf.width(u) * 0.24;
    if (i % 2 === 0) {
      // six-petal flower
      let d = '';
      for (let k = 0; k < 6; k++) {
        const t = a + (k / 6) * TAU;
        const c1 = polar(c, r * 1.3, t - 0.42), c2 = polar(c, r * 1.3, t + 0.42);
        d += `M${F(c[0])} ${F(c[1])}C${F(c1[0])} ${F(c1[1])} ${F(c2[0])} ${F(c2[1])} ${F(c[0])} ${F(c[1])}Z`;
      }
      s += fill(d, ochre) + line(d, deep, W(0.6)) + fill(dotD(c[0], c[1], r * 0.22), '#FFF6DA');
    } else {
      // tulip bud with scroll curls either side
      const tip = polar(c, r * 1.1, a), base = polar(c, -r * 0.8, a);
      const l = polar(c, r * 0.75, a - Math.PI / 2), rr = polar(c, r * 0.75, a + Math.PI / 2);
      const d = `M${F(base[0])} ${F(base[1])}Q${F(l[0])} ${F(l[1])} ${F(tip[0])} ${F(tip[1])}Q${F(rr[0])} ${F(rr[1])} ${F(base[0])} ${F(base[1])}Z`;
      s += fill(d, ochre) + line(d, deep, W(0.6));
      for (const sg of [-1, 1]) {
        const cc = polar(c, r * 1.25, a + sg * Math.PI / 2);
        const sp = [];
        for (let k = 0; k <= 14; k++) sp.push(polar(cc, r * 0.42 * (1 - k / 18), a + sg * (k * 0.45)));
        s += line(smoothD(sp), ochre, W(1.2));
      }
    }
    // pair of small dark leaves between motifs
    const u2 = u + 0.09;
    if (u2 < 0.95) {
      const c2 = at(u2, 0), a2 = ang(u2), rl = leaf.width(u2) * 0.26;
      for (const sg of [-1, 1]) s += fill(leafD(c2, polar(c2, rl * 1.4, a2 + sg * 0.9), rl * 0.3), olive);
    }
  });
  return s;
}

/* ---------- rose-ringed parakeet (perched at origin, facing right) ---------- */

export function parrot(doc, ox, oy, s, { flip = false, rand = rng(511), rot = 0, pal = {} } = {}) {
  const P = placer(ox, oy, s, flip, rot);
  const W = (v) => v * s;
  const col = { body: '#7DCFA6', belly: '#A6E0BF', wing: '#4F9C62', wing2: '#6FB86C', tail: '#3E9C8C', tail2: '#6DB46A', beak: '#E0504A', ring: '#D9546E', ...pal };
  const pts = (a) => a.map(P);
  let out = '';
  // long tail feathers
  for (const [a, b, c, w, colr] of [[[-14, -20], [-30, 30], [-44, 96], 12, col.tail], [[-6, -18], [-18, 40], [-28, 110], 10, col.tail2]]) {
    const tb = body(pts([a, b, c]), (u) => W(w * (1 - u * 0.75)), { capEnd: true });
    const tsh = shape(tb.outline, { fill: colr, stroke: '#2F6E54', sw: W(0.9), amp: W(0.3) });
    out += tsh.fillOnly + line(smoothD(uvRow(tb, 0, 0, 0.98, 20)), '#CFEBD8', W(0.8)) + tsh.strokeOnly;
  }
  // body
  const bodyP = catmull(pts([[-8, -4], [-26, -30], [-28, -62], [-12, -92], [10, -104], [28, -100], [38, -84], [36, -58], [24, -28], [8, -6]]), true, 10);
  out += shape(bodyP, { fill: col.body, stroke: '#3E8A66', sw: W(1), amp: W(0.3) }).svg;
  const belly = catmull(pts([[6, -10], [22, -32], [32, -60], [30, -80], [18, -70], [8, -40]]), true, 8);
  out += fill(smoothD(belly, true), col.belly, 'opacity=".75"');
  // wing with scalloped coverts and long primaries
  const wing = catmull(pts([[-24, -80], [2, -94], [22, -72], [16, -36], [-6, -14], [-26, -30]]), true, 10);
  const ws = shape(wing, { fill: col.wing, stroke: '#2F6E48', sw: W(1), amp: W(0.3) });
  out += ws.fillOnly + doc.clipped(ws.d, line(scaleArcs(wing, { size: W(9), rings: 2, flip: true }), '#A9DDB2', W(0.8)));
  for (let k = 0; k < 6; k++) {
    const b0 = P([-16 + k * 5, -32 + k * 2]), b1 = P([-30 + k * 4, 6 + k * 3]);
    out += fill(leafD(b0, b1, W(3.4)), k % 2 ? col.wing2 : '#3F8A55') + line(leafD(b0, b1, W(3.4)), '#2F6E48', W(0.6));
  }
  out += ws.strokeOnly;
  // head, neck ring, beak, eye
  const head = catmull(pts([[12, -100], [20, -116], [36, -118], [48, -106], [46, -90], [34, -84], [20, -86]]), true, 8);
  out += shape(head, { fill: col.body, stroke: '#3E8A66', sw: W(1), amp: W(0.2) }).svg;
  out += line(smoothD(pts([[16, -88], [28, -82], [42, -84]])), col.ring, W(3));
  out += line(smoothD(pts([[38, -86], [44, -90], [46, -96]])), C.ink, W(1.8));
  const beak = catmull(pts([[44, -106], [54, -106], [60, -96], [56, -86], [50, -90], [46, -96]]), true, 6);
  out += fill(smoothD(beak, true), col.beak) + line(smoothD(beak, true), '#8E2A24', W(0.8));
  out += line(smoothD(pts([[52, -94], [58, -90]])), '#8E2A24', W(0.8));
  const e = P([36, -104]);
  out += fill(dotD(e[0], e[1], W(4.4)), '#F4E6A8') + fill(dotD(e[0], e[1], W(2.4)), C.ink) + fill(dotD(e[0] + W(0.8), e[1] - W(0.8), W(0.8)), C.white);
  // feet on the perch
  out += line(smoothD(pts([[-4, -8], [-2, 2], [6, 4]])), '#8A7A74', W(2.2)) + line(smoothD(pts([[6, -8], [8, 2], [14, 3]])), '#8A7A74', W(2.2));
  return out;
}

/* ---------- flowering stem with pink trumpet flowers ---------- */

export function trumpetFlower(x, y, r, ang, { col = '#E86F8E', deep = '#C23C5E', light = '#F6B3C4' } = {}) {
  let s = '';
  for (let k = 0; k < 5; k++) {
    const a = ang + (k - 2) * 0.42;
    const tip = polar([x, y], r * (k === 2 ? 1.25 : 1.05), a);
    s += fill(leafD([x, y], tip, r * 0.32), k % 2 ? col : light) + line(leafD([x, y], tip, r * 0.32), deep, r * 0.05);
  }
  const back = polar([x, y], -r * 0.7, ang);
  s += fill(leafD(back, [x, y], r * 0.2), deep);
  s += fill(dotD(x, y, r * 0.14), '#8E1F3E');
  return s;
}

export function flowerStem(doc, x, gy, s, { rand = rng(521) } = {}) {
  const W = (v) => v * s;
  let out = '';
  const stems = [
    { pts: [[0, 0], [-6, -120], [-40, -250], [-70, -330]], flowers: [0.55, 0.75, 0.92] },
    { pts: [[0, 0], [8, -140], [20, -300], [10, -420]], flowers: [0.5, 0.68, 0.84, 1] },
    { pts: [[0, 0], [10, -100], [60, -200], [110, -260]], flowers: [0.6, 0.82, 1] },
  ];
  // long grassy leaves
  for (const [dx, h, lean] of [[-4, 260, -0.35], [4, 300, 0.25], [0, 200, -0.12], [6, 230, 0.45]]) {
    const b = [x + W(dx), gy], t = [x + W(dx + lean * h), gy - W(h)];
    out += fill(leafD(b, t, W(9), W(lean * 20)), '#7FA38E') + line(leafD(b, t, W(9), W(lean * 20)), '#577D69', W(0.8)) + line(lineD([b, lerp(b, t, 0.9)]), '#A9C7B5', W(0.8));
  }
  for (const st of stems) {
    const pts = st.pts.map(([px, py]) => [x + W(px), gy + W(py)]);
    const dense = catmull(pts, false, 10);
    out += line(smoothD(dense), '#6F9480', W(3));
    const wk = new Walker(dense);
    for (const f of st.flowers) {
      const p = wk.at(wk.length * Math.min(0.999, f));
      const t = wk.tangent(wk.length * Math.min(0.999, f));
      const side = rand() < 0.5 ? -1 : 1;
      const ang = Math.atan2(t[1], t[0]) + side * 0.9;
      out += line(lineD([p, polar(p, W(14), ang)]), '#6F9480', W(1.6));
      out += trumpetFlower(...polar(p, W(20), ang), W(24), ang);
    }
  }
  return out;
}

/* ---------- pomegranate ---------- */

export function pomegranate(doc, x, y, r, { open = false, rand = rng(531) } = {}) {
  let s = '';
  const crownPts = [[-0.34, -0.82], [-0.26, -1.18], [-0.12, -0.92], [0, -1.24], [0.12, -0.92], [0.26, -1.18], [0.34, -0.82]].map(([a, b]) => [x + a * r, y + b * r]);
  s += fill(lineD(crownPts, true), '#A8203A') + line(lineD(crownPts, true), '#6E1024', r * 0.03);
  const fr = ellipse(x, y, r, r * 0.94, 0, 60);
  const fs = shape(fr, { fill: '#C4263F', stroke: '#7A1428', sw: r * 0.03, amp: r * 0.01 });
  s += fs.fillOnly;
  if (open) {
    const cut = ellipse(x + r * 0.05, y + r * 0.05, r * 0.6, r * 0.72, -0.2, 40);
    const cs = shape(cut, { fill: '#F4C9C4', stroke: '#B2465A', sw: r * 0.02 });
    s += cs.fillOnly + doc.clipped(cs.d, line(scaleArcs(cut, { size: r * 0.2, rings: 2 }), '#D0506A', r * 0.02)) + cs.strokeOnly;
  } else {
    s += doc.clipped(fs.d, line(scaleArcs(fr, { size: r * 0.34, rings: 1 }), '#E4687C', r * 0.025, 'opacity=".8"'));
  }
  s += fill(dotD(x - r * 0.4, y - r * 0.35, r * 0.16), '#FFFFFF', 'opacity=".25"') + fs.strokeOnly;
  return s;
}

/* ---------- long-winged bird in flight (for the pair) ---------- */

export function flyingPair(doc, cx, cy, s, { rand = rng(541) } = {}) {
  // two birds circling: one upside down above, one upright below, heads meeting in the middle
  return phoenix(doc, cx + 40 * s, cy - 210 * s, s, { rot: Math.PI, rand, pal: { body: '#2447B8', throat: '#F0A22E', tail: ['#1F8F86', '#2E8A55'] } })
    + phoenix(doc, cx - 40 * s, cy + 210 * s, s, { rot: 0, rand, pal: { body: '#7C8F35', throat: '#F0A22E', tail: ['#2E4FC9', '#1F8F86'] } });
}

export function phoenix(doc, ox, oy, s, { rot = 0, rand = rng(542), pal = {} } = {}) {
  // local frame: body at origin, head up (-y), wings arching out along x, tail fanning down
  const P = placer(ox, oy, s, false, rot);
  const W = (v) => v * s;
  const col = { body: '#2447B8', throat: '#F0A22E', beak: '#E85A1E', tail: ['#2E4FC9', '#1F8F86'], ...pal };
  const feather = (base, tip, w, colr) => {
    const d = smoothD(brushPolyRound(P(base), P(tip), W(w)), true);
    return fill(d, colr) + line(d, '#FFFDF6', W(1.1));
  };
  let out = '';
  // tail: two rows of rounded feathers fanning downward
  const tb = [0, 96];
  for (const [n, len, spread, w, colr] of [[15, 150, 1.25, 17, col.tail[0]], [11, 104, 1.05, 16, col.tail[1]], [7, 60, 0.8, 14, '#2E8A55']]) {
    for (let k = 0; k < n; k++) {
      const a = Math.PI / 2 + (k / (n - 1) - 0.5) * spread * 2;
      out += feather(tb, [Math.cos(a) * len, tb[1] + Math.sin(a) * len], w, colr);
    }
  }
  // wings: leading edge arches up and out; rows of feathers hang from it and fan at the tip
  for (const side of [-1, 1]) {
    const arm = catmull([[side * 26, -6], [side * 120, -64], [side * 230, -78], [side * 330, -40]], false, 16);
    const wk = new Walker(arm);
    const rows = [
      { len: 150, w: 19, colr: '#6E8A2C', n: 26, t0: 0.06 },
      { len: 104, w: 18, colr: '#2E8A55', n: 22, t0: 0.03 },
      { len: 64, w: 16, colr: '#1F8F86', n: 18, t0: 0.02 },
      { len: 34, w: 14, colr: col.body, n: 14, t0: 0.0 },
    ];
    for (const r of rows) {
      for (let k = r.n; k >= 0; k--) {
        const t = r.t0 + ((1 - r.t0) * k) / r.n;
        const p = wk.at(wk.length * t);
        const tg = wk.tangent(wk.length * t);
        const trailing = [-tg[1] * side, tg[0] * side]; // towards the tail side of the arm
        const fan = Math.pow(t, 2.2);
        const dir = norm(add(mul(trailing, 1 - fan * 0.8), mul(tg, fan * 1.1)));
        const L = r.len * (0.55 + 0.6 * t) * (0.92 + 0.1 * rand());
        out += feather(p, add(p, mul(dir, L)), r.w * (0.85 + 0.3 * (1 - t)), r.colr);
      }
    }
    // shoulder coverts in the body colour
    const armBody = body(arm.slice(0, Math.floor(arm.length * 0.62)).map(P), (u) => W(30 - 14 * u), { capEnd: true });
    out += shape(armBody.outline, { fill: col.body, stroke: '#FFFDF6', sw: W(1.1), amp: W(0.2) }).fillOnly;
  }
  // body, neck and head as one sinuous shape
  const prof = (u) => W(u < 0.16 ? 24 + (u / 0.16) * 58 : u < 0.36 ? 82 - ((u - 0.16) / 0.2) * 8 : u < 0.56 ? 74 - ((u - 0.36) / 0.2) * 42 : u < 0.92 ? 32 - ((u - 0.56) / 0.36) * 6 : 26 + ((u - 0.92) / 0.08) * 10);
  const neck = body([[0, 96], [0, 30], [-8, -40], [-12, -110], [8, -170], [36, -204]].map(P), prof, { n: 90, capEnd: true, capDepth: 0.9 });
  const ns = shape(neck.outline, { fill: col.body, stroke: 'rgba(20,20,40,.35)', sw: W(1), amp: W(0.3) });
  out += ns.fillOnly + line(smoothD(uvRow(neck, -0.62, 0.22, 0.86, 30)), col.throat, W(8), 'opacity=".95"') + ns.strokeOnly;
  const beak = [P([44, -214]), P([74, -236]), P([50, -196])];
  out += fill(lineD(beak, true), col.beak) + line(lineD(beak, true), '#8A2A10', W(0.8));
  const e = P([34, -208]);
  out += fill(dotD(e[0], e[1], W(8)), '#E24A1E') + fill(dotD(e[0], e[1], W(4)), C.ink) + fill(dotD(e[0] - W(1.2), e[1] - W(1.2), W(1.4)), C.white);
  return out;
}

// Rounded feather: thick in the middle, round at both ends.
function brushPolyRound(a, b, w) {
  const d = sub(b, a), L = Math.hypot(d[0], d[1]) || 1, t = [d[0] / L, d[1] / L], n = [-t[1], t[0]];
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, ww = (w / 2) * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.8)), 0.5);
    pts.push(add(add(a, mul(t, L * u)), mul(n, ww)));
  }
  for (let i = 10; i >= 0; i--) {
    const u = i / 10, ww = (w / 2) * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.8)), 0.5);
    pts.push(add(add(a, mul(t, L * u)), mul(n, -ww)));
  }
  return pts;
}
