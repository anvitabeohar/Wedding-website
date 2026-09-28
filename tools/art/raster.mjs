// Rasterize SVGs to PNG: node tools/art/raster.mjs width in.svg out.png [in2.svg out2.png ...]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const [width, ...pairs] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: 400 } });
for (let i = 0; i < pairs.length; i += 2) {
  const src = pairs[i];
  const mime = src.endsWith('.svg') ? 'image/svg+xml' : 'image/webp';
  await p.setContent(`<body style="margin:0"><img style="width:${width}px;display:block" src="data:${mime};base64,${readFileSync(src).toString('base64')}">`);
  await p.evaluate(() => document.images[0].decode());
  await p.locator('img').screenshot({ path: pairs[i + 1] });
}
await b.close();
