// Gond creatures and celestial motifs, drawn with contour fills and fine ink.
// Each function returns an SVG string in world coordinates; `flip` mirrors about the anchor x.
import {
  F, TAU, add, arc, body, catmull, clamp, dist, dotD, ellipse, fill, line, lineD, lerp, mul, norm, polar,
  resample, rng, rotate, smoothD, sub, taper, brushD, uvRow, uvCol, Walker, dashD, scalePts,
} from './core.mjs';
import { C, shape, contourDashes, contourLines, dotsIn, dashFieldIn, hatchLines, scaleArcs, leafD, flower5 } from './gond.mjs';

// Map local coordinates (facing right, origin at the anchor) to world space.
const placer = (ox, oy, s, flip) => (p) => [ox + (flip ? -p[0] : p[0]) * s, oy + p[1] * s];

/* ---------- sun & moon ---------- */

export function sun(doc, cx, cy, R, { moon = false, rand = rng(17), face = true } = {}) {
  const pal = moon
    ? { disc: '#F6EFD8', ring: '#8FB5D3', ring2: C.white, beads: '#DDE8F0', ray: '#3A4A6B', lips: C.rose, cheek: '#E8D9B8' }
    : { disc: C.marigoldLight, ring: C.red, ring2: C.marigold, beads: C.crimson, ray: C.ink, lips: C.red, cheek: C.marigold };
  let s = '';
  // rays: alternating long and short tapered strokes, some tipped with buds
  const n = 36;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rand.jit(0.02);
    const long = i % 2 === 0;
    const r0 = R * 1.14, r1 = R * (long ? 1.9 : 1.5) * (0.97 + rand() * 0.05);
    const pts = [polar([cx, cy], r0, a), polar([cx, cy], (r0 + r1) / 2, a + 0.012), polar([cx, cy], r1, a)];
    s += fill(brushD(pts, (t) => R * (long ? 0.04 : 0.032) * (1 - t * 0.85)), long ? pal.ray : (moon ? pal.ring : C.red));
    if (long && i % 4 === 0) {
      const tip = polar([cx, cy], r1 + R * 0.06, a);
      s += fill(leafD(polar([cx, cy], r1 - R * 0.02, a), polar([cx, cy], r1 + R * 0.16, a), R * 0.045), moon ? pal.ring : C.red);
      s += fill(dotD(tip[0], tip[1], R * 0.02), C.marigoldLight);
    } else if (long) {
      const tip = polar([cx, cy], r1 + R * 0.03, a);
      s += fill(dotD(tip[0], tip[1], R * 0.028), moon ? pal.ring : C.red);
    }
  }
  // petal ring
  const pn = 28;
  for (let i = 0; i < pn; i++) {
    const a = (i / pn) * TAU;
    const base = polar([cx, cy], R * 0.98, a), tip = polar([cx, cy], R * 1.2, a);
    const d = leafD(base, tip, R * 0.075);
    s += fill(d, i % 2 ? pal.ring : pal.ring2) + line(d, C.ink, R * 0.012);
  }
  // bead ring and face disc
  const ringPoly = ellipse(cx, cy, R, R, 0, 90);
  s += shape(ringPoly, { fill: pal.ring2, sw: R * 0.018, amp: 0.3 }).svg;
  for (let i = 0; i < 40; i++) { const p = polar([cx, cy], R * 0.9, (i / 40) * TAU); s += fill(dotD(p[0], p[1], R * 0.035), pal.beads); }
  const facePoly = ellipse(cx, cy, R * 0.8, R * 0.8, 0, 90);
  s += shape(facePoly, { fill: pal.disc, sw: R * 0.02, amp: 0.3 }).svg;
  s += line(contourLines(facePoly, { spacing: R * 0.045, levels: 3, start: R * 0.04 }), moon ? '#C7B98F' : C.marigoldDeep, R * 0.008);
  if (face) s += sunFace(cx, cy + R * 0.02, R * 0.72, pal);
  return s;
}

function sunFace(cx, cy, r, pal) {
  const k = r / 100;
  const P = (x, y) => [cx + x * k, cy + y * k];
  let s = '';
  for (const side of [-1, 1]) {
    const eye = [P(-58 * side, -4), P(-40 * side, -22), P(-14 * side, -8), P(-36 * side, 4)];
    s += fill(smoothD(eye, true), C.white) + line(smoothD(eye, true), C.ink, 2.4 * k);
    const pc = P(-34 * side, -8);
    s += fill(dotD(pc[0], pc[1], 8 * k), C.ink) + fill(dotD(pc[0] + 2 * k, pc[1] - 2 * k, 2.4 * k), C.white);
    s += line(smoothD([P(-66 * side, -18), P(-44 * side, -36), P(-12 * side, -26)]), C.ink, 3 * k);
    s += line(smoothD([P(-60 * side, -1), P(-40 * side, 10), P(-16 * side, 2)]), C.ink, 1.2 * k);
    const ch = P(-50 * side, 28);
    s += fill(dotD(ch[0], ch[1], 12 * k), pal.cheek, 'opacity=".55"');
  }
  s += line(smoothD([P(-4, -24), P(-6, 8), P(-14, 22), P(0, 30), P(10, 24)]), C.ink, 2.2 * k);
  const lips = [P(-26, 46), P(-10, 38), P(0, 42), P(10, 38), P(26, 46), P(0, 58)];
  s += fill(smoothD(lips, true), pal.lips) + line(smoothD(lips, true), C.ink, 1.6 * k) + line(smoothD([P(-24, 46), P(0, 47), P(24, 46)]), C.ink, 1.2 * k);
  const b = P(0, -48);
  s += fill(dotD(b[0], b[1], 6 * k), C.red) + fill(dotD(b[0], b[1] - 12 * k, 2.6 * k), C.red);
  return s;
}

