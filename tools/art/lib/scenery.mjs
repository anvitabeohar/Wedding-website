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
  const W = (v) => v * s;
  const col = { wall: '#E8927E', back: '#D47D69', deep: '#B85C4E', line: '#FFF3E8', win: '#6E2430', dome: '#F0A690', gold: C.gold };
  const tiers = [
    { w: 1060, h: 150 }, { w: 920, h: 136 }, { w: 770, h: 128 }, { w: 600, h: 120 }, { w: 430, h: 112 },
  ];
  const baseH = 130;
  let out = '';
  // compute tier boxes bottom -> top
  let yb = gy - baseH;
  const boxes = tiers.map((t) => { const b = { ...t, x0: cx - W(t.w) / 2, x1: cx + W(t.w) / 2, y1: yb, y0: yb - W(t.h) }; yb = b.y0; return b; });
  // crown on top
  const top = boxes[boxes.length - 1];
  const crownPts = catmull([[cx - W(150), top.y0 + W(6)], [cx - W(120), top.y0 - W(40)], [cx - W(40), top.y0 - W(96)], [cx, top.y0 - W(128)], [cx + W(40), top.y0 - W(96)], [cx + W(120), top.y0 - W(40)], [cx + W(150), top.y0 + W(6)]], false, 10);
  out += shape(crownPts, { fill: col.wall, stroke: col.deep, sw: W(1.6), closed: true }).svg;
  out += line(smoothD(crownPts.map(([x, y]) => [cx + (x - cx) * 0.86, top.y0 + (y - top.y0) * 0.82])), col.line, W(2));
  out += chhatri(cx, top.y0 - W(118), W(34), col);
  out += line(lineD([[cx, top.y0 - W(170)], [cx, top.y0 - W(214)]]), col.deep, W(2)) + fill(lineD([[cx, top.y0 - W(214)], [cx + W(34), top.y0 - W(204)], [cx, top.y0 - W(194)]], true), C.red);
  for (const dx of [-100, 100]) out += chhatri(cx + W(dx), top.y0 - W(28), W(24), col);
  // tiers from the top down so the front ones overlap; each floor's domes stand against the sky
  const glass = [C.greenDeep, C.turmeric, C.red, C.blue];
  for (let k = boxes.length - 1; k >= 0; k--) {
    const b = boxes[k];
    const up = boxes[k + 1] || { x0: cx - W(150), x1: cx + W(150) };
    const yt = b.y0 + W(30);
    out += fill(lineD(rect(up.x0, b.y0 - W(2), up.x1 - up.x0, W(34)), true), col.deep);
    out += fill(lineD(rect(b.x0, yt, b.x1 - b.x0, b.y1 - yt), true), col.back);
    const n = Math.max(3, Math.round((b.x1 - b.x0) / W(62)));
    const bw = (b.x1 - b.x0) / n;
    for (let i = 0; i < n; i++) {
      const x0 = b.x0 + i * bw + W(3), x1 = x0 + bw - W(6), xc = (x0 + x1) / 2;
      const ybot = b.y1 - W(12);
      out += fill(lineD(rect(x0, yt, x1 - x0, ybot - yt), true), col.wall);
      out += fill(lineD(rect(x1 - (x1 - x0) * 0.16, yt, (x1 - x0) * 0.16, ybot - yt), true), col.back);
      out += line(lineD(rect(x0, yt, x1 - x0, ybot - yt), true), col.line, W(1.4));
      // arched window: coloured glass fanlight over a lattice
      const ww = (x1 - x0) * 0.6, wy0 = yt + W(14), wy1 = ybot - W(14);
      const win = [[xc - ww / 2, wy1], [xc - ww / 2, wy0 + ww * 0.45], ...catmull([[xc - ww / 2, wy0 + ww * 0.45], [xc - ww * 0.25, wy0 + ww * 0.08], [xc, wy0], [xc + ww * 0.25, wy0 + ww * 0.08], [xc + ww / 2, wy0 + ww * 0.45]], false, 6), [xc + ww / 2, wy1]];
      const wd = smoothD(win, true);
      const fan = rect(xc - ww / 2, wy0 - W(2), ww, ww * 0.5);
      out += fill(wd, col.win) + doc.clipped(wd, fill(lineD(fan, true), glass[(i + k) % glass.length], 'opacity=".85"') + line(hatchLines(win, { angle: Math.PI / 4, spacing: W(4.5) }) + hatchLines(win, { angle: -Math.PI / 4, spacing: W(4.5) }), '#F8D5C6', W(0.7), 'opacity=".6"')) + line(wd, col.line, W(1.4));
      // balcony with a railing and brackets
      out += fill(lineD(rect(x0 - W(3), ybot - W(8), x1 - x0 + W(6), W(8)), true), col.deep) + line(lineD([[x0 - W(3), ybot - W(8)], [x1 + W(3), ybot - W(8)]]), col.line, W(1.1));
      out += fill(resample([[x0, ybot - W(12)], [x1, ybot - W(12)]], W(5)).map(([x, y]) => dotD(x, y, W(1.1))).join(''), col.line);
      for (const bx of [x0 + W(6), x1 - W(6)]) out += fill(lineD([[bx - W(4), ybot], [bx + W(4), ybot], [bx, ybot + W(10)]], true), col.deep);
      // roof: curved bangaldar roofs alternating with little domes
      if ((i + k) % 2 === 0) {
        const roof = [[x0 - W(5), yt + W(2)], ...catmull([[x0 - W(5), yt + W(2)], [xc, yt - W(20)], [x1 + W(5), yt + W(2)]], false, 10)];
        out += fill(smoothD(roof, true), col.dome) + line(smoothD(roof, true), col.line, W(1.4));
        out += line(lineD([[xc, yt - W(10)], [xc, yt - W(24)]]), col.gold, W(1.6)) + fill(dotD(xc, yt - W(26), W(2.6)), col.gold);
      } else out += chhatri(xc, yt + W(2), (x1 - x0) * 0.36, col);
    }
    // cornice with a dotted band
    out += fill(lineD(rect(b.x0 - W(6), b.y1 - W(6), b.x1 - b.x0 + W(12), W(10)), true), col.deep);
    out += fill(resample([[b.x0, b.y1 - W(1)], [b.x1, b.y1 - W(1)]], W(9)).map(([x, y]) => dotD(x, y, W(1.6))).join(''), col.line);
  }
  // ground floor with arcades and the gate
  const bx0 = cx - W(590), bx1 = cx + W(590);
  out += fill(lineD(rect(bx0, gy - baseH, bx1 - bx0, baseH), true), col.wall) + line(lineD(rect(bx0, gy - baseH, bx1 - bx0, baseH), true), col.line, W(1.6));
  const arches = 13;
  for (let i = 0; i < arches; i++) {
    const w = (bx1 - bx0) / arches, xc = bx0 + w * (i + 0.5), big = i === Math.floor(arches / 2);
    const aw = w * (big ? 0.78 : 0.56), ah = baseH * (big ? 0.86 : 0.62);
    const a = [[xc - aw / 2, gy], [xc - aw / 2, gy - ah + aw * 0.4], ...catmull([[xc - aw / 2, gy - ah + aw * 0.4], [xc - aw * 0.25, gy - ah + aw * 0.06], [xc, gy - ah], [xc + aw * 0.25, gy - ah + aw * 0.06], [xc + aw / 2, gy - ah + aw * 0.4]], false, 6), [xc + aw / 2, gy]];
    out += fill(smoothD(a, true), big ? '#4A1820' : col.win) + line(smoothD(a, true), col.line, W(1.5));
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
