#!/usr/bin/env node
// Real-look cast audit: node render/real_lineup.mjs "mode=faces&expr=shocked" out.png
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 900 } });
pg.on('pageerror', (e) => console.error('PAGEERROR', e.message));
for (let i = 2; i + 1 < process.argv.length; i += 2) {
  await pg.goto(`http://localhost:${srv.address().port}/render/real_lineup.html?${process.argv[i]}`); await pg.waitForFunction('window.done', null, { timeout: 60000 });
  const d = await pg.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(process.argv[i + 1], Buffer.from(d.split(',')[1], 'base64'));
}
await b.close(); srv.close();