/* ---------- peacock ---------- */

export function peacock(doc, ox, oy, s, { flip = false, rand = rng(31), pal = {} } = {}) {
  const P = placer(ox, oy, s, flip);
  const col = { body: C.blue, neck: C.blue, wing: C.leaf, tail: '#2B7A4B', feather: C.gold, ...pal };
  let out = '';
  const W = (w) => w * s;

  // tail: a long drooping train
  const tail = body([[-28, -112], [-110, -98], [-200, -66], [-280, -18]].map(P), (u) => W(44 + 58 * Math.sin(Math.PI * Math.min(1, u * 0.85)) + 6 * u), { capEnd: true, capDepth: 0.55 });
  const tailSh = shape(tail.outline, { fill: col.tail, sw: W(1.8), amp: W(0.6) });
  out += tailSh.fillOnly;
  let strands = '';
  for (let v = -0.85; v <= 0.86; v += 0.17) strands += smoothD(uvRow(tail, v, 0.02, 0.98, 40));
  out += line(strands, col.feather, W(0.9), 'opacity=".85"');
  let eyes = '';
  for (let u = 0.2; u < 0.97; u += 0.1) {
    for (let v = -0.7 + ((Math.round(u * 10) % 2) * 0.17); v <= 0.72; v += 0.34) {
      const c = tail.uv(u, v);
      const a = tail.uv(Math.min(1, u + 0.02), v);
      const ang = Math.atan2(a[1] - c[1], a[0] - c[0]);
      const sz = W(9 + 7 * u);
      const eye = (k, color) => fill(smoothD(ellipse(c[0], c[1], sz * k, sz * 0.72 * k, ang, 24), true), color);
      eyes += eye(1, '#3E9A62') + eye(0.78, C.gold) + eye(0.58, '#1E7F8C') + eye(0.38, C.navy) + fill(dotD(c[0] + Math.cos(ang) * sz * 0.1, c[1] + Math.sin(ang) * sz * 0.1, sz * 0.14), C.ink);
    }
  }
  out += doc.clipped(tailSh.d, eyes) + tailSh.strokeOnly;

  // legs
  for (const lx of [-4, 16]) {
    const top = P([lx, -80]), foot = P([lx + 4, 0]);
    out += line(lineD([top, lerp(top, foot, 0.5), foot]), C.ink, W(3));
    for (const t of [-14, 0, 14]) out += line(lineD([foot, P([lx + 4 + t, 2])]), C.ink, W(2));
  }

  // body
  const bodyPoly = ellipse(P([0, -112])[0], P([0, -112])[1], W(56), W(40), flip ? 0.35 : -0.35, 80);
  const bs = shape(bodyPoly, { fill: col.body, sw: W(1.8), amp: W(0.5) });
  out += bs.fillOnly + doc.clipped(bs.d, line(scaleArcs(bodyPoly, { size: W(11), rings: 2 }), C.white, W(0.9), 'opacity=".9"'));
  // wing
  const wing = [[-40, -118], [-10, -140], [30, -128], [36, -108], [0, -96], [-34, -104]].map(P);
  const ws = shape(wing, { fill: col.wing, sw: W(1.4), curve: true, amp: W(0.4) });
  out += bs.strokeOnly + ws.fillOnly + fill(dotsIn(catmull(wing, true, 8), { spacing: W(6.5), r: W(1.3), rand }), C.marigoldLight) + ws.strokeOnly;

  // neck and head
  const neck = body([[26, -134], [44, -172], [54, -214], [60, -248]].map(P), (u) => W(30 - 16 * u));
  const ns = shape(neck.outline, { fill: col.neck, sw: W(1.6), amp: W(0.4) });
  let nd = '';
  for (const v of [-0.5, 0, 0.5]) nd += dashesAlongRow(neck, v, W(4), W(3), W(1.3), rand);
  out += ns.fillOnly + fill(nd, C.white) + ns.strokeOnly;
  const hc = P([63, -256]);
  out += shape(ellipse(hc[0], hc[1], W(14), W(12), 0, 30), { fill: col.neck, sw: W(1.6), amp: W(0.3) }).svg;
  const beak = [P([74, -262]), P([94, -254]), P([74, -250])];
  out += fill(lineD(beak, true), C.marigold) + line(lineD(beak, true), C.ink, W(1.2));
  const e = P([67, -259]);
  out += fill(dotD(e[0], e[1], W(4.6)), C.white) + line(dotD(e[0], e[1], W(4.6)), C.ink, W(0.9)) + fill(dotD(e[0] + (flip ? -1 : 1) * W(1), e[1], W(2.2)), C.ink);
  out += line(smoothD([P([60, -262]), P([66, -266]), P([74, -262])]), C.white, W(1.4));
  for (const [dx, dy] of [[-16, -40], [-6, -46], [4, -48], [14, -44]]) {
    const b0 = P([60, -266]), tip = P([60 + dx, -266 + dy]);
    out += line(lineD([b0, tip]), C.ink, W(1.3)) + fill(dotD(tip[0], tip[1], W(4)), C.gold) + line(dotD(tip[0], tip[1], W(4)), C.ink, W(0.9));
  }
  return out;
}

function dashesAlongRow(b, v, dash, gap, w, rand) {
  const row = uvRow(b, v, 0.04, 0.96, 30);
  const wk = new Walker(row);
  let d = '';
  for (let t = rand() * gap; t < wk.length - dash; t += dash + gap) d += dashD(wk.at(t), wk.at(t + dash), w);
  return d;
}

/* ---------- fish ---------- */

