// Render SVG files to PNG for review: node tools/art/preview.mjs out.png width file.svg [file2.svg ...]
// Several files are laid out side by side on one sheet.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const [out, width, ...files] = process.argv.slice(2);
const W = +width || 1000;
const html = `<!doctype html><body style="margin:0;background:#8a7f78;display:flex;gap:12px;align-items:flex-start;padding:12px">${files
  .map((f) => `<img style="width:${Math.floor((W - 12 * (files.length + 1)) / files.length)}px;display:block" src="data:image/svg+xml;base64,${readFileSync(resolve(f)).toString('base64')}">`)
  .join('')}</body>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: 400 }, deviceScaleFactor: +(process.env.DPR || 1) });
await page.setContent(html);
await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('wrote', out);
