// Reusable painted motifs: garlands, jasmine strands, roses, carved rosettes, brass vessels,
// wall patterns and borders in the Jaipur miniature idiom.
import {
  F, TAU, Walker, add, arc, body, catmull, clamp, dist, dotD, ellipse, fill, line, lerp, lineD, mul, norm, polar,
  resample, rng, rotate, smoothD, sub, taper, brushD, handD, rect, Field, stamp,
} from './core.mjs';
import { C, flower5, leafD, marigold, shape, contourLines } from './gond.mjs';

/* ---------- gradients ---------- */

export function brassDefs(doc) {
  const id = `${doc.id}brass`;
  doc.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8E621F"/><stop offset=".22" stop-color="#D9AE55"/><stop offset=".42" stop-color="#F8E3A3"/>
    <stop offset=".58" stop-color="#E2B75C"/><stop offset=".85" stop-color="#A97928"/><stop offset="1" stop-color="#7C5418"/></linearGradient>`);
  doc.def(`<radialGradient id="${id}flame" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".45" stop-color="#FFC93C"/><stop offset="1" stop-color="#F0751C"/></radialGradient>`);
  doc.def(`<radialGradient id="${id}glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD66B" stop-opacity=".55"/><stop offset="1" stop-color="#FFD66B" stop-opacity="0"/></radialGradient>`);
  return { brass: `url(#${id})`, flame: `url(#${id}flame)`, glow: `url(#${id}glow)` };
}

/* ---------- garlands & flowers ---------- */

export function swagPts(p0, p1, sag, n = 60) {
  const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + sag * 2];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
  });
}

export function rose(x, y, r, col = C.rose, dark = C.roseDeep) {
  return stamp(`r|${col}|${dark}`, () => roseRaw(0, 0, 10, col, dark), x, y, r / 10) || roseRaw(x, y, r, col, dark);
}
function roseRaw(x, y, r, col, dark) {
  let s = fill(dotD(x, y, r), col);
  const sp = [];
  for (let i = 0; i <= 20; i++) sp.push(polar([x, y], r * (0.1 + i * 0.036), i * 0.62));
  s += line(smoothD(sp), dark, Math.max(0.55, r * 0.13));
  return s;
}

export function bud(x, y, r, ang = 0, col = C.white, edge = '#E7D9B8') {
  return stamp(`b|${col}|${edge}`, () => budRaw(0, 0, 10, 0, col, edge), x, y, r / 10, (ang * 180) / Math.PI) || budRaw(x, y, r, ang, col, edge);
}
function budRaw(x, y, r, ang, col, edge) {
  const tip = polar([x, y], r * 1.7, ang - Math.PI / 2);
  return fill(leafD([x, y], tip, r * 0.9), col) + line(leafD([x, y], tip, r * 0.9), edge, 0.6);
}

export function bead(x, y, r, key, rand) {
  switch (key) {
    case 'o': return marigold(x, y, r, { rand });
    case 'y': return marigold(x, y, r, { color: C.marigoldLight, light: '#FFE38F', dark: C.marigold, rand });
    case 'd': return marigold(x, y, r, { color: C.marigoldDeep, light: C.marigold, dark: C.red, rand });
    case 'r': return rose(x, y, r, C.rose, C.roseDeep);
    case 'R': return rose(x, y, r, C.red, C.crimson);
    case 'p': return rose(x, y, r, C.pink, C.rose);
    case 'w': return fill(dotD(x, y, r * 0.8), C.white) + line(dotD(x, y, r * 0.8), '#E2D3B0', 0.6) + fill(dotD(x, y, r * 0.25), C.marigoldLight);
    case 'g': return fill(leafD([x, y - r * 1.1], [x, y + r * 1.1], r * 0.8), C.greenDeep);
    default: return '';
  }
}

export function garland(p0, p1, sag, { r = 7, pattern = 'ooy', rand = rng(1), gap = 1.55 } = {}) {
  const wk = new Walker(swagPts(p0, p1, sag));
  let s = '', k = 0;
  for (let d = r * 0.5; d <= wk.length - r * 0.3; d += r * gap, k++) {
    const p = wk.at(d);
    s += bead(p[0], p[1], r * (0.9 + rand() * 0.16), pattern[k % pattern.length], rand);
  }
  return s;
}

