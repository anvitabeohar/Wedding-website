// Stand-alone botanical pieces: banana plant, parrots on a flowering branch, the bird pair.
import { Doc, rng } from '../lib/core.mjs';
import { bananaPlant, parrot, flowerStem, pomegranate, flyingPair, watercolorFilter } from '../lib/botanical.mjs';

export function botanicals() {
  const out = {};
  {
    const W = 520, H = 900;
    const doc = new Doc(W, H, { id: 'bn' });
    const wc = watercolorFilter(doc, { w: W, h: H, strength: 0.2 });
    doc.add(`<g filter="${wc}">${bananaPlant(doc, 262, 896, 0.86, { rand: rng(601) })}</g>`);
    out.banana = String(doc);
  }
  {
    const W = 600, H = 520;
    const doc = new Doc(W, H, { id: 'pr' });
    const wc = watercolorFilter(doc, { w: W, h: H, strength: 0.18 });
    let g = flowerStem(doc, 300, 512, 1.05, { rand: rng(602) });
    g += parrot(doc, 214, 262, 1.2, { rand: rng(603), rot: -0.12 });
    g += parrot(doc, 392, 168, 1.1, { flip: true, rand: rng(604), rot: 0.08 });
    doc.add(`<g filter="${wc}">${g}</g>`);
    out.parrots = String(doc);
  }
  {
    const W = 900, H = 1000;
    const doc = new Doc(W, H, { id: 'bp' });
    const wc = watercolorFilter(doc, { w: W, h: H, strength: 0.22 });
    doc.add(`<g filter="${wc}">${flyingPair(doc, 450, 500, 0.95, { rand: rng(605) })}</g>`);
    out['bird-pair'] = String(doc);
  }
  return out;
}