export function fish(doc, ox, oy, s, { flip = false, rand = rng(41), pal = {} } = {}) {
  const P = placer(ox, oy, s, flip);
  const col = { body: C.red, head: C.marigoldLight, tail: C.marigold, fin: C.greenDeep, band: C.white, dash: C.ink, ...pal };
  const W = (w) => w * s;
  const b = body([[-130, 0], [-50, -8], [40, -6], [132, 4]].map(P), (u) => W(118 * Math.pow(Math.sin(Math.PI * (0.05 + u * 0.9)), 0.78)));
  const seg = (u0, u1) => [...Array.from({ length: 31 }, (_, i) => b.uv(u0 + ((u1 - u0) * i) / 30, 1)), ...Array.from({ length: 31 }, (_, i) => b.uv(u1 - ((u1 - u0) * i) / 30, -1))];
  let out = '';
  const tp = [[-124, 0], [-176, -48], [-196, -62], [-172, 0], [-196, 64], [-176, 52]].map(P);
  const tail = shape(tp, { fill: col.tail, sw: W(1.8) });
  out += tail.fillOnly + doc.clipped(tail.d, line(hatchLines(tp, { angle: 0, spacing: W(5) }), C.ink, W(1))) + tail.strokeOnly;
  const dorsal = shape([[-70, -52], [-40, -96], [14, -98], [40, -56]].map(P), { fill: col.fin, sw: W(1.6), curve: true });
  const pelvic = shape([[-30, 48], [-6, 84], [30, 84], [28, 50]].map(P), { fill: col.fin, sw: W(1.6), curve: true });
  out += dorsal.fillOnly + doc.clipped(dorsal.d, line(hatchLines(dorsal.d ? [[-70, -52], [40, -98]].map(P) : [], { angle: Math.PI / 2, spacing: W(5) }), C.white, W(0.8))) + dorsal.strokeOnly;
  out += pelvic.svg;
  // body: rows of fish-scale arcs with a dot in each; head: fine stipple (after the Gond fish reference)
  const main = seg(0, 0.74);
  const ms = shape(main, { fill: col.body, sw: 0 });
  out += ms.fillOnly + doc.clipped(ms.d, line(scaleArcs(main, { size: W(22), rings: 3, flip: !flip }), col.dash, W(1.2), 'opacity=".7"') + fill(dotsIn(main, { spacing: W(22), r: W(1.8), rand, margin: W(3) }), col.band));
  const head = seg(0.74, 1);
  out += shape(head, { fill: col.head, sw: 0 }).fillOnly + fill(dotsIn(head, { spacing: W(3.4), r: W(0.55), rand, margin: W(1), jitter: 0.4 }), C.ink);
  out += line(smoothD(uvRow(b, 0, 0.04, 0.72, 40)), col.band, W(5)) + fill(uvRow(b, 0, 0.06, 0.7, 18).map(([x, y]) => dotD(x, y, W(1.6))).join(''), C.ink);
  out += shape(b.outline, { sw: W(2.2) }).strokeOnly;
  out += line(smoothD(Array.from({ length: 12 }, (_, i) => b.uv(0.74 + 0.05 * Math.sin((Math.PI * i) / 11), -1 + (2 * i) / 11))), C.ink, W(2));
  const e = b.uv(0.88, flip ? 0.25 : -0.25);
  out += fill(dotD(e[0], e[1], W(9)), C.white) + line(dotD(e[0], e[1], W(9)), C.ink, W(1.6)) + fill(dotD(e[0] + (flip ? -1 : 1) * W(1.5), e[1], W(4.6)), C.ink);
  return out;
}

/* ---------- small bird ---------- */

export function bird(doc, ox, oy, s, { flip = false, rand = rng(51), pal = {}, pose = 'perch' } = {}) {
  const P = placer(ox, oy, s, flip);
  const col = { body: C.blue, wing: C.red, belly: C.marigoldLight, beak: C.marigold, ...pal };
  const W = (w) => w * s;
  let out = '';
  const tail = [[-46, -18], [-92, -40], [-98, -30], [-94, -14], [-50, -6]].map(P);
  const ts = shape(tail, { fill: col.wing, sw: W(1.4), curve: true });
  out += ts.fillOnly + doc.clipped(ts.d, line(hatchLines(tail, { angle: 0.3, spacing: W(4) }), C.ink, W(0.8))) + ts.strokeOnly;
  if (pose === 'perch') for (const lx of [-6, 8]) out += line(lineD([P([lx, 8]), P([lx - 2, 26])]), C.ink, W(2)) + line(lineD([P([lx - 2, 26]), P([lx - 10, 28])]) + lineD([P([lx - 2, 26]), P([lx + 6, 29])]), C.ink, W(1.4));
  const bp = [[-50, -12], [-20, -36], [26, -34], [44, -18], [36, 6], [0, 14], [-36, 4]].map(P);
  const bs = shape(bp, { fill: col.body, sw: W(1.6), curve: true });
  const bpoly = catmull(bp, true, 8);
  out += bs.fillOnly + fill(contourDashes(bpoly, { spacing: W(4.6), dash: W(4), gap: W(2.6), w: W(1.1), rand }), C.white) + bs.strokeOnly;
  const wing = [[-34, -14], [-8, -30], [22, -22], [8, -4], [-20, 0]].map(P);
  const wsh = shape(wing, { fill: col.wing, sw: W(1.3), curve: true });
  out += wsh.fillOnly + fill(dotsIn(catmull(wing, true, 8), { spacing: W(5), r: W(1.1), rand }), C.marigoldLight) + wsh.strokeOnly;
  const hc = P([44, -30]);
  out += shape(ellipse(hc[0], hc[1], W(13), W(12), 0, 26), { fill: col.body, sw: W(1.5) }).svg;
  const bk = [P([54, -34]), P([70, -28]), P([54, -24])];
  out += fill(lineD(bk, true), col.beak) + line(lineD(bk, true), C.ink, W(1));
  const e = P([48, -32]);
  out += fill(dotD(e[0], e[1], W(3.6)), C.white) + fill(dotD(e[0], e[1], W(1.8)), C.ink);
  return out;
}

