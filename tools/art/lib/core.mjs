// Core drawing toolkit: seeded randomness, noise, geometry, brush strokes, distance-field
// contours and a tiny SVG document builder. Everything outputs plain SVG strings.

export const TAU = Math.PI * 2;

/* ---------- numbers & randomness ---------- */

export const F = (n) => {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};

export function rng(seed = 1) {
  let a = Math.imul(seed | 0, 2654435761) >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.chance = (p) => f() < p;
  f.jit = (s) => (f() * 2 - 1) * s;
  return f;
}

function hash2(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 144269504);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 2147483647.5 - 1;
}

export function noise2(seed = 0) {
  return (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

export function fbm2(seed = 0, octaves = 3) {
  const ns = Array.from({ length: octaves }, (_, i) => noise2(seed + i * 101));
  return (x, y) => {
    let s = 0, amp = 1, f = 1, tot = 0;
    for (const n of ns) { s += n(x * f, y * f) * amp; tot += amp; amp *= 0.5; f *= 2; }
    return s / tot;
  };
}

/* ---------- vectors ---------- */

export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, s) => [a[0] * s, a[1] * s];
export const len = (a) => Math.hypot(a[0], a[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
export const perp = (a) => [-a[1], a[0]];
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const polar = (c, r, ang) => [c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r];
export const rotate = (p, ang, c = [0, 0]) => {
  const s = Math.sin(ang), k = Math.cos(ang), x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * k - y * s, c[1] + x * s + y * k];
};
export const mapPts = (pts, fn) => pts.map(fn);
export const translate = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy]);
export const scalePts = (pts, sx, sy = sx, c = [0, 0]) => pts.map((p) => [c[0] + (p[0] - c[0]) * sx, c[1] + (p[1] - c[1]) * sy]);
export const mirrorX = (pts, x0) => pts.map((p) => [2 * x0 - p[0], p[1]]);

/* ---------- polylines ---------- */

export function lineD(pts, closed = false) {
  let d = `M${F(pts[0][0])} ${F(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${F(pts[i][0])} ${F(pts[i][1])}`;
  return closed ? d + 'Z' : d;
}

// Smooth path through points (Catmull-Rom converted to cubic Béziers).
export function smoothD(pts, closed = false, k = 1 / 6) {
  const n = pts.length;
  if (n < 3) return lineD(pts, closed);
  const P = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${F(pts[0][0])} ${F(pts[0][1])}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${F(p1[0] + (p2[0] - p0[0]) * k)} ${F(p1[1] + (p2[1] - p0[1]) * k)} ${F(p2[0] - (p3[0] - p1[0]) * k)} ${F(p2[1] - (p3[1] - p1[1]) * k)} ${F(p2[0])} ${F(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

export function catmull(pts, closed = false, seg = 10) {
  const n = pts.length, out = [];
  const P = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      const c = (k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([c(0), c(1)]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

export function polyLength(pts, closed = false) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return closed ? s + dist(pts[pts.length - 1], pts[0]) : s;
}

export function resample(pts, step, closed = false) {
  const src = closed ? [...pts, pts[0]] : pts;
  const out = [src[0]];
  let acc = 0;
  for (let i = 1; i < src.length; i++) {
    let a = src[i - 1];
    const b = src[i];
    let seg = dist(a, b);
    while (acc + seg >= step && seg > 0) {
      const t = (step - acc) / seg;
      const p = lerp(a, b, t);
      out.push(p);
      a = p;
      seg = dist(a, b);
      acc = 0;
    }
    acc += seg;
  }
  if (closed) {
    if (out.length > 2 && dist(out[out.length - 1], out[0]) < step * 0.5) out.pop();
  } else {
    const last = src[src.length - 1];
    if (dist(out[out.length - 1], last) > step * 0.35) out.push(last);
    else out[out.length - 1] = last;
  }
  return out;
}

export function normals(pts, closed = false) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const t = norm(sub(b, a));
    return [-t[1], t[0]];
  });
}

// Walk along a polyline by arc length.
export class Walker {
  constructor(pts, closed = false) {
    this.pts = closed ? [...pts, pts[0]] : pts;
    this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + dist(this.pts[i - 1], this.pts[i]));
    this.length = this.cum[this.cum.length - 1];
  }
  at(s) {
    const { cum, pts } = this;
    s = clamp(s, 0, this.length);
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const seg = cum[hi] - cum[lo] || 1;
    return lerp(pts[lo], pts[hi], (s - cum[lo]) / seg);
  }
  tangent(s) {
    const e = Math.max(0.5, this.length * 0.002);
    return norm(sub(this.at(Math.min(this.length, s + e)), this.at(Math.max(0, s - e))));
  }
}

// Organic hand-drawn wobble: push points along their normals by position-based noise.
export function wobble(pts, amp = 1.2, scale = 36, seed = 7, closed = true) {
  const nz = noise2(seed);
  const ns = normals(pts, closed);
  return pts.map((p, i) => {
    const k = nz(p[0] / scale, p[1] / scale) * amp;
    return [p[0] + ns[i][0] * k, p[1] + ns[i][1] * k];
  });
}

// Resample + wobble + smooth: the standard way to turn a clean shape into an inked one.
export function handD(pts, { closed = true, step = 5, amp = 1, scale = 34, seed = 7 } = {}) {
  return smoothD(wobble(resample(pts, step, closed), amp, scale, seed, closed), closed);
}

/* ---------- primitive shapes ---------- */

export const circle = (cx, cy, r, n = 0) => ellipse(cx, cy, r, r, 0, n);

export function ellipse(cx, cy, rx, ry, rot = 0, n = 0) {
  n = n || Math.max(16, Math.ceil(Math.max(rx, ry) * 0.9));
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    out.push(rotate([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], rot, [cx, cy]));
  }
  return out;
}