export function tassel(x, y, { r = 6, pattern = 'oyor', rand = rng(2), drop = 'leaf' } = {}) {
  let s = line(`M${F(x)} ${F(y)}V${F(y + pattern.length * r * 1.7)}`, C.greenDark, 0.8);
  for (let i = 0; i < pattern.length; i++) s += bead(x, y + i * r * 1.7 + r, r * (1 - i * 0.04), pattern[i], rand);
  const yb = y + pattern.length * r * 1.7 + r * 0.6;
  if (drop === 'leaf') s += fill(leafD([x, yb], [x - r * 1.2, yb + r * 2.4], r * 0.55), C.greenDeep) + fill(leafD([x, yb], [x + r * 1.2, yb + r * 2.4], r * 0.55), C.green);
  if (drop === 'bell') s += fill(`M${F(x - r)} ${F(yb + r * 1.6)}Q${F(x - r)} ${F(yb)} ${F(x)} ${F(yb)}Q${F(x + r)} ${F(yb)} ${F(x + r)} ${F(yb + r * 1.6)}Z`, C.gold) + fill(dotD(x, yb + r * 1.8, r * 0.3), C.goldDeep);
  return s;
}

// Hanging jasmine strand (a "ladi") with marigold accents.
export function jasmineStrand(x, y0, length, { rand = rng(3), accent = 5, sway = 0 } = {}) {
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([x + Math.sin(i * 0.6) * sway, y0 + (length * i) / 10]);
  let s = line(smoothD(pts), C.greenDeep, 0.9);
  const wk = new Walker(pts);
  let k = 0;
  for (let d = 4; d < wk.length - 2; d += 5.6, k++) {
    const p = wk.at(d);
    if (k % accent === accent - 1) s += marigold(p[0], p[1], 3.6, { rand });
    else s += bud(p[0] + (k % 2 ? 1.5 : -1.5), p[1] + 2.5, 2.4, k % 2 ? 0.5 : -0.5);
  }
  const e = wk.at(wk.length);
  s += rose(e[0], e[1] + 2, 3.6, C.rose, C.roseDeep);
  return s;
}

/* ---------- carving & brass ---------- */

export function rosette(cx, cy, r, { petals = 8, fillC = C.marigold, stroke = C.woodDeep, center = C.red, sw = 1, inner = true } = {}) {
  let d = '';
  const spread = Math.min(0.95, 2.6 / petals + 0.18);
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * TAU - Math.PI / 2;
    const c1 = polar([cx, cy], r * 1.32, a - spread), c2 = polar([cx, cy], r * 1.32, a + spread);
    d += `M${F(cx)} ${F(cy)}C${F(c1[0])} ${F(c1[1])} ${F(c2[0])} ${F(c2[1])} ${F(cx)} ${F(cy)}Z`;
  }
  let s = fill(d, fillC) + line(d, stroke, sw);
  if (inner) {
    let d2 = '';
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU - Math.PI / 2 + Math.PI / petals;
      d2 += lineD([polar([cx, cy], r * 0.3, a), polar([cx, cy], r * 0.62, a)]);
    }
    s += line(d2, stroke, sw * 0.7);
  }
  return s + fill(dotD(cx, cy, r * 0.24), center) + line(dotD(cx, cy, r * 0.24), stroke, sw * 0.8);
}

export function stud(x, y, r, brass) {
  return fill(dotD(x, y, r), brass) + line(dotD(x, y, r), '#7C5418', 0.7) + fill(dotD(x - r * 0.3, y - r * 0.3, r * 0.3), '#FFF3C8');
}

