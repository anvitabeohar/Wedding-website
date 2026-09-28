// Copies the runtime libraries and fonts out of node_modules so the site works as plain static files.
import { copyFileSync, mkdirSync } from 'node:fs';

const copy = (from, to) => { mkdirSync(to.replace(/\/[^/]+$/, ''), { recursive: true }); copyFileSync(from, to); };
const nm = 'node_modules';

for (const f of ['gsap.min.js', 'ScrollTrigger.min.js']) copy(`${nm}/gsap/dist/${f}`, `assets/vendor/${f}`);
copy(`${nm}/lenis/dist/lenis.min.js`, 'assets/vendor/lenis.min.js');

const fonts = {
  cinzel: ['cinzel-latin-400-normal', 'cinzel-latin-500-normal', 'cinzel-latin-600-normal'],
  'cormorant-garamond': [
    'cormorant-garamond-latin-400-normal', 'cormorant-garamond-latin-400-italic',
    'cormorant-garamond-latin-500-normal', 'cormorant-garamond-latin-500-italic',
    'cormorant-garamond-latin-600-normal',
  ],
  'tiro-devanagari-hindi': ['tiro-devanagari-hindi-devanagari-400-normal'],
  italiana: ['italiana-latin-400-normal'],
  'pinyon-script': ['pinyon-script-latin-400-normal'],
};
for (const [pkg, files] of Object.entries(fonts)) {
  for (const f of files) copy(`${nm}/@fontsource/${pkg}/files/${f}.woff2`, `assets/fonts/${f}.woff2`);
}
console.log('vendored');