export function arc(cx, cy, r, a0, a1, n = 0) {
  n = n || Math.max(6, Math.ceil(Math.abs(a1 - a0) * r * 0.25));
  return Array.from({ length: n + 1 }, (_, i) => polar([cx, cy], r, a0 + ((a1 - a0) * i) / n));
}

export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export function roundRect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return [
    ...arc(x + w - r, y + r, r, -Math.PI / 2, 0, 6), ...arc(x + w - r, y + h - r, r, 0, Math.PI / 2, 6),
    ...arc(x + r, y + h - r, r, Math.PI / 2, Math.PI, 6), ...arc(x + r, y + r, r, Math.PI, Math.PI * 1.5, 6),
  ];
}

// Lens/leaf shaped dash between two points — the basic Gond mark.
export function dashD(a, b, w) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const t = norm(sub(b, a));
  const nx = -t[1] * w, ny = t[0] * w;
  return `M${F(a[0])} ${F(a[1])}Q${F(m[0] + nx)} ${F(m[1] + ny)} ${F(b[0])} ${F(b[1])}Q${F(m[0] - nx)} ${F(m[1] - ny)} ${F(a[0])} ${F(a[1])}Z`;
}

export const dotD = (x, y, r) => `M${F(x - r)} ${F(y)}a${F(r)} ${F(r)} 0 1 0 ${F(2 * r)} 0a${F(r)} ${F(r)} 0 1 0 ${F(-2 * r)} 0Z`;

// Variable-width stroke outline.
export function brushPoly(pts, wfn) {
  const n = pts.length, ns = normals(pts, false), L = [], R = [];
  let total = 0;
  const cum = [0];
  for (let i = 1; i < n; i++) { total += dist(pts[i - 1], pts[i]); cum.push(total); }
  for (let i = 0; i < n; i++) {
    const w = wfn(total ? cum[i] / total : 0) / 2;
    L.push(add(pts[i], mul(ns[i], w)));
    R.push(sub(pts[i], mul(ns[i], w)));
  }
  return [...L, ...R.reverse()];
}
export const brushD = (pts, wfn) => smoothD(brushPoly(pts, wfn), true);
export const taper = (w, p = 0.55, min = 0) => (t) => min + (w - min) * Math.pow(Math.sin(Math.PI * clamp(t)), p);
export const swell = (w0, w1, p = 1) => (t) => w0 + (w1 - w0) * Math.pow(t, p);

