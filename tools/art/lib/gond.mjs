// Gond / miniature painting vocabulary built on the core toolkit:
// inked shapes, contour-following dash fills, dot fields, hatching, fish-scales and gold foil.
import {
  Field, F, TAU, arc, bbox, catmull, circle, stamp, dashD, dashesAlong, dotD, fill, handD, line, lineD, polar, resample,
  smoothD, rng, wobble, dist, norm, sub, add, mul, lerp, taper, brushD,
} from './core.mjs';

export const C = {
  ink: '#1d1411',
  paper: '#FBF4E6', cream: '#F4E6CF', white: '#FFFBF2',
  pink: '#EE9DA9', pinkLight: '#F7C9CC', pinkPale: '#FCE6E3', rose: '#DA5A73', roseDeep: '#B23C57', magenta: '#C02F6A',
  green: '#7EBB92', greenLight: '#B9DDC0', greenDeep: '#3E8A5E', greenDark: '#1E4B35', forest: '#243B2A',
  marigold: '#F4A12C', marigoldLight: '#FFCB4C', marigoldDeep: '#E27A19',
  red: '#D2352C', crimson: '#A81E2E', maroon: '#6A1C2A', maroonDeep: '#4A1220',
  wood: '#E8B98B', woodDark: '#B87B4D', woodDeep: '#7F4B2E',
  gold: '#D4A54A', goldLight: '#F3D88F', goldDeep: '#A57A2B',
  saffron: '#D9561E', turmeric: '#F2B21B', indigo: '#18213E', navy: '#23325E', blue: '#2B5BA8', sky: '#9CC3DF',
  lotus: '#F29AB1', lotusDeep: '#D95A80', leaf: '#2F6B3A', leafDark: '#1B432A', leafLight: '#8DBF4E', olive: '#6E7A2E',
};

// Metallic foil gradients (userSpaceOnUse so every shape shares one sheen direction).
export function foilDefs(doc, w, h) {
  doc.def(`<linearGradient id="${doc.id}gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}">
    <stop offset="0" stop-color="#B6862F"/><stop offset=".18" stop-color="#F6DC8E"/><stop offset=".32" stop-color="#C4943A"/>
    <stop offset=".5" stop-color="#FBE9AE"/><stop offset=".66" stop-color="#B8883A"/><stop offset=".82" stop-color="#EFD084"/><stop offset="1" stop-color="#A8792A"/></linearGradient>`);
  return `url(#${doc.id}gold)`;
}

/* ---------- inked shapes ---------- */

// Filled shape with a hand-wobbled outline. Returns the smoothed outline path too.
// Pass curve: true to treat pts as control points of a smooth closed curve.
export function shape(pts, { fill: f = 'none', stroke = C.ink, sw = 1.6, amp = 0.8, seed = 3, step = 4, scale = 30, closed = true, opacity, curve = false } = {}) {
  const src = curve ? catmull(pts, closed, 12) : pts;
  const d = handD(src, { closed, step, amp, scale, seed });
  const op = opacity != null ? ` opacity="${opacity}"` : '';
  return {
    d,
    svg: (f !== 'none' ? fill(d, f, op.trim()) : '') + (stroke && sw ? line(d, stroke, sw) : ''),
    fillOnly: fill(d, f, op.trim()),
    strokeOnly: stroke && sw ? line(d, stroke, sw) : '',
  };
}

/* ---------- pattern fills inside a polygon ---------- */

const fieldCache = new WeakMap();
export function fieldOf(poly, cell) {
  const key = poly;
  if (!fieldCache.has(key)) {
    const b = bbox(poly);
    fieldCache.set(key, new Field(poly, cell || Math.max(1.2, Math.min(b.w, b.h) / 90)));
  }
  return fieldCache.get(key);
}

