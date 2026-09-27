// The inside of the gatefold: the invitation panel (text is HTML on top) and the two flap linings.
import { Doc, F, catmull, dotD, ellipse, fill, line, lineD, rect, rng, smoothD, polar, lerp, resample, brushD, taper } from '../lib/core.mjs';
import { C, shape, flower5, leafD, marigold, foilDefs, scaleArcs } from '../lib/gond.mjs';
import { jaalPattern, flowerChain, garland, rosette, brassDefs, vine } from '../lib/motifs.mjs';
import { sun, peacock, lotus } from '../lib/creatures.mjs';

export function inner() {
  const W = 900, H = 1280, cx = W / 2;
  const doc = new Doc(W, H, { id: 'in' });
  const r = rng(77);
  const gold = foilDefs(doc, W, H);
  doc.add(fill(lineD(rect(0, 0, W, H), true), '#FCF5EA'));

  // foil frame with corner flowers
  for (const [inset, w] of [[22, 2.2], [32, 0.9]]) doc.add(line(lineD(rect(inset, inset, W - 2 * inset, H - 2 * inset), true), gold, w));
  doc.add(line(lineD(rect(44, 44, W - 88, H - 88), true), C.rose, 0.8));
  for (const [x, y] of [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]]) doc.add(flower5(x, y, 12, { petal: C.rose, center: C.marigoldLight }), fill(dotD(x, y, 3), gold));

  // sun over a small garland
  doc.add(sun(doc, cx, 236, 88, { rand: r }));

  // ground: scalloped Gond hill
  const gy = 1140;
  const hill = [[60, H - 60], [60, gy + 20], ...catmull([[60, gy + 20], [240, gy - 6], [cx, gy - 16], [W - 240, gy - 6], [W - 60, gy + 20]], false, 12), [W - 60, H - 60]];
  const hs = shape(hill, { fill: '#2E5B3C', sw: 1.6, amp: 0.6 });
  doc.add(hs.fillOnly, doc.clipped(hs.d, line(scaleArcs(hill, { size: 26, rings: 3 }), '#4F8A5C', 1.1)), hs.strokeOnly);
  // grass tufts and little red flowers
  for (let i = 0; i < 26; i++) {
    const x = 80 + i * 29 + r.jit(8), y = gy + 8 + r.jit(6) + Math.abs(x - cx) * 0.03;
    for (let k = -2; k <= 2; k++) doc.add(fill(brushD([[x, y], [x + k * 3, y - 10], [x + k * 5, y - 18 - r() * 8]], taper(2.2, 0.5)), k % 2 ? '#7FB24A' : C.leaf));
    if (i % 3 === 1) doc.add(flower5(x + 6, y - 20, 5, { petal: C.red, center: C.marigoldLight }));
  }

  // lotus plant between the peacocks
  const stems = [[-44, 1030, -0.35], [0, 960, 0], [44, 1030, 0.35], [-24, 1082, -0.2], [26, 1080, 0.2]];
  for (const [dx, ty, lean] of stems) {
    const tip = [cx + dx, ty];
    doc.add(line(smoothD([[cx + dx * 0.2, gy - 4], [cx + dx * 0.7, (gy + ty) / 2], tip]), C.leafDark, 3));
  }
  for (const [dx, y, side] of [[-70, 1110, -1], [70, 1106, 1]]) {
    const b = [cx + dx * 0.3, 1122];
    doc.add(shape([[b[0], b[1]], [b[0] + side * 30, y - 26], [b[0] + side * 70, y - 12], [b[0] + side * 64, y + 8], [b[0] + side * 20, y + 10]], { fill: C.leaf, stroke: C.leafDark, sw: 1.2, curve: true }).svg);
  }
  doc.add(lotus(doc, cx - 44, 1030, 0.62, { tone: 1 }), lotus(doc, cx + 44, 1030, 0.62, { tone: 1 }), lotus(doc, cx, 960, 0.9));
  for (const [dx, y] of [[-24, 1082], [26, 1080]]) {
    const b = [cx + dx, y];
    doc.add(shape([[b[0], b[1] + 6], [b[0] - 10, b[1] - 10], [b[0], b[1] - 28], [b[0] + 10, b[1] - 10]], { fill: C.lotus, stroke: C.roseDeep, sw: 1, curve: true }).svg);
  }

  // peacocks facing the lotus
  doc.add(peacock(doc, cx - 96, gy + 6, 0.82, { rand: r }));
  doc.add(peacock(doc, cx + 96, gy + 6, 0.82, { rand: r, flip: true }));
  return String(doc);
}

// Linings of the two gatefold flaps (seen once they swing open).
export function flaps() {
  const out = {};
  for (const side of ['left', 'right']) {
    const W = 450, H = 1280;
    const doc = new Doc(W, H, { id: side === 'left' ? 'fl' : 'fr' });
    const r = rng(side === 'left' ? 5 : 6);
    const jaal = jaalPattern(doc, { w: 50, h: 66, opacity: 0.55 });
    const gold = foilDefs(doc, W, H);
    doc.add(fill(lineD(rect(0, 0, W, H), true), '#EFA3AF'), fill(lineD(rect(0, 0, W, H), true), jaal));
    const inset = 26;
    doc.add(line(lineD(rect(inset, inset, W - 2 * inset, H - 2 * inset), true), gold, 2), line(lineD(rect(inset + 8, inset + 8, W - 2 * inset - 16, H - 2 * inset - 16), true), C.white, 0.9));
    // a hanging toran of marigold strands along the outer edge
    const ex = side === 'left' ? 60 : W - 60;
    for (let k = 0; k < 3; k++) {
      const x = ex + (side === 'left' ? k : -k) * 20;
      for (let y = 60 + k * 18, i = 0; y < H - 90 - k * 30; y += 13, i++) doc.add(marigold(x, y, 6.2, { rand: r, color: i % 4 === 3 ? C.marigoldLight : C.marigold }));
    }
    // medallions down the middle
    const mx = side === 'left' ? W * 0.58 : W * 0.42;
    for (const y of [260, 640, 1020]) {
      doc.add(fill(dotD(mx, y, 70), '#F7C9CE'), line(dotD(mx, y, 70), C.roseDeep, 1.4), line(dotD(mx, y, 62), gold, 1.6));
      doc.add(rosette(mx, y, 44, { petals: 12, fillC: C.rose, stroke: C.roseDeep, center: C.marigoldLight }));
      doc.add(rosette(mx, y, 22, { petals: 8, fillC: C.marigoldLight, stroke: C.marigoldDeep, center: C.red, inner: false }));
    }
    out[`flap-${side}`] = String(doc);
  }
  return out;
}
