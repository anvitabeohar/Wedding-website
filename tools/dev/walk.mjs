// Screenshots of the 3D walk-through at given t values: node tools/dev/walk.mjs w h prefix 0,0.6,1.6
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const [w, h, prefix, stops = '0'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://localhost:8765/');
await p.waitForSelector('.loader.done', { timeout: 30000 }).catch(() => errs.push('loader stuck'));
await p.waitForTimeout(3500);
for (const t of stops.split(',').map(Number)) {
  await p.evaluate((t) => scrollTo(0, t * innerHeight * 1.15), t);
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `.preview/${prefix}-${t}.png` });
}
console.log(await p.evaluate(() => document.documentElement.className), errs.length ? errs.join('\n') : 'no errors');
await b.close();
