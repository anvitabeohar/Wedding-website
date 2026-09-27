// Layers for the three story scenes. Each returns { fileName: svg } so the page can move layers independently.
import { Doc, F, TAU, catmull, dotD, ellipse, fill, line, lineD, rect, rng, smoothD, polar, lerp, resample, brushD, taper, Field } from '../lib/core.mjs';
import { C, shape, flower5, leafD, marigold, foilDefs, scaleArcs, dashFieldIn, dotsIn } from '../lib/gond.mjs';
import { garland, rosette } from '../lib/motifs.mjs';
import { elephant, fish, lotus, lilyPad, cow, flyingBird, bird, peacock } from '../lib/creatures.mjs';
import { mangoTree, hawaMahal, cloud, kite, hills } from '../lib/scenery.mjs';

/* ================= Pink City ================= */

export function jaipur() {
  const out = {};
  {
    const W = 1600, H = 1000;
    const doc = new Doc(W, H, { id: 'js' });
    const r = rng(201);
    doc.def(`<linearGradient id="jsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2AE9C"/><stop offset=".55" stop-color="#F8D0BE"/><stop offset="1" stop-color="#FCE8D8"/></linearGradient>`);
    doc.add(fill(lineD(rect(0, 0, W, H), true), 'url(#jsSky)'));
    doc.add(fill(dashFieldIn(rect(0, 0, W, H), { spacing: 30, dash: 5, w: 1.1, angle: -1.25, rand: r, margin: 0, jitter: 0.5 }), '#C9644E', 'opacity=".35"'));
    for (const [x, y, s] of [[230, 200, 1.5], [1320, 150, 1.8], [760, 90, 1.1], [1480, 470, 1.2], [110, 520, 1.1]]) doc.add(cloud(doc, x, y, s, { rand: r, fillC: '#FDEBDD', stroke: '#CF8166' }));
    out['jaipur-sky'] = String(doc);
  }
  {
    const W = 1600, H = 1000;
    const doc = new Doc(W, H, { id: 'jk' });
    const r = rng(202);
    const kites = [
      [180, 380, 1.1, -0.35, [C.red, C.marigoldLight]], [330, 150, 0.7, 0.2, [C.blue, C.pink]], [1300, 330, 1.0, 0.1, [C.greenDeep, C.marigold]],
      [1470, 170, 0.75, -0.25, [C.magenta, C.turmeric]], [1180, 520, 0.6, 0.3, [C.marigold, C.red]], [420, 560, 0.55, -0.1, [C.turmeric, C.blue]],
    ];
    for (const [x, y, s, rot, colors] of kites) doc.add(kite(doc, x, y, s, rot, { colors, rand: r, string: [x < 800 ? -0.4 : 0.4, 1] }));
    for (const [x, y, s, flip] of [[160, 110, 0.5, false], [215, 150, 0.4, false], [1400, 470, 0.5, true], [1450, 505, 0.4, true], [300, 470, 0.34, false]]) doc.add(flyingBird(doc, x, y, s, { flip, rand: r }));
    out['jaipur-kites'] = String(doc);
  }
  {
    const doc = new Doc(1400, 1000, { id: 'hm' });
    doc.add(hawaMahal(doc, 700, 996, 1, { rand: rng(203) }));
    out['hawa-mahal'] = String(doc);
  }
  {
    const W = 1600, H = 150;
    const doc = new Doc(W, H, { id: 'jg' });
    doc.add(fill(lineD(rect(0, 0, W, H), true), '#E3977F'));
    let bricks = '';
    for (let y = 22, row = 0; y < H; y += 24, row++) {
      bricks += `M0 ${y}H${W}`;
      for (let x = (row % 2) * 40; x < W; x += 80) bricks += `M${x} ${y - 24}V${y}`;
    }
    doc.add(line(bricks, '#F6C4B0', 1.4), line(`M0 2H${W}`, C.white, 3), line(`M0 10H${W}`, '#B85C4E', 1.4));
    doc.add(fill(resample([[0, 16], [W, 16]], 14).map(([x, y]) => dotD(x, y, 2)).join(''), C.white));
    out['jaipur-ground'] = String(doc);
  }
  {
    const doc = new Doc(500, 420, { id: 'el' });
    doc.add(elephant(doc, 205, 414, 0.95, { rand: rng(204) }));
    out['elephant'] = String(doc);
  }
  return out;
}

/* ================= Lotus pond ================= */