// Dashes that follow a polyline.
export function dashesAlong(pts, { dash = 6, gap = 4, w = 1.6, closed = false, rand = Math.random, jitter = 0.2, offset = null, curve = false } = {}) {
  const wk = new Walker(pts, closed);
  const out = [];
  let s = offset == null ? rand() * (dash + gap) : offset;
  while (s < wk.length) {
    const L = dash * (1 + (rand() * 2 - 1) * jitter);
    const e = Math.min(wk.length, s + L);
    if (e - s > dash * 0.35) {
      if (curve) {
        const seg = [];
        for (let k = 0; k <= 4; k++) seg.push(wk.at(s + ((e - s) * k) / 4));
        out.push(brushD(seg, taper(w, 0.6)));
      } else out.push(dashD(wk.at(s), wk.at(e), w));
    }
    s = e + gap * (1 + (rand() * 2 - 1) * jitter);
  }
  return out;
}

/* ---------- polygon utilities ---------- */

export function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

export function inside(p, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function segDist2(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + t * dx - px, y = ay + t * dy - py;
  return x * x + y * y;
}

// Signed distance field of a polygon (positive inside) + marching-squares contours.
export class Field {
  constructor(poly, cell = 2) {
    const b = bbox(poly);
    this.cell = cell;
    this.x0 = b.x0 - cell * 2;
    this.y0 = b.y0 - cell * 2;
    this.nx = Math.ceil((b.w + cell * 4) / cell) + 1;
    this.ny = Math.ceil((b.h + cell * 4) / cell) + 1;
    const { nx, ny } = this;
    const v = (this.v = new Float32Array(nx * ny).fill(-1));
    const n = poly.length;
    const segs = new Float64Array(n * 4);
    for (let i = 0; i < n; i++) {
      const a = poly[i], c = poly[(i + 1) % n];
      segs.set([a[0], a[1], c[0], c[1]], i * 4);
    }
    for (let j = 0; j < ny; j++) {
      const y = this.y0 + j * cell;
      const xs = [];
      for (let i = 0; i < n; i++) {
        const ay = segs[i * 4 + 1], by = segs[i * 4 + 3];
        if (ay > y !== by > y) {
          const ax = segs[i * 4], bx = segs[i * 4 + 2];
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] - this.x0) / cell));
        const i1 = Math.min(nx - 1, Math.floor((xs[k + 1] - this.x0) / cell));
        for (let i = i0; i <= i1; i++) {
          const x = this.x0 + i * cell;
          let m = Infinity;
          for (let s = 0; s < n; s++) {
            const d2 = segDist2(x, y, segs[s * 4], segs[s * 4 + 1], segs[s * 4 + 2], segs[s * 4 + 3]);
            if (d2 < m) m = d2;
          }
          v[j * nx + i] = Math.sqrt(m);
        }
      }
    }
    this.max = v.reduce((a, b) => Math.max(a, b), 0);
  }

  sample(x, y) {
    const fx = (x - this.x0) / this.cell, fy = (y - this.y0) / this.cell;
    const i = Math.floor(fx), j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= this.nx - 1 || j >= this.ny - 1) return -1;
    const tx = fx - i, ty = fy - j, nx = this.nx, v = this.v;
    const a = v[j * nx + i], b = v[j * nx + i + 1], c = v[(j + 1) * nx + i], d = v[(j + 1) * nx + i + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }

  contours(level, { step = 3, minLength = 12 } = {}) {
    const { nx, ny, v, x0, y0, cell } = this;
    const val = (i, j) => v[j * nx + i] - level;
    const pt = (i1, j1, i2, j2) => {
      const a = val(i1, j1), b = val(i2, j2), t = a / (a - b);
      return [x0 + (i1 + (i2 - i1) * t) * cell, y0 + (j1 + (j2 - j1) * t) * cell];
    };
    const segs = [];
    const E = (e, i, j) => {
      if (e === 'T') return [`h${i},${j}`, pt(i, j, i + 1, j)];
      if (e === 'R') return [`v${i + 1},${j}`, pt(i + 1, j, i + 1, j + 1)];
      if (e === 'B') return [`h${i},${j + 1}`, pt(i, j + 1, i + 1, j + 1)];
      return [`v${i},${j}`, pt(i, j, i, j + 1)];
    };
    const TABLE = { 1: ['LB'], 2: ['BR'], 3: ['LR'], 4: ['TR'], 5: ['TR', 'LB'], 6: ['TB'], 7: ['LT'], 8: ['LT'], 9: ['TB'], 10: ['LT', 'BR'], 11: ['TR'], 12: ['LR'], 13: ['BR'], 14: ['LB'] };
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const idx = (val(i, j) > 0 ? 8 : 0) | (val(i + 1, j) > 0 ? 4 : 0) | (val(i + 1, j + 1) > 0 ? 2 : 0) | (val(i, j + 1) > 0 ? 1 : 0);
        const cases = TABLE[idx];
        if (!cases) continue;
        for (const c of cases) segs.push([...E(c[0], i, j), ...E(c[1], i, j)]);
      }
    }
    const byKey = new Map();
    segs.forEach((s, k) => {
      for (const key of [s[0], s[2]]) { if (!byKey.has(key)) byKey.set(key, []); byKey.get(key).push(k); }
    });
    const used = new Uint8Array(segs.length);
    const lines = [];
    for (let k = 0; k < segs.length; k++) {
      if (used[k]) continue;
      used[k] = 1;
      const chain = [segs[k][1], segs[k][3]];
      const keys = [segs[k][0], segs[k][2]];
      for (const dir of [1, 0]) {
        let key = dir ? keys[1] : keys[0];
        for (;;) {
          const next = (byKey.get(key) || []).find((q) => !used[q]);
          if (next == null) break;
          used[next] = 1;
          const s = segs[next];
          const [nk, np] = s[0] === key ? [s[2], s[3]] : [s[0], s[1]];
          if (dir) chain.push(np); else chain.unshift(np);
          key = nk;
        }
      }
      const closed = dist(chain[0], chain[chain.length - 1]) < cell * 1.5;
      const pts = resample(chain, step, false);
      if (polyLength(pts) >= minLength) lines.push({ pts: closed ? pts.slice(0, -1) : pts, closed });
    }
    return lines;
  }

  // Evenly spaced points (hex grid) that sit at least `margin` inside the shape.
  dots(spacing, { margin = 1, rand = Math.random, jitter = 0.15 } = {}) {
    const out = [];
    const h = spacing * 0.866;
    const X1 = this.x0 + (this.nx - 1) * this.cell, Y1 = this.y0 + (this.ny - 1) * this.cell;
    for (let y = this.y0, row = 0; y < Y1; y += h, row++) {
      for (let x = this.x0 + (row % 2 ? spacing / 2 : 0); x < X1; x += spacing) {
        const j = () => (rand() * 2 - 1) * spacing * jitter;
        const p = [x + j(), y + j()];
        if (this.sample(p[0], p[1]) > margin) out.push(p);
      }
    }
    return out;
  }
}

