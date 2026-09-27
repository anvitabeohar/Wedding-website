// Contact sheet of screenshots: node tools/dev/sheet.mjs out.png colWidth a.png b.png ...
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const [out, colW, ...files] = process.argv.slice(2);
const html = `<body style="margin:0;background:#333;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:${(+colW + 8) * Math.min(files.length, 6) + 8}px">${files.map((f) => `<figure style="margin:0;color:#ddd;font:12px sans-serif"><img style="width:${colW}px;display:block" src="data:image/png;base64,${readFileSync(f).toString('base64')}"><figcaption>${f.split('/').pop()}</figcaption></figure>`).join('')}</body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: (+colW + 8) * Math.min(files.length, 6) + 16, height: 400 } });
await p.setContent(html);
await p.screenshot({ path: out, fullPage: true });
await b.close();
