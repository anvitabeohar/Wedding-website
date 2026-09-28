// Event cards: small Gond / miniature scenes with deckled edges, in the spirit of hand-painted invitation suites.
import { Doc, F, TAU, catmull, dotD, ellipse, fill, line, lineD, rect, rng, smoothD, polar, lerp, resample, brushD, taper, body, uvRow } from '../lib/core.mjs';
import { C, shape, flower5, leafD, marigold, foilDefs, scaleArcs, dashFieldIn, dotsIn, deckle, contourLines, hatchLines } from '../lib/gond.mjs';
import { garland, brassDefs, kalash, jasmineStrand, rose } from '../lib/motifs.mjs';
import { sun, elephant, fish, flyingBird, peacockDancing } from '../lib/creatures.mjs';
import { hills } from '../lib/scenery.mjs';
import { bananaPlant, parrot, trumpetFlower, watercolorFilter } from '../lib/botanical.mjs';

const W = 800, H = 600;
const full = lineD(rect(0, 0, W, H), true);

function card(id, seed, paint) {
  const doc = new Doc(W, H, { id });
  const r = rng(seed);
  const edge = smoothD(deckle(16, 16, W - 32, H - 32, { amp: 3, seed }), true);
  const wc = watercolorFilter(doc, { w: W, h: H, strength: 0.16, seed });
  const gold = foilDefs(doc, W, H);
  doc.add(`<g filter="${wc}">${doc.clipped(edge, paint(doc, r, gold))}</g>`);
  return String(doc);
}

const sky = (color, speck, r, opacity = 0.45) => fill(full, color) + fill(dashFieldIn(rect(0, 0, W, H), { spacing: 22, dash: 4, w: 0.9, angle: -1.2, rand: r, margin: 0, jitter: 0.5 }), speck, `opacity="${opacity}"`);

function stars(r, n, color, area = [0, 0, W, H * 0.6]) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = area[0] + r() * area[2], y = area[1] + r() * area[3], k = r();
    if (k < 0.15) {
      const s = 4 + r() * 3;
      d += `M${F(x)} ${F(y - s)}Q${F(x)} ${F(y)} ${F(x + s)} ${F(y)}Q${F(x)} ${F(y)} ${F(x)} ${F(y + s)}Q${F(x)} ${F(y)} ${F(x - s)} ${F(y)}Q${F(x)} ${F(y)} ${F(x)} ${F(y - s)}Z`;
    } else d += dotD(x, y, 0.8 + r() * 1.6);
  }
  return fill(d, color);
}

function bush(x, y, s, r) {
  let o = '';
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.55;
    o += fill(leafD([x, y], polar([x, y], 26 * s, a), 7 * s), k % 2 ? C.leaf : C.greenDeep);
  }
  for (let k = 0; k < 4; k++) o += marigold(x + r.jit(18 * s), y - 14 * s - r() * 16 * s, (8 + r() * 3) * s, { rand: r, color: k % 2 ? C.marigold : C.marigoldLight, light: k % 2 ? C.marigoldLight : '#FFE08A' });
  return o;
}

