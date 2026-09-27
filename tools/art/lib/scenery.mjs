// Scenery: Pichwai mango trees, the Hawa Mahal–style facade, swirl clouds, kites and Gond hills.
import {
  F, TAU, Field, add, arc, body, catmull, clamp, dist, dotD, ellipse, fill, line, lineD, lerp, mul, norm, polar,
  rect, resample, rng, rotate, smoothD, sub, taper, brushD, uvRow, uvCol, Walker, dashD, bbox, inside,
} from './core.mjs';
import { C, shape, contourDashes, contourLines, dotsIn, hatchLines, scaleArcs, leafD, flower5, marigold, dashFieldIn } from './gond.mjs';
import { bird, peacock } from './creatures.mjs';

export function scallop(cx, cy, rx, ry, n, bulge = 1.16) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU;
    const p0 = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    const p1 = [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry];
    const m = (a0 + a1) / 2;
    const c = [cx + Math.cos(m) * rx * bulge, cy + Math.sin(m) * ry * bulge];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, u = 1 - t;
      out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
    }
  }
  return out;
}

const LEAF_GREENS = ['#2E6B3A', '#3C7C44', '#245C33', '#4D8C47', '#1F5230'];

/* ---------- Pichwai mango tree ---------- */

export function mangoTree(doc, cx, gy, s, { rand = rng(101), peacockOnTop = true, parrots = 2, flip = false } = {}) {
  const W = (v) => v * s;
  let out = '';
  const dir = flip ? -1 : 1;
  // trunk and limbs
  const trunk = body([[cx, gy + W(4)], [cx + dir * W(6), gy - W(130)], [cx - dir * W(4), gy - W(250)]], (u) => W(50 - 22 * u));
  const ts = shape(trunk.outline, { fill: '#6B3B1F', sw: W(1.8) });
  let bark = '';
  for (const v of [-0.6, -0.2, 0.2, 0.6]) {
    const row = uvRow(trunk, v, 0.02, 0.98, 30);
    const wk = new Walker(row);
    for (let t = rand() * W(6); t < wk.length - W(5); t += W(9)) bark += dashD(wk.at(t), wk.at(t + W(5)), W(1.4));
  }
  out += ts.fillOnly + fill(bark, '#E8C9A0') + ts.strokeOnly;
  for (const [ex, ey] of [[-120, -330], [110, -340], [0, -380]]) {
    out += fill(brushD([[cx, gy - W(236)], [cx + W(ex * 0.45), gy + W(ey * 0.82)], [cx + W(ex), gy + W(ey)]], taper(W(18), 0.3, W(4))), '#6B3B1F');
  }
  // crown
  const ccx = cx, ccy = gy - W(420), rx = W(210), ry = W(180);
  const crown = scallop(ccx, ccy, rx, ry, 22, 1.12);
  const cs = shape(crown, { fill: '#1B432A', sw: W(1.8), amp: W(0.6) });
  out += cs.fillOnly;
  const f = new Field(crown, Math.max(2, W(4)));
  const centers = f.dots(W(28), { margin: W(6), rand, jitter: 0.25 }).sort((a, b) => a[1] - b[1]);
  let leaves = '';
  const byColor = {};
  for (const c of centers) {
    const n = 8, rot = rand() * TAU;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * TAU + rand.jit(0.12);
      const tip = polar(c, W(24 + rand() * 6), a);
      const colr = rand.pick(LEAF_GREENS);
      (byColor[colr] = byColor[colr] || []).push(leafD(polar(c, W(3), a), tip, W(6.2)));
      leaves += lineD([polar(c, W(4), a), polar(c, W(20), a)]);
    }
  }
  // leaves may poke a little past the scalloped edge, but no further
  const clipD = smoothD(scallop(ccx, ccy, rx * 1.05, ry * 1.05, 22, 1.12), true);
  let leafSvg = '';
  for (const [colr, ds] of Object.entries(byColor)) leafSvg += fill(ds.join(''), colr);
  leafSvg += line(leaves, '#8DBF6A', W(0.7), 'opacity=".75"');
  out += doc.clipped(clipD, leafSvg);
  // mangoes
  const mangoSpots = f.dots(W(58), { margin: W(18), rand, jitter: 0.35 });
  for (const [mx, my] of mangoSpots) {
    const k = 1 + Math.floor(rand() * 3);
    for (let j = 0; j < k; j++) {
      const x = mx + (j - (k - 1) / 2) * W(15), y = my + (j % 2) * W(6);
      const rot = rand.jit(0.4);
      out += line(lineD([[x, y - W(12)], [mx, my - W(20)]]), '#4A2E14', W(1.2));
      const m = ellipse(x, y, W(8.5), W(12.5), rot, 22);
      out += fill(smoothD(m, true), rand.pick(['#F4B63A', '#F29A2E', '#F7C84A'])) + fill(dotD(x + W(3), y + W(4), W(4.4)), '#E0602E', 'opacity=".55"');
      out += fill(dotD(x - W(3), y - W(4), W(2.2)), '#FFF3C4', 'opacity=".8"') + line(smoothD(m, true), '#7A4A12', W(0.9));
    }
  }
  // blossoms
  for (const [x, y] of f.dots(W(44), { margin: W(10), rand, jitter: 0.4 })) out += flower5(x, y, W(4.5), { petal: C.white, center: C.marigold, rot: rand() });
  out += cs.strokeOnly;
  // birds
  const perch = f.dots(W(90), { margin: W(40), rand, jitter: 0.3 });
  for (let i = 0; i < Math.min(parrots, perch.length); i++) {
    const [px, py] = perch[Math.floor((i + 0.5) * (perch.length / parrots))] || perch[i];
    out += bird(doc, px, py, s * 0.55, { flip: i % 2 === 1, rand, pal: { body: '#5CAA3E', wing: C.leaf, beak: C.red } });
  }
  if (peacockOnTop) out += peacock(doc, ccx - dir * W(30), ccy - ry + W(22), s * 0.45, { flip, rand });
  return out;
}