/* ---------- lotus ---------- */

export function lotus(doc, cx, cy, s, { rand = rng(61), tone = 0, open = 1 } = {}) {
  const pal = tone ? { a: C.lotusDeep, b: C.lotus, c: '#FAD0DA' } : { a: C.lotus, b: '#F7BCCB', c: '#FDE3E9' };
  const petal = (rot, len, wid, color) => {
    const base = [cx, cy], tip = polar(base, len * s, -Math.PI / 2 + rot);
    const d = leafD(base, tip, wid * s, 0);
    return fill(d, color) + line(d, C.roseDeep, 1.1 * s) + line(lineD([lerp(base, tip, 0.15), lerp(base, tip, 0.85)]), C.roseDeep, 0.6 * s, 'opacity=".6"');
  };
  let out = '';
  const spread = 0.55 + 0.45 * open;
  out += petal(-1.25 * spread, 52, 17, pal.a) + petal(1.25 * spread, 52, 17, pal.a);
  out += petal(-0.8 * spread, 60, 19, pal.b) + petal(0.8 * spread, 60, 19, pal.b);
  out += petal(-0.36 * spread, 66, 20, pal.a) + petal(0.36 * spread, 66, 20, pal.a);
  out += petal(0, 70, 21, pal.c);
  const cup = [[cx - 30 * s, cy - 6 * s], [cx, cy + 10 * s], [cx + 30 * s, cy - 6 * s], [cx, cy + 2 * s]];
  out += fill(smoothD(cup, true), C.marigold) + line(smoothD(cup, true), C.ink, 1 * s);
  return out;
}

export function lilyPad(doc, cx, cy, rx, ry, { rand = rng(62), color = C.leaf, vein = C.leafLight } = {}) {
  const notch = rand() * TAU;
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const a = notch + 0.18 + (i / 60) * (TAU - 0.36);
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  pts.push([cx, cy]);
  const sh = shape(pts, { fill: color, stroke: C.leafDark, sw: 1.2, amp: 0.5 });
  let v = '';
  for (let k = 1; k < 9; k++) {
    const a = notch + 0.18 + (k / 9) * (TAU - 0.36);
    v += lineD([[cx, cy], [cx + Math.cos(a) * rx * 0.9, cy + Math.sin(a) * ry * 0.9]]);
  }
  return sh.fillOnly + line(v, vein, 0.8) + sh.strokeOnly;
}

/* ---------- elephant (caparisoned, facing right, feet on y = 0) ---------- */