// Profile helper: [[u, w], ...] -> smooth width function.
export function profile(points) {
  const dense = catmull(points, false, 16);
  return (u) => {
    for (let i = 1; i < dense.length; i++) {
      if (dense[i][0] >= u) {
        const a = dense[i - 1], b = dense[i];
        const t = (u - a[0]) / (b[0] - a[0] || 1);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return dense[dense.length - 1][1];
  };
}

// Vertical vessel built from a width profile (u = 0 at the lip).
export function vessel(x, yTop, h, maxW, prof, { fillC, stroke = '#6E4A16', sw = 1.2, highlight = true } = {}) {
  const b = body([[x, yTop], [x, yTop + h]], (u) => maxW * prof(u), { n: 70 });
  const sh = shape(b.outline, { fill: fillC, stroke, sw, amp: 0.4, step: 3 });
  let s = sh.svg;
  if (highlight) {
    const hl = [];
    for (let i = 0; i <= 12; i++) { const u = 0.28 + (i / 12) * 0.5; hl.push(b.uv(u, -0.55)); }
    s += line(smoothD(hl), '#FFF6D6', Math.max(1.2, maxW * 0.05), 'opacity=".7"');
  }
  return { svg: s, b };
}

export const KALASH = profile([[0, 0.5], [0.06, 0.62], [0.12, 0.42], [0.2, 0.62], [0.45, 1], [0.72, 0.9], [0.9, 0.55], [1, 0.46]]);
export const VASE = profile([[0, 0.7], [0.08, 0.56], [0.2, 0.44], [0.4, 0.78], [0.65, 1], [0.88, 0.78], [1, 0.55]]);
export const LOTA = profile([[0, 0.46], [0.1, 0.4], [0.25, 0.72], [0.55, 1], [0.85, 0.82], [1, 0.5]]);

export function kalash(x, yBase, h, { brass, rand = rng(5) }) {
  const top = yBase - h;
  let s = '';
  // mango leaves fanning out of the mouth
  const leaves = [-1.05, -0.6, -0.2, 0.2, 0.6, 1.05];
  for (const a of leaves) {
    const base = [x + a * h * 0.08, top + h * 0.02];
    const tip = [x + Math.sin(a) * h * 0.55, top - Math.cos(a) * h * 0.32];
    s += fill(leafD(base, tip, h * 0.06, a * 2), a % 0.4 ? C.greenDeep : C.leaf) + line(lineD([base, tip]), C.greenLight, 0.7);
  }
  // coconut
  const cy = top - h * 0.12;
  s += shape(ellipse(x, cy, h * 0.17, h * 0.2), { fill: '#8B5A2B', stroke: '#4E2E14', sw: 1 }).svg;
  s += line(contourLines(ellipse(x, cy, h * 0.17, h * 0.2), { spacing: h * 0.035, levels: 3 }), '#B98552', 0.7);
  s += line(`M${F(x)} ${F(cy - h * 0.2)}l${F(-h * 0.04)} ${F(-h * 0.08)}M${F(x)} ${F(cy - h * 0.2)}l${F(h * 0.05)} ${F(-h * 0.07)}`, '#6B4220', 1.2);
  const v = vessel(x, top, h, h * 0.5, KALASH, { fillC: brass });
  s += v.svg;
  // mauli thread + kumkum marks
  s += line(smoothD([v.b.uv(0.12, -1), v.b.uv(0.12, -0.4), v.b.uv(0.12, 0.4), v.b.uv(0.12, 1)]), C.red, h * 0.03);
  const c = v.b.uv(0.5, 0);
  s += fill(dotD(c[0], c[1], h * 0.045), C.red) + fill(dotD(c[0] - h * 0.1, c[1] + h * 0.02, h * 0.02), C.red) + fill(dotD(c[0] + h * 0.1, c[1] + h * 0.02, h * 0.02), C.red);
  return s;
}

export function diyaStand(x, yBase, h, { brass, flame, glow }) {
  let s = fill(dotD(x, yBase - h - h * 0.1, h * 0.26), glow);
  // base dome
  s += shape([[x - h * 0.2, yBase], [x - h * 0.16, yBase - h * 0.08], [x - h * 0.05, yBase - h * 0.12], [x + h * 0.05, yBase - h * 0.12], [x + h * 0.16, yBase - h * 0.08], [x + h * 0.2, yBase]], { fill: brass, stroke: '#6E4A16', sw: 1, curve: true }).svg;
  // stem with knots
  s += fill(lineD([[x - h * 0.025, yBase - h * 0.1], [x + h * 0.025, yBase - h * 0.1], [x + h * 0.02, yBase - h * 0.9], [x - h * 0.02, yBase - h * 0.9]], true), brass) + line(lineD([[x - h * 0.025, yBase - h * 0.1], [x - h * 0.02, yBase - h * 0.9]]), '#6E4A16', 0.8) + line(lineD([[x + h * 0.025, yBase - h * 0.1], [x + h * 0.02, yBase - h * 0.9]]), '#6E4A16', 0.8);
  for (const k of [0.3, 0.55, 0.78]) s += shape(ellipse(x, yBase - h * k, h * 0.06, h * 0.03), { fill: brass, stroke: '#6E4A16', sw: 0.8 }).svg;
  // top dish
  s += shape([[x - h * 0.2, yBase - h * 0.93], [x, yBase - h * 0.86], [x + h * 0.2, yBase - h * 0.93], [x + h * 0.15, yBase - h * 0.97], [x - h * 0.15, yBase - h * 0.97]], { fill: brass, stroke: '#6E4A16', sw: 1, curve: true }).svg;
  // flame
  const fy = yBase - h * 0.97;
  s += fill(`M${F(x)} ${F(fy - h * 0.22)}C${F(x + h * 0.07)} ${F(fy - h * 0.1)} ${F(x + h * 0.06)} ${F(fy)} ${F(x)} ${F(fy)}C${F(x - h * 0.06)} ${F(fy)} ${F(x - h * 0.07)} ${F(fy - h * 0.1)} ${F(x)} ${F(fy - h * 0.22)}Z`, flame);
  return s;
}

export function flowerVase(x, yBase, h, { brass, rand = rng(8), bloom = C.rose, bloom2 = C.pink }) {
  let s = '';
  const top = yBase - h * 0.42;
  const stems = [-0.62, -0.45, -0.3, -0.16, -0.04, 0.08, 0.2, 0.34, 0.48, 0.62];
  const heads = [];
  stems.forEach((a, i) => {
    const tip = [x + a * h * 0.5, top - h * (0.4 + (1 - Math.abs(a)) * 0.34) + rand.jit(h * 0.05)];
    const mid = [x + a * h * 0.2, top - h * 0.2];
    s += line(smoothD([[x + a * h * 0.06, top + h * 0.04], mid, tip]), C.greenDeep, 1.2);
    if (i % 3 === 0) s += fill(leafD(mid, add(mid, [a >= 0 ? h * 0.14 : -h * 0.14, -h * 0.07]), h * 0.03), i % 2 ? C.leaf : C.greenDeep);
    heads.push([tip, i]);
  });
  // blooms drawn after all stems so they sit on top
  for (const [tip, i] of heads) {
    if (i % 3 === 1) {
      for (let k = 0; k < 6; k++) s += bud(tip[0] + (k % 2 ? 1.6 : -1.6), tip[1] + k * h * 0.03, h * 0.02, k % 2 ? 0.4 : -0.4);
    } else {
      const r = h * 0.066;
      s += shape([[tip[0] - r, tip[1] - r * 0.3], [tip[0] - r * 0.5, tip[1] - r * 1.25], [tip[0], tip[1] - r * 0.55], [tip[0] + r * 0.5, tip[1] - r * 1.25], [tip[0] + r, tip[1] - r * 0.3], [tip[0] + r * 0.62, tip[1] + r * 0.7], [tip[0] - r * 0.62, tip[1] + r * 0.7]], { fill: i % 2 ? bloom2 : bloom, stroke: C.roseDeep, sw: 0.8, curve: true, amp: 0.3 }).svg;
      s += line(`M${F(tip[0])} ${F(tip[1] - r * 0.5)}V${F(tip[1] + r * 0.5)}`, C.roseDeep, 0.6);
    }
  }
  for (let k = 0; k < 14; k++) {
    const a = rand.range(-0.6, 0.6);
    s += fill(dotD(x + a * h * 0.46, top - h * (0.3 + rand() * 0.35), h * 0.009 + 0.8), C.white);
  }
  s += vessel(x, top, h * 0.42, h * 0.32, VASE, { fillC: brass }).svg;
  return s;
}

export function urli(x, yBase, w, { brass, rand = rng(9) }) {
  let s = shape([[x - w / 2, yBase - w * 0.28], [x - w * 0.3, yBase - w * 0.05], [x, yBase], [x + w * 0.3, yBase - w * 0.05], [x + w / 2, yBase - w * 0.28]], { fill: brass, stroke: '#6E4A16', sw: 1, curve: true, closed: true }).svg;
  s += shape(ellipse(x, yBase - w * 0.28, w / 2, w * 0.06), { fill: '#C9973E', stroke: '#6E4A16', sw: 0.9 }).svg;
  // heap of rose petals above the rim
  for (let i = 0; i < 34; i++) {
    const u = rand.range(-1, 1);
    const px = x + u * w * 0.42;
    const py = yBase - w * 0.3 - rand() * w * 0.2 * (1 - u * u);
    s += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(w * 0.055)}" ry="${F(w * 0.035)}" transform="rotate(${F(rand() * 180)} ${F(px)} ${F(py)})" fill="${rand.pick([C.red, C.crimson, C.rose, '#E04358'])}"/>`;
  }
  return s;
}

/* ---------- wall patterns & borders ---------- */

// Ogee jaal lattice in fine white line with a flower in every cell.
export function jaalPattern(doc, { w = 56, h = 72, color = C.white, opacity = 0.7, sw = 1.1, flower = C.white } = {}) {
  const id = doc.uid('jaal');
  const k = h * 0.26;
  const d = `M0 0C0 ${k} ${w / 2} ${k} ${w / 2} ${h / 2}C${w / 2} ${h - k} 0 ${h - k} 0 ${h}M${w} 0C${w} ${k} ${w / 2} ${k} ${w / 2} ${h / 2}C${w / 2} ${h - k} ${w} ${h - k} ${w} ${h}`;
  const fl = (x, y) => {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      const c1 = polar([x, y], 9, a - 0.7), c2 = polar([x, y], 9, a + 0.7);
      s += `M${F(x)} ${F(y)}C${F(c1[0])} ${F(c1[1])} ${F(c2[0])} ${F(c2[1])} ${F(x)} ${F(y)}Z`;
    }
    return s;
  };
  const flowers = fl(0, h / 2) + fl(w, h / 2);
  doc.def(`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><g opacity="${opacity}" fill="none" stroke="${color}" stroke-width="${sw}"><path d="${d}"/><path d="${flowers}"/></g>
    <g fill="${flower}" opacity="${opacity}"><circle cx="${w / 2}" cy="0" r="2"/><circle cx="${w / 2}" cy="${h}" r="2"/><circle cx="0" cy="${h / 2}" r="1.6"/><circle cx="${w}" cy="${h / 2}" r="1.6"/></g></pattern>`);
  return `url(#${id})`;
}