// Rows of dashes that echo the outline, ring after ring — the signature Gond fill.
export function contourDashes(poly, { spacing = 6, start, dash = 6, gap = 4, w = 1.4, levels = 99, rand = rng(1), curve = false, cell } = {}) {
  const f = fieldOf(poly, cell);
  const out = [];
  let k = 0;
  for (let L = start ?? spacing * 0.8; L < f.max - w * 0.6 && k < levels; L += spacing, k++) {
    for (const c of f.contours(L, { step: 2.5, minLength: dash * 1.2 })) {
      out.push(...dashesAlong(c.pts, { dash, gap, w, closed: c.closed, rand, curve }));
    }
  }
  return out.join('');
}

// Continuous echo lines of the outline.
export function contourLines(poly, { spacing = 6, start, levels = 99, cell, step = 3 } = {}) {
  const f = fieldOf(poly, cell);
  const out = [];
  let k = 0;
  for (let L = start ?? spacing; L < f.max - 0.5 && k < levels; L += spacing, k++) {
    for (const c of f.contours(L, { step, minLength: 6 })) out.push(smoothD(c.pts, c.closed));
  }
  return out.join('');
}

export function dotsIn(poly, { spacing = 7, r = 1.3, margin, rand = rng(2), jitter = 0.12, cell } = {}) {
  const f = fieldOf(poly, cell);
  return f.dots(spacing, { margin: margin ?? r + 0.8, rand, jitter }).map(([x, y]) => dotD(x, y, r * (0.85 + rand() * 0.3))).join('');
}

export function dashFieldIn(poly, { spacing = 7, dash = 5, w = 1.3, angle = Math.PI / 2, rand = rng(4), margin = 2, jitter = 0.35, cell } = {}) {
  const f = fieldOf(poly, cell);
  return f.dots(spacing, { margin: margin + dash / 2, rand, jitter }).map(([x, y]) => {
    const a = angle + rand.jit(0.25);
    const h = [Math.cos(a) * dash / 2, Math.sin(a) * dash / 2];
    return dashD([x - h[0], y - h[1]], [x + h[0], y + h[1]], w);
  }).join('');
}

// Parallel lines across a shape (clipped by the caller).
export function hatchLines(poly, { angle = Math.PI / 4, spacing = 6, pad = 4 } = {}) {
  const b = bbox(poly);
  const c = [b.cx, b.cy], R = Math.hypot(b.w, b.h) / 2 + pad;
  const dir = [Math.cos(angle), Math.sin(angle)], nrm = [-dir[1], dir[0]];
  let d = '';
  for (let o = -R; o <= R; o += spacing) {
    const m = add(c, mul(nrm, o));
    d += lineD([add(m, mul(dir, -R)), add(m, mul(dir, R))]);
  }
  return d;
}

// Fish-scale / seigaiha arcs laid in rows (clipped by the caller).
export function scaleArcs(poly, { size = 10, rings = 2, pad = 10, flip = false } = {}) {
  const b = bbox(poly);
  let d = '';
  const r = size / 2;
  for (let y = b.y0 - pad, row = 0; y <= b.y1 + pad + r; y += r * 0.95, row++) {
    for (let x = b.x0 - pad + (row % 2 ? r : 0); x <= b.x1 + pad + r; x += size) {
      for (let k = 0; k < rings; k++) {
        const rr = r * (1 - k * (0.8 / rings));
        d += flip
          ? `M${F(x - rr)} ${F(y)}a${F(rr)} ${F(rr)} 0 0 0 ${F(2 * rr)} 0`
          : `M${F(x - rr)} ${F(y)}a${F(rr)} ${F(rr)} 0 0 1 ${F(2 * rr)} 0`;
      }
    }
  }
  return d;
}

/* ---------- small motifs ---------- */