function seigaiha(doc, W, H, { r = 30, bg, stroke, sw = 1.3 }) {
  let s = fill(lineD(rect(0, 0, W, H), true), bg);
  for (let row = 0, y = r * 0.6; y <= H + r; row++, y += r * 0.55) {
    const off = row % 2 ? r : 0;
    let f = '', st = '';
    for (let x = -r + off; x <= W + r; x += r * 2) {
      f += `M${F(x - r)} ${F(y)}A${r} ${r} 0 0 1 ${F(x + r)} ${F(y)}Z`;
      for (const k of [0.96, 0.72, 0.48, 0.24]) {
        const rr = r * k;
        st += `M${F(x - rr)} ${F(y)}A${F(rr)} ${F(rr)} 0 0 1 ${F(x + rr)} ${F(y)}`;
      }
    }
    s += fill(f, bg) + line(st, stroke, sw);
  }
  return s;
}

function lotusBand(doc, W, H, r, { flipY = false } = {}) {
  // rows of pads and upright lotuses, densest at the outer edge
  let s = '';
  const items = [];
  for (let i = 0; i < 70; i++) {
    const t = Math.pow(r(), 1.6);
    const y = flipY ? H - t * H * 0.92 : t * H * 0.92;
    items.push({ x: r() * W, y, kind: r() < 0.55 ? 'pad' : r() < 0.7 ? 'lotus' : 'bud', t });
  }
  items.sort((a, b) => a.y - b.y);
  for (const it of items) {
    const sc = 0.75 + (1 - it.t) * 0.5;
    if (it.kind === 'pad') s += lilyPad(doc, it.x, it.y, 46 * sc, 20 * sc, { rand: r, color: r.pick([C.leaf, '#3B7D45', '#2A6236']) });
    else if (it.kind === 'lotus') {
      s += line(lineD([[it.x, it.y], [it.x + r.jit(6), it.y + 40 * sc]]), C.leafDark, 3);
      s += lilyPad(doc, it.x + 18 * sc, it.y + 34 * sc, 30 * sc, 12 * sc, { rand: r });
      s += lotus(doc, it.x, it.y, 0.55 * sc, { tone: r() < 0.4 ? 1 : 0 });
    } else {
      s += line(lineD([[it.x, it.y], [it.x, it.y + 34 * sc]]), C.leafDark, 2.6);
      s += shape([[it.x, it.y + 6], [it.x - 10 * sc, it.y - 10 * sc], [it.x, it.y - 32 * sc], [it.x + 10 * sc, it.y - 10 * sc]], { fill: C.lotus, stroke: C.roseDeep, sw: 1, curve: true }).svg;
    }
  }
  return s;
}

export function pond() {
  const out = {};
  {
    const W = 1600, H = 1000;
    const doc = new Doc(W, H, { id: 'pw' });
    doc.def(`<radialGradient id="pwGlow" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#2E4C86" stop-opacity=".55"/><stop offset="1" stop-color="#2E4C86" stop-opacity="0"/></radialGradient>`);
    doc.add(seigaiha(doc, W, H, { r: 28, bg: '#1A2A50', stroke: '#2B4176', sw: 1.2 }));
    doc.add(fill(lineD(rect(0, 0, W, H), true), 'url(#pwGlow)'));
    out['pond-water'] = String(doc);
  }
  for (const [name, flipY, seed] of [['pond-top', false, 301], ['pond-bottom', true, 302]]) {
    const W = 1600, H = 360;
    const doc = new Doc(W, H, { id: name === 'pond-top' ? 'pt' : 'pb' });
    doc.add(lotusBand(doc, W, H, rng(seed), { flipY }));
    out[name] = String(doc);
  }
  {
    const doc = new Doc(420, 240, { id: 'fa' });
    doc.add(fish(doc, 220, 120, 0.9, { rand: rng(303) }));
    out['fish-red'] = String(doc);
  }
  {
    const doc = new Doc(420, 240, { id: 'fb' });
    doc.add(fish(doc, 200, 120, 0.9, { flip: true, rand: rng(304), pal: { body: C.blue, head: C.lotus, tail: C.pink, fin: C.marigold, dash: C.white, band: C.marigoldLight } }));
    out['fish-blue'] = String(doc);
  }
  {
    const doc = new Doc(420, 240, { id: 'fc' });
    doc.add(fish(doc, 220, 120, 0.9, { rand: rng(305), pal: { body: C.greenDeep, head: C.turmeric, tail: C.marigold, fin: C.red, dash: C.white, band: C.lotus } }));
    out['fish-green'] = String(doc);
  }
  return out;
}

/* ================= Pichwai ================= */