// Diamond lattice tiles (the red-on-pink dado of Jaipur interiors).
export function latticePattern(doc, { s = 26, bg = C.pinkLight, line: lc = C.rose, dot = C.white } = {}) {
  const id = doc.uid('lat');
  const h = s / 2;
  doc.def(`<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="${bg}"/>
    <path d="M0 ${h}L${h} 0L${s} ${h}L${h} ${s}Z" fill="none" stroke="${lc}" stroke-width="1.6"/>
    <path d="M${h} ${h - 4}l2 4-2 4-2-4z M${h - 4} ${h}l4-1.6 4 1.6-4 1.6z" fill="${lc}"/>
    <circle cx="0" cy="0" r="2.2" fill="${dot}"/><circle cx="${s}" cy="0" r="2.2" fill="${dot}"/><circle cx="0" cy="${s}" r="2.2" fill="${dot}"/><circle cx="${s}" cy="${s}" r="2.2" fill="${dot}"/></pattern>`);
  return `url(#${id})`;
}

// Chain of little flowers and leaves along a straight line (card borders).
export function flowerChain(a, b, { step = 26, r = 6.5, petal = C.rose, petal2 = C.pink, leaf = C.green, rand = rng(4) } = {}) {
  const L = dist(a, b), dir = norm(sub(b, a)), n = [-dir[1], dir[0]];
  let s = '';
  const count = Math.max(1, Math.round(L / step));
  const st = L / count;
  for (let i = 0; i <= count; i++) {
    const p = add(a, mul(dir, i * st));
    s += flower5(p[0], p[1], r, { petal: i % 2 ? petal2 : petal, center: C.marigoldLight, rot: rand() });
    if (i < count) {
      const m = add(p, mul(dir, st / 2));
      s += fill(leafD(add(m, mul(dir, -st * 0.28)), add(m, add(mul(dir, -st * 0.02), mul(n, r * 0.9))), r * 0.35), leaf);
      s += fill(leafD(add(m, mul(dir, st * 0.28)), add(m, add(mul(dir, st * 0.02), mul(n, -r * 0.9))), r * 0.35), leaf);
      s += fill(dotD(m[0], m[1], 1.3), C.roseDeep);
    }
  }
  return s;
}