/* ---------------- Haldi ---------------- */
function haldi() {
  return card('ch', 701, (doc, r, gold) => {
    const { brass } = brassDefs(doc);
    let s = sky('#FBEBC8', '#D9772E', r);
    s += sun(doc, 200, 166, 62, { rand: r });
    s += hills(doc, 0, W, 372, H, { rand: r, fills: ['#4E8A4E', '#3A7040'], lines: '#7DB37A', waves: 2, amp: 16 });
    for (let i = 0; i < 15; i++) s += bush(30 + i * 54 + r.jit(10), 430 + r.jit(16) + (i % 2) * 22, 0.9, r);
    // flowering branch with parrots
    const stem = catmull([[760, 600], [720, 470], [660, 330], [610, 250], [540, 200]], false, 10);
    s += line(smoothD(stem), '#6B4A2A', 5);
    for (const [t, side] of [[0.3, 1], [0.45, -1], [0.58, 1], [0.7, -1], [0.82, 1], [0.94, -1]]) {
      const p = stem[Math.floor(t * (stem.length - 1))];
      const ang = -Math.PI / 2 + side * 0.9;
      s += fill(leafD(p, polar(p, 34, ang + side * 0.5), 9), C.greenDeep);
      s += trumpetFlower(...polar(p, 18, ang), 20, ang, { col: C.marigoldLight, deep: C.marigoldDeep, light: '#FFE59A' });
    }
    s += parrot(doc, 640, 300, 0.95, { flip: true, rand: r, rot: 0.2 });
    s += parrot(doc, 575, 214, 0.85, { rand: r, rot: -0.1 });
    // brass urli of turmeric paste with marigolds
    const ux = 330, uy = 560;
    s += shape([[ux - 150, uy - 64], [ux - 100, uy - 8], [ux, uy + 6], [ux + 100, uy - 8], [ux + 150, uy - 64]], { fill: brass, stroke: '#6E4A16', sw: 1.6, curve: true }).svg;
    s += shape(ellipse(ux, uy - 64, 150, 22, 0, 60), { fill: '#C9973E', stroke: '#6E4A16', sw: 1.4 }).svg;
    s += fill(smoothD(ellipse(ux, uy - 66, 128, 15, 0, 50), true), '#F4B21B') + fill(dotsIn(ellipse(ux, uy - 66, 128, 15, 0, 50), { spacing: 7, r: 1, rand: r }), '#E0901A');
    for (let i = 0; i < 9; i++) s += marigold(ux - 110 + i * 27 + r.jit(5), uy - 70 + r.jit(4), 9, { rand: r });
    for (const [x, a] of [[ux - 150, -2.6], [ux + 150, -0.5]]) s += fill(leafD([x, uy - 66], polar([x, uy - 66], 60, a), 12), C.leaf) + line(lineD([[x, uy - 66], polar([x, uy - 66], 54, a)]), C.leafLight, 1);
    s += fill(dashFieldIn(rect(0, 0, W, 330), { spacing: 60, dash: 6, w: 3, angle: 0.6, rand: r, margin: 0 }), gold, 'opacity=".6"');
    return s;
  });
}

/* ---------------- Sangeet ---------------- */
function sangeet() {
  return card('cs', 702, (doc, r, gold) => {
    let s = fill(full, '#1A2346') + stars(r, 90, gold);
    s += sun(doc, 650, 118, 46, { moon: true, rand: r });
    // lanterns strung across the top
    const cord = catmull([[0, 40], [200, 86], [400, 60], [600, 90], [800, 44]], false, 16);
    s += line(smoothD(cord), '#8A7440', 1.4);
    for (let i = 1; i < 8; i++) {
      const p = cord[Math.floor((i / 8) * (cord.length - 1))];
      const L = 20 + (i % 2) * 18;
      s += line(lineD([p, [p[0], p[1] + L]]), '#8A7440', 1.2);
      const cy = p[1] + L + 16;
      s += fill(dotD(p[0], cy, 26), '#FFC94A', 'opacity=".18"');
      s += shape([[p[0] - 12, cy - 12], [p[0] + 12, cy - 12], [p[0] + 15, cy + 10], [p[0] - 15, cy + 10]], { fill: i % 2 ? C.red : C.marigold, stroke: C.ink, sw: 1, curve: true }).svg;
      s += fill(lineD(rect(p[0] - 9, cy - 16, 18, 5), true), gold) + fill(lineD(rect(p[0] - 9, cy + 9, 18, 5), true), gold);
      s += line(lineD([[p[0], cy + 14], [p[0], cy + 26]]), gold, 2);
    }
    s += hills(doc, 0, W, 452, H, { rand: r, fills: ['#1F4A34', '#173B29'], lines: '#3F7A55', waves: 2, amp: 14 });
    s += peacockDancing(doc, 410, 548, 0.98, { rand: r });
    // a dholak drum on the grass
    const dx = 132, dy = 520;
    const barrel = [[dx - 64, dy - 34], [dx, dy - 44], [dx + 64, dy - 34], [dx + 64, dy + 34], [dx, dy + 44], [dx - 64, dy + 34]];
    const bs = shape(barrel, { fill: C.red, sw: 1.6, curve: true });
    s += bs.fillOnly + doc.clipped(bs.d, line(hatchLines(barrel, { angle: Math.PI / 2, spacing: 12 }), C.marigoldLight, 3) + fill(dotsIn(barrel, { spacing: 10, r: 1.6, rand: r }), C.white)) + bs.strokeOnly;
    for (const x of [dx - 66, dx + 66]) s += shape(ellipse(x, dy, 12, 36, 0, 30), { fill: '#F4E3C3', sw: 1.4 }).svg;
    for (let i = 0; i < 6; i++) s += line(lineD([[dx - 60, dy - 30 + i * 12], [dx + 60, dy - 24 + i * 12]]), '#F4E3C3', 1);
    // fireflies
    for (let i = 0; i < 26; i++) s += fill(dotD(r() * W, 250 + r() * 240, 1.4 + r() * 1.4), '#FFE08A');
    return s;
  });
}