/* ---------- Hawa Mahal–style facade ---------- */

export function hawaMahal(doc, cx, gy, s, { rand = rng(111) } = {}) {
  // Front elevation: rows of projecting jharokhas that narrow into a rounded crown.
  const W = (v) => v * s;
  const col = { wall: '#A9533F', bay: '#C9735D', bayDark: '#B0604B', line: '#FBE6DA', win: '#F2CFC2', green: '#1F6B4A', dome: '#CF826C', gold: '#D8A94A' };
  const jid = doc.uid('jali');
  doc.def(`<pattern id="${jid}" width="${W(5)}" height="${W(5)}" patternUnits="userSpaceOnUse"><circle cx="${W(2.5)}" cy="${W(2.5)}" r="${W(1)}" fill="#A9533F" opacity=".8"/></pattern>`);
  const L = (d, w = 1.2) => line(d, col.line, W(w));
  let out = '';

  const archWin = (xc, y0, y1, w, green = true) => {
    const pts = [[xc - w / 2, y1], [xc - w / 2, y0 + w * 0.5], ...catmull([[xc - w / 2, y0 + w * 0.5], [xc - w * 0.26, y0 + w * 0.1], [xc, y0], [xc + w * 0.26, y0 + w * 0.1], [xc + w / 2, y0 + w * 0.5]], false, 6), [xc + w / 2, y1]];
    const d = smoothD(pts, true);
    let o = fill(d, col.win) + fill(d, `url(#${jid})`);
    if (green) o += fill(lineD(rect(xc - w * 0.16, y1 - (y1 - y0) * 0.34, w * 0.32, (y1 - y0) * 0.3), true), col.green);
    return o + L(d, 1);
  };
  const onion = (xc, yb, w) => {
    const d = smoothD([[xc - w / 2, yb], [xc - w * 0.52, yb - w * 0.35], [xc - w * 0.2, yb - w * 0.78], [xc, yb - w * 1.02], [xc + w * 0.2, yb - w * 0.78], [xc + w * 0.52, yb - w * 0.35], [xc + w / 2, yb]], true);
    let o = fill(d, col.dome) + L(d, 1.1);
    o += L(`M${F(xc)} ${F(yb - w)}L${F(xc)} ${F(yb - w * 0.1)}M${F(xc - w * 0.26)} ${F(yb - w * 0.7)}Q${F(xc - w * 0.3)} ${F(yb - w * 0.3)} ${F(xc - w * 0.34)} ${F(yb)}M${F(xc + w * 0.26)} ${F(yb - w * 0.7)}Q${F(xc + w * 0.3)} ${F(yb - w * 0.3)} ${F(xc + w * 0.34)} ${F(yb)}`, 0.7);
    o += line(lineD([[xc, yb - w * 1.02], [xc, yb - w * 1.32]]), col.gold, W(1.8)) + fill(dotD(xc, yb - w * 1.2, W(2.4)), col.gold);
    return o;
  };
  const bangaldar = (x0, x1, yb) => {
    const xc = (x0 + x1) / 2, w = x1 - x0;
    const d = smoothD([[x0 - W(4), yb], [x0 + w * 0.05, yb - w * 0.2], [xc, yb - w * 0.36], [x1 - w * 0.05, yb - w * 0.2], [x1 + W(4), yb]], true);
    let o = fill(d, col.dome) + L(d, 1.1);
    for (const k of [0.25, 0.5, 0.75]) o += L(`M${F(x0 + w * k)} ${F(yb)}Q${F(x0 + w * k + (xc - x0 - w * k) * 0.3)} ${F(yb - w * 0.18)} ${F(xc)} ${F(yb - w * 0.34)}`, 0.6);
    for (const x of [x0 + W(4), x1 - W(4)]) o += line(lineD([[x, yb - W(4)], [x, yb - W(18)]]), col.gold, W(1.6)) + fill(dotD(x, yb - W(20), W(2.2)), col.gold);
    return o;
  };
  const bay = (x0, x1, yb, h, big) => {
    const xc = (x0 + x1) / 2, w = x1 - x0;
    const yt = yb - h;
    let o = '';
    // bracket base tapering down
    const base = [[x0, yb - h * 0.1], [x1, yb - h * 0.1], [x1 - w * 0.12, yb + h * 0.04], [x0 + w * 0.12, yb + h * 0.04]];
    o += fill(lineD(base, true), col.bayDark) + L(lineD(base, true), 1);
    o += L(`M${F(x0 + w * 0.06)} ${F(yb - h * 0.04)}H${F(x1 - w * 0.06)}`, 0.7);
    // body
    const body = rect(x0, yt + h * 0.18, w, h * 0.72);
    o += fill(lineD(body, true), col.bay) + fill(lineD(rect(x1 - w * 0.14, yt + h * 0.18, w * 0.14, h * 0.72), true), col.bayDark) + L(lineD(body, true), 1.2);
    const wy0 = yt + h * 0.28, wy1 = yb - h * 0.2;
    if (big) {
      o += archWin(xc, wy0, wy1, w * 0.34) + archWin(x0 + w * 0.17, wy0 + h * 0.1, wy1, w * 0.18, false) + archWin(x1 - w * 0.17, wy0 + h * 0.1, wy1, w * 0.18, false);
    } else o += archWin(xc, wy0, wy1, w * 0.52);
    // railing
    o += fill(resample([[x0 + W(3), yb - h * 0.14], [x1 - W(3), yb - h * 0.14]], W(5)).map(([x, y]) => dotD(x, y, W(0.9))).join(''), col.line);
    o += L(`M${F(x0)} ${F(yb - h * 0.1)}H${F(x1)}`, 1);
    // roof
    o += big ? bangaldar(x0, x1, yt + h * 0.18) : onion(xc, yt + h * 0.2, w * 0.86);
    return o;
  };
  const row = (width, yb, h) => {
    const S = 58, Lg = 104;
    const k = Math.max(1, Math.round((width - S) / (Lg + S)));
    const scale = W(width) / (S + k * (Lg + S));
    let x = cx - W(width) / 2;
    let o = fill(lineD(rect(cx - W(width) / 2, yb - W(h) * 0.92, W(width), W(h) * 0.92), true), col.wall);
    o += L(`M${F(cx - W(width) / 2)} ${F(yb)}H${F(cx + W(width) / 2)}`, 1.6);
    for (let i = 0; i < 2 * k + 1; i++) {
      const big = i % 2 === 1;
      const w = (big ? Lg : S) * scale;
      o += bay(x + W(3), x + w - W(3), yb, W(h) * (big ? 0.96 : 0.9), big);
      x += w;
    }
    return o;
  };
  // rows from the top down so lower roofs overlap the floor above
  const rows = [
    { w: 1100, h: 150 }, { w: 1100, h: 150 }, { w: 900, h: 140 }, { w: 660, h: 132 }, { w: 400, h: 124 },
  ];
  const base = 120;
  const ys = [];
  let y = gy - base;
  for (const r of rows) { ys.push(y); y -= W(r.h); }
  // crown: a large central dome flanked by small ones, forming the rounded top
  const topY = y;
  out += fill(lineD(rect(cx - W(170), topY - W(10), W(340), W(20)), true), col.wall);
  out += onion(cx - W(120), topY + W(6), W(54)) + onion(cx + W(120), topY + W(6), W(54));
  out += bay(cx - W(70), cx + W(70), topY + W(8), W(110), true);
  out += onion(cx, topY - W(96), W(96));
  for (let i = rows.length - 1; i >= 0; i--) out += row(rows[i].w, ys[i], rows[i].h);
  // shoulder turrets that round off each setback
  for (let i = 1; i < rows.length; i++) {
    for (const side of [-1, 1]) {
      const x = cx + side * (W(rows[i - 1].w) / 2 - W(34));
      out += onion(x, ys[i] + W(4), W(40));
    }
  }
  // ground floor arcade
  const g0 = cx - W(560), g1 = cx + W(560);
  out += fill(lineD(rect(g0, gy - base, g1 - g0, base), true), col.wall) + L(lineD(rect(g0, gy - base, g1 - g0, base), true), 1.6);
  const arches = 11;
  for (let i = 0; i < arches; i++) {
    const w = (g1 - g0) / arches, xc = g0 + w * (i + 0.5), big = i % 2 === 1;
    const aw = w * (big ? 0.62 : 0.5), ah = base * (big ? 0.78 : 0.62);
    out += fill(lineD(rect(xc - w * 0.46, gy - base + W(10), w * 0.92, base - W(10)), true), col.bay) + L(lineD(rect(xc - w * 0.46, gy - base + W(10), w * 0.92, base - W(10)), true), 1);
    out += archWin(xc, gy - ah, gy - W(6), aw, big);
  }
  return out;
}