// Wavy vine with alternating leaves and small blossoms, laid along a horizontal band.
export function vine(x0, x1, y, amp, { period = 60, stem = C.cream, leaf = C.cream, bloom = C.rose, sw = 1.6 } = {}) {
  const pts = [];
  for (let x = x0; x <= x1; x += 3) pts.push([x, y + Math.sin(((x - x0) / period) * TAU) * amp]);
  let s = line(smoothD(pts), stem, sw);
  for (let x = x0 + period / 4, k = 0; x < x1; x += period / 2, k++) {
    const yy = y + Math.sin(((x - x0) / period) * TAU) * amp;
    const dir = k % 2 ? 1 : -1;
    s += fill(leafD([x, yy], [x + period * 0.18, yy + dir * amp * 1.3], amp * 0.35), leaf);
    s += fill(leafD([x, yy], [x - period * 0.18, yy + dir * amp * 1.1], amp * 0.3), leaf);
    s += flower5(x + period * 0.25, yy - dir * amp * 0.9, amp * 0.42, { petal: bloom, center: C.marigoldLight });
  }
  return s;
}

// Scalloped fabric valance hanging from a line.
export function valance(x0, x1, y, r, { fillC = C.rose, edge = C.roseDeep, dot = C.white } = {}) {
  let d = `M${F(x0)} ${F(y)}`;
  const n = Math.round((x1 - x0) / (2 * r));
  const rr = (x1 - x0) / n / 2;
  for (let i = 0; i < n; i++) d += `A${F(rr)} ${F(rr)} 0 0 0 ${F(x0 + (i + 1) * 2 * rr)} ${F(y)}`;
  d += 'Z';
  let s = fill(d, fillC) + line(d, edge, 1);
  for (let i = 0; i < n; i++) s += fill(dotD(x0 + (i * 2 + 1) * rr, y + rr * 0.55, rr * 0.18), dot);
  return s;
}