/* ---------------- Phere ---------------- */
function phere() {
  return card('cp', 703, (doc, r, gold) => {
    const { brass, flame, glow } = brassDefs(doc);
    let s = sky('#F7D8D2', '#D9546E', r, 0.35);
    // floor
    const floor = [[0, 470], [W, 470], [W, H], [0, H]];
    s += fill(lineD(floor, true), '#B8323E') + line(lineD([[0, 470], [W, 470]]), C.maroon, 2);
    s += fill(dotsIn(floor, { spacing: 16, r: 1.6, rand: r }), '#E26A74');
    // rangoli under the fire
    for (const [rr, colr] of [[118, C.white], [100, C.marigoldLight], [82, C.rose], [60, C.white]]) s += fill(smoothD(ellipse(400, 530, rr, rr * 0.3, 0, 60), true), colr);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const p = [400 + Math.cos(a) * 100, 530 + Math.sin(a) * 30]; s += fill(dotD(p[0], p[1], 5), C.red); }
    // back pillars, canopy, front pillars
    const pillar = (x, top, bot, wdt, shade) => {
      const pp = rect(x - wdt / 2, top, wdt, bot - top);
      let o = fill(lineD(pp, true), shade ? '#E9CFA0' : '#F6E3BD') + line(lineD(pp, true), C.goldDeep, 1.4);
      const helix = [];
      for (let y = top + 6; y < bot; y += 3) helix.push([x + Math.sin((y - top) / 16) * (wdt / 2 - 2), y]);
      o += resample(helix, 11).map(([hx, hy], i) => marigold(hx, hy, 5.6, { rand: r, color: i % 3 ? C.marigold : C.marigoldLight })).join('');
      return o;
    };
    s += pillar(250, 170, 470, 18, true) + pillar(550, 170, 470, 18, true);
    const canopy = [[110, 170], [110, 140], ...catmull([[110, 140], [250, 96], [400, 70], [550, 96], [690, 140]], false, 12), [690, 170]];
    const cs = shape(canopy, { fill: C.red, sw: 1.8 });
    s += cs.fillOnly + fill(dotsIn(canopy, { spacing: 12, r: 1.8, rand: r }), gold) + cs.strokeOnly;
    let fringe = '';
    for (let x = 116; x < 690; x += 16) fringe += `M${F(x)} 170a8 8 0 0 0 16 0Z`;
    s += fill(fringe, C.marigold) + line(fringe, C.maroon, 1);
    for (let x = 180; x <= 620; x += 22) s += jasmineStrand(x, 176, 50 + Math.abs(400 - x) * 0.12, { rand: r, accent: 3 });
    s += pillar(150, 168, 482, 26, false) + pillar(650, 168, 482, 26, false);
    // banana plants guard the entrance
    s += bananaPlant(doc, 70, 600, 0.5, { rand: r }) + bananaPlant(doc, 730, 600, 0.5, { rand: r });
    // the sacred fire in its kund, with kalash on either side
    s += fill(dotD(400, 400, 110), glow);
    const fx = 400, fy = 452;
    s += fill(`M${fx} ${fy - 150}C${fx + 26} ${fy - 106} ${fx + 64} ${fy - 84} ${fx + 62} ${fy - 38}C${fx + 60} ${fy - 8} ${fx + 34} ${fy} ${fx} ${fy}C${fx - 34} ${fy} ${fx - 60} ${fy - 8} ${fx - 62} ${fy - 38}C${fx - 64} ${fy - 84} ${fx - 26} ${fy - 106} ${fx} ${fy - 150}Z`, C.red);
    s += fill(`M${fx} ${fy - 104}C${fx + 18} ${fy - 72} ${fx + 42} ${fy - 58} ${fx + 40} ${fy - 30}C${fx + 38} ${fy - 8} ${fx + 20} ${fy - 2} ${fx} ${fy - 2}C${fx - 20} ${fy - 2} ${fx - 38} ${fy - 8} ${fx - 40} ${fy - 30}C${fx - 42} ${fy - 58} ${fx - 18} ${fy - 72} ${fx} ${fy - 104}Z`, C.marigold);
    s += fill(`M${fx} ${fy - 58}C${fx + 10} ${fy - 38} ${fx + 22} ${fy - 30} ${fx + 20} ${fy - 16}C${fx + 18} ${fy - 4} ${fx + 10} ${fy - 2} ${fx} ${fy - 2}C${fx - 10} ${fy - 2} ${fx - 18} ${fy - 4} ${fx - 20} ${fy - 16}C${fx - 22} ${fy - 30} ${fx - 10} ${fy - 38} ${fx} ${fy - 58}Z`, C.marigoldLight);
    s += fill(dashFieldIn([[fx - 60, fy - 140], [fx + 60, fy - 140], [fx + 60, fy], [fx - 60, fy]], { spacing: 9, dash: 5, w: 1.4, rand: r, margin: 0 }), C.marigoldLight, 'opacity=".35"');
    const kund = [[fx - 84, fy - 6], [fx + 84, fy - 6], [fx + 66, fy + 52], [fx - 66, fy + 52]];
    const ks = shape(kund, { fill: C.maroon, sw: 1.6 });
    s += ks.fillOnly + doc.clipped(ks.d, line(scaleArcs(kund, { size: 16, rings: 2 }), C.marigold, 1.2)) + ks.strokeOnly;
    s += fill(lineD(rect(fx - 92, fy - 16, 184, 14), true), gold) + line(lineD(rect(fx - 92, fy - 16, 184, 14), true), C.goldDeep, 1);
    s += kalash(292, 506, 70, { brass, rand: r }) + kalash(508, 506, 70, { brass, rand: r });
    for (let i = 0; i < 40; i++) {
      const x = r() * W, y = 480 + r() * 110;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="4" ry="2.6" transform="rotate(${F(r() * 180)} ${F(x)} ${F(y)})" fill="${r.pick([C.rose, C.white, C.marigold])}"/>`;
    }
    return s;
  });
}

/* ---------------- Reception, Jaipur ---------------- */
function reception() {
  return card('cr', 704, (doc, r, gold) => {
    doc.def(`<linearGradient id="crSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16203F"/><stop offset="1" stop-color="#2E2E62"/></linearGradient>`);
    let s = fill(full, 'url(#crSky)') + stars(r, 70, gold);
    // fireworks
    for (const [x, y, R, c1, c2] of [[170, 120, 74, C.gold, C.rose], [620, 104, 84, C.marigoldLight, C.white], [400, 64, 50, C.lotus, C.gold]]) {
      let rays = '', tips = '';
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        rays += lineD([polar([x, y], R * 0.25, a), polar([x, y], R * (i % 2 ? 0.8 : 1), a)]);
        const t = polar([x, y], R * (i % 2 ? 0.86 : 1.08), a);
        tips += dotD(t[0], t[1], i % 2 ? 2 : 3);
      }
      s += line(rays, c1, 1.4, 'opacity=".85"') + fill(tips, c2) + fill(dotD(x, y, 5), c2);
    }
    // strings of lights
    for (const [y0, sag, off] of [[160, 40, 0], [210, 30, 20]]) {
      const cord = catmull([[0, y0], [200, y0 + sag], [400, y0 + sag * 0.3], [600, y0 + sag], [800, y0]], false, 20);
      s += line(smoothD(cord), '#6A5C3A', 1);
      s += resample(cord, 24).map(([x, y], i) => fill(dotD(x, y + 4, 9), '#FFD66B', 'opacity=".2"') + fill(dotD(x, y + 4, 3.6), [C.marigoldLight, C.rose, C.white, C.marigold][(i + off) % 4])).join('');
    }
    s += hills(doc, 0, W, 470, H, { rand: r, fills: ['#1F4A34', '#173B29'], lines: '#3F7A55', waves: 2, amp: 12 });
    s += elephant(doc, 232, 556, 0.6, { rand: r });
    s += elephant(doc, 568, 556, 0.6, { flip: true, rand: r, pal: { skin: '#E07A9A', skinDark: '#B24A6E', far: '#C9607F', field: C.blue } });
    // a small heart of marigolds between the trunks
    const hx = 400, hy = 470;
    for (let i = 0; i < 18; i++) {
      const t = (i / 18) * TAU;
      const x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      s += marigold(hx + x * 1.6, hy + y * 1.6, 5, { rand: r, color: i % 2 ? C.marigold : C.red, light: C.marigoldLight });
    }
    return s;
  });
}

/* ---------------- Reception, Jabalpur: Gond deer beneath a tree ---------------- */

// A spine body painted in Gond bands: alternating colour stripes, each filled with dashes along the body.
function bandedBody(doc, pts, widthFn, colors, r, { bands = 8, capEnd = false, capStart = false } = {}) {
  const b = body(pts, widthFn, { capEnd, capStart, n: 80 });
  const sh = shape(b.outline, { fill: colors[0], sw: 1.8, amp: 0.4 });
  let inner = '';
  for (let k = 0; k < bands; k++) {
    const u0 = k / bands, u1 = (k + 1) / bands;
    const poly = [...Array.from({ length: 9 }, (_, i) => b.uv(u0 + ((u1 - u0) * i) / 8, 1.2)), ...Array.from({ length: 9 }, (_, i) => b.uv(u1 - ((u1 - u0) * i) / 8, -1.2))];
    const c = colors[k % colors.length];
    const a0 = b.uv(u0, 0), a1 = b.uv(u1, 0);
    const ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);
    inner += fill(lineD(poly, true), c) + fill(dashFieldIn(poly, { spacing: 5.2, dash: 4.4, w: 1.1, angle: ang, rand: r, margin: -2, jitter: 0.15 }), 'rgba(40,16,6,.55)');
    const edge = [b.uv(u1, -1.2), b.uv(u1, 1.2)];
    inner += line(lineD(edge), '#FFF3DA', 2.2) + line(lineD(edge), C.ink, 0.8, 'transform="translate(1.6 0)"');
  }
  return sh.fillOnly + doc.clipped(sh.d, inner) + sh.strokeOnly;
}

function gondTree(doc, r) {
  let s = '';
  const branches = [
    [[400, 460], [398, 330], [396, 250], [370, 170], [330, 110]], [[398, 250], [440, 170], [500, 110]],
    [[380, 200], [300, 170], [230, 130]], [[430, 190], [520, 180], [600, 140]],
    [[360, 150], [260, 90], [200, 80]], [[470, 150], [560, 90], [640, 90]], [[395, 260], [300, 250], [200, 230]], [[405, 250], [520, 250], [630, 240]],
  ];
  const tips = [];
  for (const br of branches) {
    const b = body(br, (u) => 20 - 13 * u, { capEnd: true });
    const sh = shape(b.outline, { fill: '#8E8A4A', sw: 1.6, amp: 0.3 });
    s += sh.fillOnly + doc.clipped(sh.d, fill(dashFieldIn(b.outline, { spacing: 5, dash: 4, w: 1, angle: Math.PI / 2, rand: r, margin: -2 }), 'rgba(30,20,6,.5)')) + sh.strokeOnly;
    tips.push(br[br.length - 1], br[Math.floor(br.length / 2)]);
  }
  const leafCols = ['#E3871F', '#8C8A2E', '#E3871F', '#2E8A92', '#8C8A2E'];
  for (const [tx, ty] of tips) {
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.5 + r.jit(0.15);
      const base = [tx + r.jit(10), ty + r.jit(10)];
      const tip = polar(base, 34 + r() * 10, a);
      const d = leafD(base, tip, 11);
      s += fill(d, r.pick(leafCols)) + line(d, C.ink, 1.3) + line(lineD([base, lerp(base, tip, 0.8)]), C.ink, 0.9);
    }
  }
  return s;
}

// Silhouette filled with Gond stripes: colour bands across the body, each packed with dashes.
function striped(doc, ctrl, colors, r, { angle = 1.2, band = 26, sw = 1.8 } = {}) {
  const poly = catmull(ctrl, true, 10);
  const sh = shape(poly, { fill: colors[0], sw, amp: 0.4 });
  const bb = poly.reduce((a, [x, y]) => [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, R = Math.hypot(bb[2] - bb[0], bb[3] - bb[1]) / 2 + 10;
  const d = [Math.cos(angle), Math.sin(angle)], n = [-d[1], d[0]];
  let inner = '', k = 0;
  for (let o = -R; o < R; o += band, k++) {
    const q = (t, u) => [cx + n[0] * t + d[0] * u, cy + n[1] * t + d[1] * u];
    const strip = [q(o, -R), q(o + band, -R), q(o + band, R), q(o, R)];
    inner += fill(lineD(strip, true), colors[k % colors.length]);
    inner += fill(dashFieldIn(strip, { spacing: 5, dash: 4.2, w: 1.05, angle, rand: r, margin: -3, jitter: 0.12 }), 'rgba(50,18,6,.5)');
    inner += line(lineD([q(o, -R), q(o, R)]), '#FFF3DA', 2.4) + fill(resample([q(o + 3, -R), q(o + 3, R)], 7).map(([x, y]) => dotD(x, y, 1)).join(''), '#FFF3DA');
  }
  return sh.fillOnly + doc.clipped(sh.d, inner) + sh.strokeOnly;
}

function leg(doc, x, yTop, len, colors, r, lean = 0) {
  const w = 17;
  const pts = [[x - w / 2, yTop], [x + w / 2, yTop], [x + w / 2 - 2 + lean, yTop + len - 14], [x + w / 2 + 2 + lean, yTop + len], [x - w / 2 - 2 + lean, yTop + len], [x - w / 2 + 2 + lean, yTop + len - 14]];
  let o = striped(doc, pts, colors, r, { angle: 0.05, band: 16, sw: 1.5 });
  o += line(`M${F(x - w / 2 - 2 + lean)} ${F(yTop + len)}l${F(w / 2 + 2)} -8l${F(w / 2 + 2)} 8`, C.ink, 1.3);
  return o;
}

function ear(b, t, colr = '#8C8A2E') {
  const d = leafD(b, t, 10);
  return fill(d, colr) + line(d, C.ink, 1.4) + line(lineD([b, lerp(b, t, 0.8)]), 'rgba(30,20,6,.6)', 1);
}
function deerEye(x, y, r) { return fill(dotD(x, y, r), C.white) + line(dotD(x, y, r), C.ink, 1.4) + fill(dotD(x, y + 0.5, r * 0.55), C.ink) + fill(dotD(x + 1.2, y - 1, r * 0.18), C.white); }

function jabalpur() {
  return card('cj', 705, (doc, r) => {
    let s = fill(full, '#FBF3E3') + fill(dashFieldIn(rect(0, 0, W, H), { spacing: 26, dash: 4, w: 0.9, angle: -1.2, rand: r, margin: 0, jitter: 0.5 }), '#C98A5A', 'opacity=".3"');
    s += gondTree(doc, r);
    const warm = ['#E88A2A', '#F2A64A', '#D9772A', '#8C8A2E'], red = ['#C9401F', '#E0702E', '#B8321E', '#E8872F'];
    // larger deer, facing right, head bowed over the fawn
    s += leg(doc, 262, 430, 130, warm, r, -6) + leg(doc, 298, 440, 120, warm, r, 4);
    s += striped(doc, [[240, 420], [256, 376], [330, 370], [410, 368], [456, 352], [470, 300], [486, 250], [512, 224], [546, 234], [574, 272], [566, 290], [536, 280], [512, 272], [500, 312], [494, 380], [480, 440], [420, 456], [320, 456], [256, 450]], warm, r, { angle: 1.1 });
    s += ear([500, 234], [464, 206]) + ear([520, 226], [548, 194]);
    s += deerEye(528, 250, 7);
    s += leg(doc, 452, 430, 130, warm, r, 4);
    // fawn, facing left, looking up
    s += leg(doc, 668, 450, 110, red, r, 6) + leg(doc, 640, 456, 104, red, r, -2);
    s += striped(doc, [[712, 446], [700, 414], [640, 404], [580, 404], [556, 386], [548, 350], [538, 318], [520, 300], [500, 314], [494, 344], [510, 350], [530, 342], [532, 380], [528, 432], [548, 468], [620, 474], [690, 470]], red, r, { angle: 1.9, band: 22 });
    s += ear([530, 306], [560, 280]) + ear([518, 304], [516, 268]);
    s += deerEye(514, 322, 6);
    s += leg(doc, 546, 452, 108, red, r, -6) + leg(doc, 574, 458, 102, red, r, 2);
    // grass
    for (let i = 0; i < 30; i++) { const x = 30 + i * 26 + r.jit(6); s += fill(leafD([x, 574], [x + r.jit(8), 548 - r() * 10], 3), r.pick(['#8C8A2E', '#E3871F'])); }
    return s;
  });
}

export function cards() {
  return {
    'card-haldi': haldi(),
    'card-sangeet': sangeet(),
    'card-phere': phere(),
    'card-reception': reception(),
    'card-jabalpur': jabalpur(),
  };
}

/* ---------------- Phere backdrop (the couple is composited on top, then oil-painted) ---------------- */
import { lotus as lotusFlower, lilyPad } from '../lib/creatures.mjs';
import { jaalPattern } from '../lib/motifs.mjs';

export function phereBackdrop() {
  const W2 = 1600, H2 = 1200;
  const doc = new Doc(W2, H2, { id: 'pb' });
  const r = rng(801);
  const { brass, flame, glow } = brassDefs(doc);
  const gold = foilDefs(doc, W2, H2);
  const jaal = jaalPattern(doc, { w: 80, h: 104, opacity: 0.35, color: C.gold, flower: C.gold });
  doc.def(`<radialGradient id="pbLight" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#E0664E"/><stop offset=".55" stop-color="#9E2A33"/><stop offset="1" stop-color="#5A1422"/></radialGradient>`);
  let s = fill(lineD(rect(0, 0, W2, H2), true), 'url(#pbLight)') + fill(lineD(rect(0, 0, W2, H2), true), jaal);
  // canopy with toran and jasmine strands
  s += fill(lineD(rect(0, 0, W2, 90), true), C.maroonDeep) + fill(resample([[0, 46], [W2, 46]], 26).map(([x, y]) => dotD(x, y, 4)).join(''), gold);
  let fringe = '';
  for (let x = 0; x < W2; x += 40) fringe += `M${x} 90a20 20 0 0 0 40 0Z`;
  s += fill(fringe, C.marigold);
  for (let i = 0; i < 8; i++) s += garland([i * 200, 96], [(i + 1) * 200, 96], 40, { r: 11, pattern: 'ooy', rand: r });
  for (let x = 30; x < W2; x += 36) if (x < 470 || x > 1130) s += jasmineStrand(x, 100, 120 + Math.abs(Math.sin(x)) * 90, { rand: r, accent: 4 });
  // banana plants framing
  s += bananaPlant(doc, 110, 1140, 1.15, { rand: r }) + bananaPlant(doc, 1490, 1140, 1.15, { rand: r });
  // floor and lotus pond band
  s += fill(lineD([[0, 930], [W2, 930], [W2, H2], [0, H2]], true), '#7A1A26') + fill(dotsIn([[0, 930], [W2, 930], [W2, 1040], [0, 1040]], { spacing: 26, r: 2.4, rand: r }), '#D9546E', 'opacity=".6"');
  s += fill(lineD([[0, 1040], [W2, 1040], [W2, H2], [0, H2]], true), '#1E3A5F');
  let waves = '';
  for (let y = 1060; y < H2; y += 22) for (let x = r() * 30; x < W2; x += 60) waves += `M${F(x)} ${F(y)}q15 -9 30 0`;
  s += line(waves, '#6F97C4', 2);
  for (let i = 0; i < 14; i++) {
    const x = 60 + i * 112 + r.jit(20);
    s += lilyPad(doc, x + 40, 1150, 60, 22, { rand: r });
    s += line(lineD([[x, 1150], [x, 1090]]), C.leafDark, 4) + lotusFlower(doc, x, 1090, 0.9, { tone: i % 2 });
  }
  // sacred fire and kalash on the left, diya on the right
  s += fill(dotD(330, 840, 160), glow);
  const fx = 330, fy = 900;
  s += fill(`M${fx} ${fy - 200}C${fx + 36} ${fy - 140} ${fx + 86} ${fy - 110} ${fx + 82} ${fy - 50}C${fx + 80} ${fy - 10} ${fx + 44} ${fy} ${fx} ${fy}C${fx - 44} ${fy} ${fx - 80} ${fy - 10} ${fx - 82} ${fy - 50}C${fx - 86} ${fy - 110} ${fx - 36} ${fy - 140} ${fx} ${fy - 200}Z`, C.red);
  s += fill(`M${fx} ${fy - 136}C${fx + 24} ${fy - 94} ${fx + 56} ${fy - 76} ${fx + 52} ${fy - 38}C${fx + 50} ${fy - 10} ${fx + 26} ${fy - 2} ${fx} ${fy - 2}C${fx - 26} ${fy - 2} ${fx - 50} ${fy - 10} ${fx - 52} ${fy - 38}C${fx - 56} ${fy - 76} ${fx - 24} ${fy - 94} ${fx} ${fy - 136}Z`, C.marigold);
  const kund = [[fx - 110, fy - 6], [fx + 110, fy - 6], [fx + 86, fy + 64], [fx - 86, fy + 64]];
  const ks = shape(kund, { fill: C.maroon, sw: 2 });
  s += ks.fillOnly + doc.clipped(ks.d, line(scaleArcs(kund, { size: 22, rings: 2 }), C.marigold, 1.6)) + ks.strokeOnly;
  s += kalash(1300, 1000, 120, { brass, rand: r });
  s += fill(dashFieldIn(rect(0, 100, W2, 820), { spacing: 90, dash: 7, w: 3, angle: 0.6, rand: r, margin: 0 }), gold, 'opacity=".5"');
  doc.add(s);
  return String(doc);
}