function chhatri(xc, yb, w, col) {
  const dome = [[xc - w, yb], ...catmull([[xc - w, yb], [xc - w * 0.95, yb - w * 0.6], [xc - w * 0.4, yb - w * 1.05], [xc, yb - w * 1.3], [xc + w * 0.4, yb - w * 1.05], [xc + w * 0.95, yb - w * 0.6], [xc + w, yb]], false, 8)];
  let s = fill(smoothD(dome, true), col.dome) + line(smoothD(dome, true), col.line, Math.max(1, w * 0.07));
  s += line(`M${F(xc - w * 0.5)} ${F(yb - w * 0.2)}Q${F(xc)} ${F(yb - w * 0.5)} ${F(xc + w * 0.5)} ${F(yb - w * 0.2)}`, col.line, Math.max(0.6, w * 0.04));
  s += line(lineD([[xc, yb - w * 1.3], [xc, yb - w * 1.7]]), col.gold, Math.max(1, w * 0.1)) + fill(dotD(xc, yb - w * 1.5, w * 0.13), col.gold);
  return s;
}

/* ---------- clouds, kites, hills ---------- */

export function cloud(doc, cx, cy, s, { rand = rng(121), fillC = '#FBE3D2', stroke = '#C98468', lobes } = {}) {
  const W = (v) => v * s;
  const L = lobes || [[-62, 6, 26], [-30, -14, 32], [8, -22, 36], [46, -8, 30], [74, 8, 22], [12, 12, 30], [-24, 14, 24]];
  const circles = L.map(([x, y, r]) => [cx + W(x), cy + W(y), W(r)]);
  const outline = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * TAU;
    let best = 0;
    for (let r = 0; r < W(160); r += 0.8) {
      const p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      if (circles.some(([x, y, rr]) => (p[0] - x) ** 2 + (p[1] - y) ** 2 <= rr * rr)) best = r;
    }
    outline.push([cx + Math.cos(a) * best, cy + Math.sin(a) * best]);
  }
  const sh = shape(outline, { fill: fillC, stroke, sw: W(1.6), amp: W(0.3), step: 2 });
  let spirals = '';
  for (const [x, y, r] of circles.slice(0, 5)) {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(polar([x, y + r * 0.1], r * 0.72 * (1 - t * 0.85), -Math.PI * 0.2 + t * TAU * 1.4)); }
    spirals += smoothD(pts);
  }
  return sh.fillOnly + doc.clipped(sh.d, line(spirals, stroke, W(1.1))) + sh.strokeOnly;
}

