// Generates every illustration into assets/art. Usage: node tools/art/build.mjs [name ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { door } from './scenes/door.mjs';
import { inner, flaps } from './scenes/inner.mjs';
import { jaipur, pond, pichwai } from './scenes/story.mjs';
import { botanicals } from './scenes/botanicals.mjs';
import { cards, phereBackdrop } from './scenes/cards.mjs';

const SCENES = { door, inner, flaps, jaipur, pond, pichwai, botanicals, cards, 'phere-backdrop': phereBackdrop };

// Mirror an SVG horizontally (for right-hand copies of trees, cows and plants).
function mirror(svg) {
  const [, , w] = svg.match(/viewBox="([\d.-]+) [\d.-]+ ([\d.]+)/);
  const a = svg.indexOf('</defs>') + 7, b = svg.lastIndexOf('</svg>');
  return `${svg.slice(0, a)}<g transform="translate(${w} 0) scale(-1 1)">${svg.slice(a, b)}</g></svg>`;
}
const MIRRORED = { 'mango-tree': 'mango-tree-r', cow: 'cow-r', banana: 'banana-r' };

const only = process.argv.slice(2);
mkdirSync('assets/art', { recursive: true });
for (const [name, make] of Object.entries(SCENES)) {
  if (only.length && !only.includes(name)) continue;
  const t = Date.now();
  const out = make();
  const files = typeof out === 'string' ? { [name]: out } : out;
  for (const [file, svg] of Object.entries(files)) {
    writeFileSync(`assets/art/${file}.svg`, svg);
    console.log(`${file}.svg ${(svg.length / 1024).toFixed(0)}KB ${Date.now() - t}ms`);
    if (MIRRORED[file]) writeFileSync(`assets/art/${MIRRORED[file]}.svg`, mirror(svg));
  }
}