export function elephant(doc, ox, oy, s, { flip = false, rand = rng(71), pal = {} } = {}) {
  const P = placer(ox, oy, s, flip);
  const W = (w) => w * s;
  const col = { skin: '#C23C75', skinDark: '#8E1F52', far: '#A52F63', border: C.maroon, field: C.greenDeep, trim: C.gold, ...pal };
  const pts = (arr) => arr.map(P);
  let out = '';

  const leg = (x0, x1, far) => {
    const poly = pts([[x0, -170], [x1, -170], [x1 + 2, -16], [x1 + 6, 0], [x0 - 6, 0], [x0 - 2, -16]]);
    const sh = shape(poly, { fill: far ? col.far : col.skin, sw: W(1.6), amp: W(0.5) });
    let l = sh.fillOnly + fill(contourDashes(poly, { spacing: W(6), dash: W(5), gap: W(3.5), w: W(1.2), rand, levels: 2 }), col.skinDark) + sh.strokeOnly;
    for (let k = 0; k < 3; k++) { const c = P([x0 + 5 + k * ((x1 - x0 - 10) / 2), -2]); l += fill(`M${F(c[0] - W(5))} ${F(c[1])}a${F(W(5))} ${F(W(5))} 0 0 1 ${F(W(10))} 0Z`, C.white); }
    const band = pts([[x0 - 2, -44], [x1 + 2, -44], [x1 + 2, -34], [x0 - 2, -34]]);
    l += fill(lineD(band, true), C.gold) + line(lineD(band, true), C.goldDeep, W(0.8));
    for (let k = 0; k < 4; k++) { const b = P([x0 + 3 + k * ((x1 - x0) / 3.4), -29]); l += fill(dotD(b[0], b[1], W(3.2)), C.gold) + line(dotD(b[0], b[1], W(3.2)), C.goldDeep, W(0.6)); }
    return l;
  };
  out += leg(-116, -78, true) + leg(64, 102, true);
  out += line(smoothD(pts([[-172, -196], [-188, -150], [-190, -104]])), C.ink, W(2.4)) + fill(leafD(P([-190, -108]), P([-192, -76]), W(5)), C.ink);
  // body
  const bodyPoly = catmull(pts([[-176, -170], [-168, -246], [-110, -304], [-20, -318], [70, -302], [120, -262], [132, -190], [106, -128], [-10, -122], [-140, -128], [-174, -140]]), true, 10);
  const bs = shape(bodyPoly, { fill: col.skin, sw: W(1.8), amp: W(0.6) });
  out += bs.fillOnly + fill(contourDashes(bodyPoly, { spacing: W(7), dash: W(6), gap: W(4), w: W(1.3), rand }), col.skinDark) + fill(dotsIn(bodyPoly, { spacing: W(13), r: W(1.4), rand }), C.white) + bs.strokeOnly;
  out += leg(-160, -120, false) + leg(90, 130, false);

  // jhool: bordered cloth over the back with a fringe
  const cloth = catmull(pts([[-128, -300], [-40, -322], [52, -312], [96, -270], [88, -176], [-10, -164], [-138, -172], [-150, -240]]), true, 10);
  const cs = shape(cloth, { fill: col.border, sw: W(1.6), amp: W(0.4) });
  out += cs.fillOnly;
  const field = catmull(pts([[-108, -284], [-38, -302], [36, -294], [70, -262], [66, -196], [-8, -188], [-116, -194], [-126, -242]]), true, 10);
  const fs = shape(field, { fill: col.field, sw: W(1.2), amp: W(0.3) });
  let inner = fs.fillOnly + doc.clipped(fs.d, line(scaleArcs(field, { size: W(14), rings: 2 }), '#9ED4A9', W(1)));
  const mc = P([-24, -244]);
  inner += fill(dotD(mc[0], mc[1], W(26)), col.border) + line(dotD(mc[0], mc[1], W(26)), C.gold, W(2));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const p = polar(mc, W(19), a); inner += fill(leafD(mc, p, W(4)), C.gold); }
  inner += fill(dotD(mc[0], mc[1], W(6)), C.red) + fs.strokeOnly;
  out += inner;
  // gold dotted border ring between cloth edge and field
  const f1 = catmull(pts([[-118, -292], [-39, -312], [44, -303], [83, -266], [77, -186], [-9, -176], [-127, -183], [-138, -241]]), true, 10);
  out += fill(resample(f1, W(8), true).map(([x, y]) => dotD(x, y, W(2))).join(''), C.gold) + cs.strokeOnly;
  const hem = resample(pts([[-146, -206], [-138, -172], [-10, -164], [88, -176], [92, -200]]), W(9));
  for (const p of hem) out += line(lineD([p, [p[0], p[1] + W(12)]]), C.gold, W(1.5)) + fill(dotD(p[0], p[1] + W(14), W(2.6)), C.red);

  // trunk, head, ear
  const trunk = body(pts([[222, -214], [246, -162], [252, -100], [240, -48], [216, -22], [200, -32]]), (u) => W(52 - 36 * u), { capEnd: true, capDepth: 0.9 });
  const ts = shape(trunk.outline, { fill: col.skin, sw: W(1.7), amp: W(0.4) });
  let rings = '';
  for (let u = 0.1; u < 0.95; u += 0.065) rings += smoothD(uvCol(trunk, u, -0.9, 0.9, 6));
  out += ts.fillOnly + line(rings, col.skinDark, W(1.1)) + ts.strokeOnly;
  for (const [u, rr] of [[0.18, 8], [0.4, 7], [0.6, 6], [0.78, 5]]) { const c = trunk.uv(u, 0); out += flower5(c[0], c[1], W(rr), { petal: C.white, center: C.red }); }
  const head = catmull(pts([[80, -296], [128, -344], [192, -344], [238, -300], [246, -222], [228, -168], [186, -152], [122, -172]]), true, 10);
  const hs = shape(head, { fill: col.skin, sw: W(1.8), amp: W(0.5) });
  out += hs.fillOnly + fill(dotsIn(head, { spacing: W(12), r: W(1.3), rand }), C.white) + hs.strokeOnly;
  const ear = catmull(pts([[104, -292], [160, -302], [186, -240], [178, -168], [138, -138], [104, -176], [94, -246]]), true, 10);
  const es = shape(ear, { fill: col.far, sw: W(1.6), amp: W(0.5) });
  out += es.fillOnly + line(contourLines(ear, { spacing: W(5.5), levels: 4 }), '#F3B5CE', W(0.9)) + fill(dotsIn(ear, { spacing: W(9), r: W(1.4), rand, margin: W(26) }), C.marigoldLight) + es.strokeOnly;
  // forehead jewellery: gold chain across the dome with a pendant, and a rosette
  const chain = resample(catmull(pts([[176, -330], [206, -300], [226, -262], [232, -226]]), false, 10), W(7));
  out += fill(chain.map(([x, y]) => dotD(x, y, W(3))).join(''), C.gold) + line(chain.map(([x, y]) => `M${F(x - W(3))} ${F(y)}a${F(W(3))} ${F(W(3))} 0 1 0 ${F(W(6))} 0a${F(W(3))} ${F(W(3))} 0 1 0 ${F(-W(6))} 0`).join(''), C.goldDeep, W(0.6));
  const pd = P([234, -214]);
  out += fill(leafD(pd, [pd[0], pd[1] + W(22)], W(7)), C.gold) + line(leafD(pd, [pd[0], pd[1] + W(22)], W(7)), C.goldDeep, W(0.8)) + fill(dotD(pd[0], pd[1] + W(12), W(3)), C.red);
  const ro = P([204, -318]);
  out += flower5(ro[0], ro[1], W(9), { petal: C.marigoldLight, center: C.red });
  const tusk = body(pts([[210, -176], [236, -150], [264, -146], [280, -158]]), (u) => W(12 - 10 * u), { capEnd: true });
  out += shape(tusk.outline, { fill: C.white, sw: W(1.3) }).svg;
  const e = P([196, -262]);
  out += fill(smoothD(ellipse(e[0], e[1], W(9), W(5.5), 0, 20), true), C.white) + line(smoothD(ellipse(e[0], e[1], W(9), W(5.5), 0, 20), true), C.ink, W(1.3)) + fill(dotD(e[0] + (flip ? -1 : 1) * W(1.5), e[1], W(3)), C.ink);
  out += line(smoothD(pts([[182, -270], [196, -276], [210, -270]])), C.ink, W(1.4));
  return out;
}

/* ---------- Pichwai cow (facing right, hooves on y = 0) ---------- */