/* ---------- spine bodies: shapes with a (u, v) parameterisation ---------- */

export class Spine {
  constructor(ctrl, { seg = 14, samples = 160 } = {}) {
    const dense = catmull(ctrl, false, seg);
    const wk = new Walker(dense);
    this.length = wk.length;
    this.pts = Array.from({ length: samples + 1 }, (_, i) => wk.at((wk.length * i) / samples));
    this.ns = normals(this.pts, false);
    this.samples = samples;
  }
  at(u) {
    const f = clamp(u) * this.samples, i = Math.min(this.samples - 1, Math.floor(f)), t = f - i;
    return { p: lerp(this.pts[i], this.pts[i + 1], t), n: norm(lerp(this.ns[i], this.ns[i + 1], t)) };
  }
}

export function body(ctrl, widthFn, opts = {}) {
  const sp = ctrl instanceof Spine ? ctrl : new Spine(ctrl, opts);
  const uv = (u, v) => { const { p, n } = sp.at(u); return add(p, mul(n, (v * widthFn(clamp(u))) / 2)); };
  const N = opts.n || 90;
  const outline = [];
  // optional round caps: a half-ellipse beyond the end of the spine
  const cap = (u, dir) => {
    const { p, n } = sp.at(u);
    const t = [n[1], -n[0]].map((c) => c * dir);
    const w = widthFn(clamp(u)) / 2, depth = w * (opts.capDepth ?? 0.8);
    const pts = [];
    for (let i = 1; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      pts.push(add(add(p, mul(n, Math.cos(a) * w * (dir > 0 ? 1 : -1))), mul(t, Math.sin(a) * depth)));
    }
    return pts;
  };
  for (let i = 0; i <= N; i++) outline.push(uv(i / N, 1));
  if (opts.capEnd) outline.push(...cap(1, 1));
  for (let i = N; i >= 0; i--) outline.push(uv(i / N, -1));
  if (opts.capStart) outline.push(...cap(0, -1));
  return { spine: sp, uv, outline, width: widthFn, length: sp.length };
}

