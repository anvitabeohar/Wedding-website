// Render an SVG illustration to a transparent 2000px PNG next to it, for tools/prepare_art.py.
//   node tools/render_svg.js assets/originals/reception.svg
// Needs Playwright (Chromium).
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const src = path.resolve(process.argv[2]);
  const out = src.replace(/\.svg$/, '.png');
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 2000, height: 2000 } })).newPage();
  await page.goto('file://' + src);
  await page.screenshot({ path: out, omitBackground: true });
  await browser.close();
  console.log('wrote', path.relative(process.cwd(), out));
})();