export function cow(doc, ox, oy, s, { flip = false, rand = rng(81), pal = {} } = {}) {
  const P = placer(ox, oy, s, flip);
  const W = (w) => w * s;
  const col = { hide: '#FBF4E6', far: '#EADFC9', shade: '#D9B8A8', border: C.red, field: C.greenDeep, center: C.marigold, hoof: '#8E2A1F', ...pal };
  const pts = (arr) => arr.map(P);
  let out = '';
  const leg = (x0, x1, far) => {
    const poly = pts([[x0 - 2, -112], [x1 + 2, -112], [x1 + 1, -66], [x1 - 2, -40], [x1, -12], [x0, -12], [x0 - 1, -40], [x0 + 1, -66]]);
    let l = shape(poly, { fill: far ? col.far : col.hide, stroke: '#6B4A3A', sw: W(1.3), amp: W(0.3) }).svg;
    const hoof = pts([[x0 - 1, -12], [x1 + 1, -12], [x1 + 3, 0], [x0 - 3, 0]]);
    l += fill(lineD(hoof, true), col.hoof) + line(lineD(hoof, true), C.ink, W(0.8));
    l += line(lineD(pts([[x0 - 1, -30], [x1 + 1, -30]])), C.gold, W(4));
    for (let k = 0; k < 3; k++) {
      const b = P([x0 + 1 + k * ((x1 - x0) / 2.2), -24]);
      const d = `M${F(b[0] - W(3))} ${F(b[1] + W(4))}Q${F(b[0])} ${F(b[1] - W(4))} ${F(b[0] + W(3))} ${F(b[1] + W(4))}Z`;
      l += fill(d, C.gold) + line(d, C.goldDeep, W(0.5));
    }
    return l;
  };
  out += leg(-108, -90, true) + leg(96, 114, true);
  // tail hanging from the rump to the hocks, with a tuft
  out += line(smoothD(pts([[-150, -168], [-162, -120], [-164, -60], [-160, -34]])), '#6B4A3A', W(2.4));
  out += fill(leafD(P([-160, -44]), P([-158, -8]), W(7)), '#4A3226');
  // body: deep chest, rounded rump, pronounced hump
  const bodyPoly = catmull(pts([[-156, -150], [-138, -196], [-60, -212], [40, -208], [96, -214], [118, -246], [146, -242], [166, -206], [170, -150], [150, -104], [90, -94], [-60, -92], [-134, -100], [-158, -120]]), true, 10);
  const bs = shape(bodyPoly, { fill: col.hide, stroke: '#6B4A3A', sw: W(1.6), amp: W(0.5) });
  out += bs.fillOnly + line(contourLines(bodyPoly, { spacing: W(4), levels: 2, start: W(3) }), col.shade, W(1.1));
  for (const [x, y] of fieldDots(bodyPoly, W(36), W(14), rand)) out += handprint(x, y, W(9), rand.jit(0.35), rand.pick(['#E0552E', '#D9452A', '#EA6A30']));
  out += bs.strokeOnly;
  out += leg(-138, -118, false) + leg(124, 144, false);
  // blanket
  const blanket = catmull(pts([[-108, -212], [-10, -218], [80, -212], [88, -160], [84, -118], [-10, -112], [-104, -118], [-114, -166]]), true, 8);
  const bl = shape(blanket, { fill: col.border, sw: W(1.4), amp: W(0.3) });
  out += bl.fillOnly + fill(resample(catmull(pts([[-100, -204], [-10, -210], [72, -204], [79, -160], [76, -125], [-10, -120], [-96, -125], [-105, -166]]), true, 8), W(7), true).map(([x, y]) => dotD(x, y, W(1.8))).join(''), C.gold);
  const field = catmull(pts([[-90, -196], [-10, -201], [64, -196], [69, -160], [66, -133], [-10, -128], [-86, -133], [-94, -166]]), true, 8);
  const fs = shape(field, { fill: col.field, sw: W(1), amp: W(0.2) });
  out += fs.fillOnly + doc.clipped(fs.d, line(scaleArcs(field, { size: W(12), rings: 2 }), '#9ED4A9', W(0.9))) + fs.strokeOnly;
  const mc = P([-12, -164]);
  out += fill(dotD(mc[0], mc[1], W(22)), col.center) + line(dotD(mc[0], mc[1], W(22)), C.ink, W(1));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; out += fill(leafD(mc, polar(mc, W(18), a), W(3.4)), C.red); }
  out += fill(dotD(mc[0], mc[1], W(5)), C.gold) + bl.strokeOnly;
  for (const p of resample(pts([[-104, -118], [-10, -112], [84, -118]]), W(8))) out += line(lineD([p, [p[0], p[1] + W(10)]]), C.gold, W(1.3)) + fill(dotD(p[0], p[1] + W(12), W(2.2)), C.marigold);
  // neck with dewlap
  const neck = catmull(pts([[140, -226], [180, -246], [212, -232], [220, -180], [198, -140], [164, -122], [146, -150]]), true, 8);
  out += shape(neck, { fill: col.hide, stroke: '#6B4A3A', sw: W(1.5), amp: W(0.4) }).svg + line(contourLines(neck, { spacing: W(4), levels: 1, start: W(3) }), col.shade, W(1));
  // horns: short, curving outward and up, painted in bands
  for (const [a, b, c] of [[[214, -256], [204, -284], [214, -306]], [[228, -254], [242, -280], [236, -304]]]) {
    const hb = body(pts([a, b, c]), (u) => W(12 - 9 * u), { capEnd: true });
    const hs = shape(hb.outline, { fill: C.gold, stroke: C.ink, sw: W(1.2) });
    let bands = '';
    for (let u = 0.15; u < 0.9; u += 0.2) bands += smoothD(uvCol(hb, u, -1, 1, 4));
    out += hs.fillOnly + line(bands, C.red, W(2.4)) + hs.strokeOnly;
  }
  // head: broad forehead, long face, wide muzzle
  const head = catmull(pts([[186, -246], [216, -262], [244, -254], [266, -214], [284, -174], [282, -152], [258, -146], [230, -164], [204, -196]]), true, 8);
  const hs = shape(head, { fill: col.hide, stroke: '#6B4A3A', sw: W(1.6), amp: W(0.4) });
  out += hs.fillOnly + line(contourLines(head, { spacing: W(4), levels: 1, start: W(3) }), col.shade, W(1));
  // painted forehead
  const fh = catmull(pts([[222, -250], [240, -246], [250, -222], [238, -214], [226, -226]]), true, 6);
  out += fill(smoothD(fh, true), C.marigold, 'opacity=".85"') + fill(dotsIn(fh, { spacing: W(4.5), r: W(0.9), rand }), C.red);
  out += hs.strokeOnly;
  const muzzle = catmull(pts([[264, -176], [284, -170], [286, -152], [266, -148], [256, -160]]), true, 6);
  out += fill(smoothD(muzzle, true), C.lotus) + line(smoothD(muzzle, true), '#6B4A3A', W(1)) + fill(dotD(P([276, -160])[0], P([276, -160])[1], W(2)), '#6B4A3A');
  const ear = pts([[208, -244], [166, -262], [176, -242], [202, -232]]);
  out += shape(ear, { fill: col.hide, stroke: '#6B4A3A', sw: W(1.3), curve: true }).svg + fill(leafD(P([204, -240]), P([178, -253]), W(3.4)), C.lotus);
  // kohl-rimmed almond eye
  const e = P([240, -212]);
  const eye = ellipse(e[0], e[1], W(10), W(5), flip ? -0.5 : 0.5, 20);
  out += fill(smoothD(eye, true), C.white) + line(smoothD(eye, true), C.ink, W(1.8)) + fill(dotD(e[0], e[1], W(3)), C.ink);
  out += line(lineD([P([231, -219]), P([224, -226])]), C.ink, W(1.4)) + line(smoothD(pts([[230, -222], [242, -228], [252, -218]])), C.ink, W(1.2));
  // necklaces and a bell
  const beads = (arr, r, pattern) => resample(catmull(pts(arr), false, 10), W(r * 2.1)).map(([x, y], i) => {
    const k = pattern[i % pattern.length];
    return k === 'g' ? fill(dotD(x, y, W(r)), C.gold) + line(dotD(x, y, W(r)), C.goldDeep, W(0.5)) : fill(dotD(x, y, W(r)), k === 'o' ? C.marigold : C.red);
  }).join('');
  out += beads([[180, -244], [190, -204], [204, -176], [220, -166]], 3.6, 'ooog');
  out += beads([[172, -236], [176, -194], [190, -156], [210, -146]], 3.2, 'gr');
  const bell = P([198, -146]);
  const bd = `M${F(bell[0] - W(7))} ${F(bell[1] + W(10))}Q${F(bell[0] - W(7))} ${F(bell[1] - W(6))} ${F(bell[0])} ${F(bell[1] - W(6))}Q${F(bell[0] + W(7))} ${F(bell[1] - W(6))} ${F(bell[0] + W(7))} ${F(bell[1] + W(10))}Z`;
  out += fill(bd, C.gold) + line(bd, C.goldDeep, W(0.6)) + fill(dotD(bell[0], bell[1] + W(12), W(2.6)), C.goldDeep);
  return out;
}