export function kite(doc, x, y, s, rot = 0, { colors = [C.red, C.marigoldLight], rand = rng(131), string = [-1, 1] } = {}) {
  const W = (v) => v * s;
  const R = (p) => rotate([x + W(p[0]), y + W(p[1])], rot, [x, y]);
  const top = R([0, -44]), right = R([34, 0]), bottom = R([0, 50]), left = R([-34, 0]);
  let out = '';
  // string trailing away
  const far = [x + string[0] * W(900), y + string[1] * W(900)];
  out += line(smoothD([bottom, lerp(bottom, far, 0.5).map((v, i) => v + (i ? W(40) : 0)), far]), '#6B4A3A', W(0.8), 'opacity=".7"');
  out += fill(lineD([top, bottom, left], true), colors[0]) + fill(lineD([top, right, bottom], true), colors[1]);
  out += line(lineD([top, right, bottom, left], true), C.ink, W(1.4)) + line(lineD([top, bottom]), C.ink, W(1.2));
  out += line(smoothD([left, R([0, -18]), right]), C.ink, W(1));
  const t0 = R([0, 50]), t1 = R([-12, 72]), t2 = R([12, 72]);
  out += fill(lineD([t0, t1, t2], true), colors[0]) + line(lineD([t0, t1, t2], true), C.ink, W(1));
  out += fill(dotD(R([0, -2])[0], R([0, -2])[1], W(5)), C.white);
  return out;
}

export function hills(doc, x0, x1, yTop, yBottom, { rand = rng(141), fills = ['#2E5B3C', '#24503A'], lines: lc = '#4F8A5C', waves = 3, amp = 26 } = {}) {
  let out = '';
  for (let k = 0; k < waves; k++) {
    const y = yTop + ((yBottom - yTop) * k) / (waves + 0.6);
    const pts = [[x0, yBottom]];
    for (let x = x0; x <= x1 + 1; x += (x1 - x0) / 60) pts.push([x, y + Math.sin((x - x0) / (x1 - x0) * TAU * (1.2 + k * 0.4) + k * 1.7) * amp - amp * 0.3]);
    pts.push([x1, yBottom]);
    const sh = shape(pts, { fill: fills[k % fills.length], sw: 1.6, amp: 0.6 });
    out += sh.fillOnly + doc.clipped(sh.d, line(scaleArcs(pts, { size: 24 + k * 4, rings: 3 }), lc, 1)) + sh.strokeOnly;
  }
  return out;
}
