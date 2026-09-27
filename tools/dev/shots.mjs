// Dev helper: screenshots of the running site at chosen points in each scene.
// node tools/dev/shots.mjs <width> <height> <prefix> "gate:0,.3,.6;city:.2,.8"
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const [w, h, prefix, spec = 'gate:0'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1) });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(process.env.URL || 'http://localhost:8765/', { waitUntil: 'load' });
await page.waitForSelector('.loader.done', { timeout: 15000 }).catch(() => errors.push('loader never finished'));
await page.waitForTimeout(1800);
for (const part of spec.split(';')) {
  const [sel, stops] = part.split(':');
  for (const f of stops.split(',').map(Number)) {
    const y = await page.evaluate(([sel, f]) => {
      const el = document.querySelector(sel.startsWith('.') || sel.startsWith('#') ? sel : '.' + sel);
      const range = Math.max(0, el.offsetHeight - 2 * innerHeight);
      return el.offsetTop + f * (range || el.offsetHeight - innerHeight);
    }, [sel, f]);
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${process.env.OUT || '.preview'}/${prefix}-${sel}-${f}.png` });
  }
}
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no errors');
await browser.close();