function fieldDots(poly, spacing, margin, rand) {
  const out = [];
  const b = poly.reduce((a, [x, y]) => ({ x0: Math.min(a.x0, x), y0: Math.min(a.y0, y), x1: Math.max(a.x1, x), y1: Math.max(a.y1, y) }), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
  for (let y = b.y0 + margin; y < b.y1 - margin; y += spacing * 0.86) {
    for (let x = b.x0 + margin + ((Math.round(y / spacing) % 2) * spacing) / 2; x < b.x1 - margin; x += spacing) {
      const p = [x + rand.jit(spacing * 0.2), y + rand.jit(spacing * 0.2)];
      if (insidePoly(p, poly) && minEdge(p, poly) > margin) out.push(p);
    }
  }
  return out;
}
function insidePoly(p, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function minEdge(p, poly) {
  let m = Infinity;
  for (let i = 0; i < poly.length; i++) m = Math.min(m, dist(p, poly[i]));
  return m;
}
// Kumkum handprint, as painted on Pichwai cows.
function handprint(x, y, r, rot, color) {
  const R = (px, py) => { const c = Math.cos(rot), sn = Math.sin(rot); return [x + (px * c - py * sn) * r, y + (px * sn + py * c) * r]; };
  let d = smoothD([R(-0.55, -0.1), R(0.55, -0.1), R(0.6, 0.55), R(0, 0.85), R(-0.6, 0.55)], true);
  for (const [fx, len] of [[-0.45, 0.75], [-0.15, 0.95], [0.15, 0.95], [0.45, 0.72]]) d += leafD(R(fx, -0.05), R(fx * 1.1, -0.05 - len), r * 0.13);
  d += leafD(R(-0.5, 0.35), R(-1.05, -0.05), r * 0.13);
  return fill(d, color);
}
function tinyFlower(x, y, r, color) {
  let d = '';
  for (let i = 0; i < 5; i++) { const p = polar([x, y], r * 0.62, (i / 5) * TAU); d += dotD(p[0], p[1], r * 0.36); }
  return fill(d, color) + fill(dotD(x, y, r * 0.26), C.marigoldLight);
}

/* ---------- flying bird ---------- */

export function flyingBird(doc, ox, oy, s, { flip = false, rand = rng(91), pal = {} } = {}) {
  const P = placer(ox, oy, s, flip);
  const W = (w) => w * s;
  const col = { body: C.ink, wing: C.ink, ...pal };
  const wingA = [[-6, -2], [-30, -34], [-58, -40], [-40, -22], [-24, -2]].map(P);
  const wingB = [[4, -4], [22, -40], [46, -52], [34, -26], [16, -2]].map(P);
  let out = shape(wingA, { fill: col.wing, sw: W(1.2), curve: true }).svg;
  const bodyP = [[-34, 2], [-10, -8], [22, -8], [40, -2], [22, 6], [-10, 8]].map(P);
  out += shape(bodyP, { fill: col.body, sw: W(1.2), curve: true }).svg;
  out += shape(wingB, { fill: col.wing, sw: W(1.2), curve: true }).svg;
  const bk = [P([40, -4]), P([50, 0]), P([40, 2])];
  out += fill(lineD(bk, true), C.marigold);
  return out;
}

/* ---------- dancing peacock: profile body with the fan raised behind ---------- */

export function peacockDancing(doc, ox, oy, s, { flip = false, rand = rng(95) } = {}) {
  const P = placer(ox, oy, s, flip);
  const W = (w) => w * s;
  let out = '';
  // the fan: quills radiating from the rump with rings of eyes
  const hub = [-10, -120];
  const n = 29;
  let quills = '', eyes = '';
  const fanOutline = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI + 0.05 + (i / (n - 1)) * (Math.PI - 0.1);
    const R = 200;
    fanOutline.push(P([hub[0] + Math.cos(a) * R * 1.08, hub[1] + Math.sin(a) * R * 0.95]));
    quills += lineD([P(hub), P([hub[0] + Math.cos(a) * R, hub[1] + Math.sin(a) * R * 0.9])]);
  }
  const fanPoly = [P(hub), ...fanOutline];
  const fs = shape(catmull(fanPoly, true, 6), { fill: '#2B7A4B', sw: W(1.6), amp: W(0.5) });
  out += fs.fillOnly + line(quills, C.gold, W(1));
  for (const [R, k, sz] of [[190, 29, 13], [150, 23, 12], [110, 17, 10], [72, 11, 8]]) {
    for (let i = 0; i < k; i++) {
      const a = Math.PI + 0.12 + (i / (k - 1)) * (Math.PI - 0.24);
      const c = P([hub[0] + Math.cos(a) * R, hub[1] + Math.sin(a) * R * 0.9]);
      const e = (m, colr) => fill(smoothD(ellipse(c[0], c[1], W(sz) * m, W(sz * 1.3) * m, a + Math.PI / 2, 22), true), colr);
      eyes += e(1, '#3E9A62') + e(0.78, C.gold) + e(0.58, '#1E7F8C') + e(0.38, C.navy) + fill(dotD(c[0], c[1], W(sz * 0.14)), C.ink);
    }
  }
  out += doc.clipped(fs.d, eyes) + fs.strokeOnly;
  // legs
  for (const lx of [-6, 14]) {
    const top = P([lx, -70]), foot = P([lx + 3, 0]);
    out += line(lineD([top, foot]), C.ink, W(3));
    for (const t of [-12, 0, 12]) out += line(lineD([foot, P([lx + 3 + t, 3])]), C.ink, W(2));
  }
  // body, wing, neck, head (reusing the standing peacock proportions)
  const bodyPoly = ellipse(P([4, -104])[0], P([4, -104])[1], W(46), W(40), flip ? 0.5 : -0.5, 60);
  const bs = shape(bodyPoly, { fill: C.blue, sw: W(1.8), amp: W(0.4) });
  out += bs.fillOnly + doc.clipped(bs.d, line(scaleArcs(bodyPoly, { size: W(10), rings: 2 }), C.white, W(0.9))) + bs.strokeOnly;
  const wing = [[-30, -112], [-4, -136], [26, -122], [30, -96], [-2, -86], [-28, -94]].map(P);
  const ws = shape(wing, { fill: C.leaf, sw: W(1.3), curve: true });
  out += ws.fillOnly + fill(dotsIn(catmull(wing, true, 8), { spacing: W(6), r: W(1.2), rand }), C.marigoldLight) + ws.strokeOnly;
  const neck = body([[24, -128], [38, -164], [44, -200], [52, -232]].map(P), (u) => W(28 - 14 * u));
  const ns = shape(neck.outline, { fill: C.blue, sw: W(1.5), amp: W(0.3) });
  let nd = '';
  for (const v of [-0.5, 0, 0.5]) nd += dashesAlongRow(neck, v, W(4), W(3), W(1.2), rand);
  out += ns.fillOnly + fill(nd, C.white) + ns.strokeOnly;
  const hc = P([55, -240]);
  out += shape(ellipse(hc[0], hc[1], W(13), W(11), 0, 26), { fill: C.blue, sw: W(1.5) }).svg;
  out += fill(lineD([P([65, -246]), P([84, -238]), P([65, -233])], true), C.marigold) + line(lineD([P([65, -246]), P([84, -238]), P([65, -233])], true), C.ink, W(1));
  const e = P([58, -243]);
  out += fill(dotD(e[0], e[1], W(4.2)), C.white) + fill(dotD(e[0] + (flip ? -1 : 1) * W(1), e[1], W(2)), C.ink);
  for (const [dx, dy] of [[-14, -38], [-4, -44], [6, -44], [14, -38]]) {
    const b0 = P([52, -250]), tip = P([52 + dx, -250 + dy]);
    out += line(lineD([b0, tip]), C.ink, W(1.2)) + fill(dotD(tip[0], tip[1], W(3.6)), C.gold);
  }
  return out;
}