export function pichwai() {
  const out = {};
  {
    const W = 1600, H = 1000;
    const doc = new Doc(W, H, { id: 'pc' });
    const gold = foilDefs(doc, W, H);
    const id = 'pcButi';
    doc.def(`<pattern id="${id}" width="110" height="110" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${C.gold}" stroke-width="1.5" opacity=".6"><path id="pcM" d="M28 14c10 5 11 18 1 22-7 3-11 10-10 18-8-9-9-25 1-34 2-2 5-4 8-6z" fill="${C.gold}" fill-opacity=".2"/><path d="M25 25c3 2 3 7 0 9"/></g>
      <use href="#pcM" x="55" y="55"/>
      <g fill="${C.gold}" opacity=".5"><circle cx="82" cy="24" r="2.4"/><circle cx="82" cy="16" r="1.6"/><circle cx="89" cy="24" r="1.6"/><circle cx="82" cy="32" r="1.6"/><circle cx="75" cy="24" r="1.6"/>
      <circle cx="28" cy="80" r="2.4"/><circle cx="28" cy="72" r="1.6"/><circle cx="35" cy="80" r="1.6"/><circle cx="28" cy="88" r="1.6"/><circle cx="21" cy="80" r="1.6"/></g></pattern>`);
    doc.add(fill(lineD(rect(0, 0, W, H), true), '#D4521D'), fill(lineD(rect(0, 0, W, H), true), `url(#${id})`));
    // canopy frieze: scalloped arches with hanging lotus-bud tassels
    doc.add(fill(lineD(rect(0, 0, W, 64), true), C.maroon), line(`M0 64H${W}`, gold, 3));
    doc.add(fill(resample([[0, 32], [W, 32]], 22).map(([x, y]) => dotD(x, y, 3)).join(''), gold));
    let arches = '';
    const n = 20, aw = W / n;
    for (let i = 0; i < n; i++) arches += `M${F(i * aw)} 64Q${F(i * aw + aw / 2)} 150 ${F((i + 1) * aw)} 64Z`;
    doc.add(fill(arches, '#1F4D35'), line(arches, gold, 2));
    for (let i = 0; i <= n; i++) {
      const x = i * aw;
      doc.add(line(`M${F(x)} 64V120`, gold, 1.6));
      doc.add(shape([[x, 138], [x - 7, 124], [x, 112], [x + 7, 124]], { fill: C.lotus, stroke: C.roseDeep, sw: 1, curve: true }).svg);
    }
    out['pichwai-bg'] = String(doc);
  }
  {
    const doc = new Doc(520, 740, { id: 'mt' });
    doc.add(mangoTree(doc, 260, 725, 1, { rand: rng(401) }));
    out['mango-tree'] = String(doc);
  }
  {
    const doc = new Doc(470, 320, { id: 'cw' });
    doc.add(cow(doc, 175, 314, 1, { rand: rng(402) }));
    out['cow'] = String(doc);
  }
  {
    const W = 1600, H = 330;
    const doc = new Doc(W, H, { id: 'md' });
    const r = rng(403);
    const hill = [[0, H], [0, 90], ...catmull([[0, 90], [260, 50], [560, 80], [800, 60], [1060, 84], [1340, 50], [1600, 80]], false, 12), [W, H]];
    const hs = shape(hill, { fill: '#2F6B3A', sw: 1.8, amp: 0.6 });
    doc.add(hs.fillOnly, doc.clipped(hs.d, line(scaleArcs(hill, { size: 30, rings: 3 }), '#4C8E52', 1.1)), hs.strokeOnly);
    const lower = [[0, H], [0, 190], ...catmull([[0, 190], [400, 160], [800, 196], [1200, 164], [1600, 190]], false, 12), [W, H]];
    doc.add(shape(lower, { fill: '#1F4D2C', sw: 1.6, amp: 0.6 }).svg);
    for (let i = 0; i < 34; i++) {
      const x = 30 + i * 47 + r.jit(14), y = 150 + r() * 150;
      if (i % 3 === 0) doc.add(lilyPad(doc, x, y + 16, 34, 14, { rand: r }));
      else {
        doc.add(line(smoothD([[x, y + 50], [x + r.jit(8), y + 24], [x, y]]), C.leafDark, 3));
        doc.add(lotus(doc, x, y, 0.42 + r() * 0.2, { tone: i % 2 }));
      }
    }
    out['meadow'] = String(doc);
  }
  {
    const W = 180, H = 560;
    const doc = new Doc(W, H, { id: 'ls' });
    const cx = W / 2;
    doc.add(line(smoothD([[cx, H], [cx - 4, H * 0.6], [cx, 90]]), C.leafDark, 5));
    for (const [y, side] of [[300, -1], [400, 1], [200, 1]]) doc.add(line(smoothD([[cx, y + 30], [cx + side * 30, y + 10], [cx + side * 52, y - 16]]), C.leafDark, 3));
    doc.add(lotus(doc, cx - 52, 184, 0.5, { tone: 1 }), lotus(doc, cx + 52, 384, 0.5, { tone: 1 }));
    doc.add(shape([[cx - 52, 290], [cx - 62, 272], [cx - 52, 248], [cx - 42, 272]], { fill: C.lotus, stroke: C.roseDeep, sw: 1, curve: true }).svg);
    doc.add(lotus(doc, cx, 90, 0.95));
    out['lotus-stem'] = String(doc);
  }
  return out;
}