// Row of points along a constant v of a spine body.
export const uvRow = (b, v, u0 = 0, u1 = 1, n = 60) => Array.from({ length: n + 1 }, (_, i) => b.uv(u0 + ((u1 - u0) * i) / n, v));
export const uvCol = (b, u, v0 = -1, v1 = 1, n = 16) => Array.from({ length: n + 1 }, (_, i) => b.uv(u, v0 + ((v1 - v0) * i) / n));

/* ---------- svg document ---------- */

// Repeated small motifs (marigolds, buds, flowers) are drawn once into <defs> and re-used.
let STAMPS = null;
export function stamp(key, draw, x, y, s = 1, deg = 0) {
  if (!STAMPS) return null;
  let id = STAMPS.map.get(key);
  if (!id) {
    id = STAMPS.doc.uid('s');
    STAMPS.map.set(key, id);
    STAMPS.doc.def(`<g id="${id}">${draw()}</g>`);
  }
  const k = Math.round(s * 1000) / 1000;
  return `<use href="#${id}" transform="translate(${F(x)} ${F(y)})${deg ? ` rotate(${F(deg)})` : ''}${k !== 1 ? ` scale(${k})` : ''}"/>`;
}

export class Doc {
  constructor(w, h, { id = 'a', bg = null, x = 0, y = 0 } = {}) {
    Object.assign(this, { w, h, id, x, y });
    this.defs = [];
    this.out = [];
    this.n = 0;
    STAMPS = { doc: this, map: new Map() };
    if (bg) this.out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>`);
  }
  uid(p = 'u') { return `${this.id}${p}${this.n++}`; }
  add(...s) { this.out.push(...s.flat()); return this; }
  def(s) { this.defs.push(s); return this; }
  clip(d) { const id = this.uid('c'); this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return id; }
  clipped(d, inner) { return `<g clip-path="url(#${this.clip(d)})">${Array.isArray(inner) ? inner.join('') : inner}</g>`; }
  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${this.x} ${this.y} ${this.w} ${this.h}" width="${this.w}" height="${this.h}"><defs>${this.defs.join('')}</defs>${this.out.join('')}</svg>`;
  }
}

export const fill = (d, color, a = '') => (d ? `<path d="${d}" fill="${color}"${a ? ' ' + a : ''}/>` : '');
export const line = (d, color, w, a = '') => (d ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${F(w)}" stroke-linecap="round" stroke-linejoin="round"${a ? ' ' + a : ''}/>` : '');
export const group = (inner, a = '') => `<g${a ? ' ' + a : ''}>${Array.isArray(inner) ? inner.join('') : inner}</g>`;