// Scalloped trim hanging below a shelf.
export function scallopTrim(x0, x1, y, r, color) {
  let d = '';
  for (let x = x0; x < x1 - 0.1; x += 2 * r) d += `M${F(x)} ${F(y)}a${F(r)} ${F(r)} 0 0 0 ${F(2 * r)} 0Z`;
  return fill(d, color);
}

// Mughal cusped arch: returns the lobed inner edge from left springing point to right.
export function cuspedArch(xc, ySpring, halfW, rise, lobes = 9, depth = 0.5) {
  const base = [];
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = Math.PI * (1 - t);
    // slightly pointed arch: raise the crown
    const x = xc + Math.cos(a) * halfW;
    const y = ySpring - Math.sin(a) * rise * (1 + 0.12 * Math.pow(Math.sin(a), 6));
    base.push([x, y]);
  }
  const wk = new Walker(base);
  const out = [];
  for (let k = 0; k < lobes; k++) {
    const s0 = (wk.length * k) / lobes, s1 = (wk.length * (k + 1)) / lobes;
    const p0 = wk.at(s0), p1 = wk.at(s1);
    const m = lerp(p0, p1, 0.5), r = dist(p0, p1) / 2;
    const tan = norm(sub(p1, p0));
    const inward = [-tan[1], tan[0]]; // towards the opening
    // Centre sits inside the opening so each lobe bites outward into the wall,
    // leaving sharp cusps pointing into the arch.
    const ctr = add(m, mul(inward, r * (1 - depth)));
    const rr = dist(p0, ctr);
    const a0 = Math.atan2(p0[1] - ctr[1], p0[0] - ctr[0]);
    const a1 = Math.atan2(p1[1] - ctr[1], p1[0] - ctr[0]);
    const target = Math.atan2(-inward[1], -inward[0]);
    let ccw = a1 - a0;
    while (ccw < 0) ccw += TAU;
    const cw = ccw - TAU;
    const off = (a) => Math.abs(Math.atan2(Math.sin(a - target), Math.cos(a - target)));
    const sweep = off(a0 + ccw / 2) < off(a0 + cw / 2) ? ccw : cw;
    for (let i = 0; i <= 10; i++) out.push(polar(ctr, rr, a0 + (sweep * i) / 10));
  }
  return { base, lobed: out };
}
