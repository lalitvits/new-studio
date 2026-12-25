#!/usr/bin/env node
// Turnaround sheet (RULES 8.4): node render/cast_sheet.mjs projects/<p>/cast.json out.png
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [cast, out] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2400, height: 1000 } });
pg.on('pageerror', (e) => console.error('PAGEERROR', e.message)); pg.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await pg.goto(`http://localhost:${port}/render/folk_faces.html?cast=/${path.relative(ROOT, path.resolve(cast))}`);
await pg.waitForFunction('window.done', null, { timeout: 15000 }); await pg.evaluate(() => document.fonts.ready);
await pg.locator('canvas').screenshot({ path: out }); await b.close(); srv.close();