// Five-petal flower.
export function flower5(cx, cy, r, opts = {}) {
  const { petal = C.rose, center = C.marigoldLight, stroke = null, sw = 0.8, rot = 0, petals = 5 } = opts;
  const st = stamp(`f|${petal}|${center}|${stroke}|${F(sw * 10 / r)}|${petals}`, () => flower5Raw(0, 0, 10, { ...opts, rot: 0, sw: (sw * 10) / r }), cx, cy, r / 10, (rot * 180) / Math.PI);
  return st || flower5Raw(cx, cy, r, opts);
}
function flower5Raw(cx, cy, r, { petal = C.rose, center = C.marigoldLight, stroke = null, sw = 0.8, rot = 0, petals = 5 } = {}) {
  let d = '';
  const spread = Math.min(0.95, 2.6 / petals + 0.2);
  for (let i = 0; i < petals; i++) {
    const a = rot + (i / petals) * TAU;
    const c1 = polar([cx, cy], r * 1.32, a - spread), c2 = polar([cx, cy], r * 1.32, a + spread);
    d += `M${F(cx)} ${F(cy)}C${F(c1[0])} ${F(c1[1])} ${F(c2[0])} ${F(c2[1])} ${F(cx)} ${F(cy)}Z`;
  }
  return fill(d, petal) + (stroke ? line(d, stroke, sw) : '') + fill(dotD(cx, cy, r * 0.28), center);
}

// Leaf as a lens between base and tip.
export function leafD(base, tip, width, bend = 0) {
  const m = lerp(base, tip, 0.5);
  const n = norm([-(tip[1] - base[1]), tip[0] - base[0]]);
  const c1 = add(m, mul(n, width + bend)), c2 = add(m, mul(n, -width + bend));
  return `M${F(base[0])} ${F(base[1])}Q${F(c1[0])} ${F(c1[1])} ${F(tip[0])} ${F(tip[1])}Q${F(c2[0])} ${F(c2[1])} ${F(base[0])} ${F(base[1])}Z`;
}

// Marigold head: ruffled disc with a darker heart.
export function marigold(cx, cy, r, opts = {}) {
  const { color = C.marigold, dark = C.marigoldDeep, light = C.marigoldLight, rand = rng(9), outline = null } = opts;
  const v = Math.floor(rand() * 4);
  const st = stamp(`m|${color}|${dark}|${light}|${outline}|${v}`, () => marigoldRaw(0, 0, 10, { color, dark, light, outline, rand: rng(40 + v) }), cx, cy, r / 10, v * 37);
  return st || marigoldRaw(cx, cy, r, opts);
}
function marigoldRaw(cx, cy, r, { color = C.marigold, dark = C.marigoldDeep, light = C.marigoldLight, rand = rng(9), outline = null } = {}) {
  const n = Math.max(9, Math.round(r * 1.6));
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU;
    pts.push(polar([cx, cy], r * (i % 2 ? 0.86 : 1) * (0.94 + rand() * 0.1), a));
  }
  let s = fill(smoothD(pts, true), color);
  if (outline) s += line(smoothD(pts, true), outline, Math.max(0.5, r * 0.08));
  const inner = [];
  for (let i = 0; i < n; i++) inner.push(polar([cx, cy], r * (i % 2 ? 0.48 : 0.62), (i / n) * TAU + 0.3));
  s += fill(smoothD(inner, true), light);
  s += fill(dotD(cx + r * 0.08, cy + r * 0.1, r * 0.26), dark);
  return s;
}

// Deckled (torn paper) rectangle outline.
export function deckle(x, y, w, h, { amp = 3, seed = 5, step = 2.5 } = {}) {
  const pts = resample([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], step, true);
  const r = rng(seed);
  const n1 = wobble(pts, amp, 9, seed, true);
  return n1.map((p) => [p[0] + r.jit(amp * 0.35), p[1] + r.jit(amp * 0.35)]);
}

// Scatter of short marks (sky texture in Pink Whistle Man paintings).
export function speckle(poly, { spacing = 14, dash = 4, w = 0.9, angle = -1.2, rand = rng(12), margin = 3 } = {}) {
  return dashFieldIn(poly, { spacing, dash, w, angle, rand, margin, jitter: 0.45 });
}

export { circle, arc, polar, dotD, dashD, fill, line, smoothD, lineD, handD, rng, taper, brushD, TAU, lerp, add, mul, sub, norm, dist };
