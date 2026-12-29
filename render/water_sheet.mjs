#!/usr/bin/env node
// WaterFX reference sheet and determinism check: node render/water_sheet.mjs [--out dir] [--times 0.6,1.1]   (exit code 1 when a check fails)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, out = arg('out', ''), times = arg('times', '0.6,1.1').split(',').map(Number);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const open = async () => { const pg = await b.newPage({ viewport: { width: 1500, height: 1500 } }); pg.on('pageerror', (e) => errs.push(String(e))); await pg.goto(`http://127.0.0.1:${srv.address().port}/render/water_sheet.html`); await pg.waitForFunction(() => window.ready === true); await pg.evaluate(() => window.draw(0)); return pg; }; // one drawing first, like render/frame.html: the browser rounds the first one of a page by 1-2 of 255
const b = await chromium.launch(), errs = [], A = await open(), B = await open(); let bad = 0; const ok = (n, p, i = '') => { if (!p) bad++; console.log(`${p ? 'ok  ' : 'FIX '} ${n}${i ? '  · ' + i : ''}`); };
const hash = (pg, t) => pg.evaluate(async (x) => { window.draw(x); const c = document.getElementById('c'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, h = await crypto.subtle.digest('SHA-256', d); return [...new Uint8Array(h)].map((v) => v.toString(16)).join(''); }, t);
const T = Array.from({ length: 12 }, (_, i) => +(i * 0.37 + 0.03).toFixed(3)), fwd = []; for (const t of T) fwd.push(await hash(A, t));
await B.evaluate(() => { window.dirty = true; }); // and with another drawing's state left on the canvas
const back = {}; for (const t of [...T].reverse()) back[t] = await hash(B, t); // another page, other order: what a parallel part or a scrub does
ok('same picture forwards, backwards, in another process and on a dirty canvas', T.every((t, i) => fwd[i] === back[t]), `${T.length} times`); ok('it moves', new Set(fwd).size === T.length);
const src = fs.readdirSync(path.join(ROOT, 'js/fx')).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(ROOT, 'js/fx', f), 'utf8').replace(/\/\/.*$/gm, '')).join('\n'); ok('no clock and no Math.random in js/fx', !/Math\.random|Date\.now|performance\.now|new Date/.test(src));
const jump = await A.evaluate(() => { const c = document.getElementById('c'), g = () => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return d; }; const r = []; let p = null; for (let i = 0; i < 60; i++) { window.draw(2 + i / 30); const d = g(); if (p) { let n = 0; for (let k = 0; k < d.length; k += 16) if (Math.abs(d[k] - p[k]) > 40) n++; r.push(n / (d.length / 16)); } p = d; } return r; });
const med = [...jump].sort((x, y) => x - y)[30]; ok('no flicker: no frame changes far more than its neighbours', Math.max(...jump) < med * 1.8, `median ${(med * 100).toFixed(2)} %, max ${(Math.max(...jump) * 100).toFixed(2)} %`);
ok('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
if (out) { fs.mkdirSync(out, { recursive: true }); for (const t of times) { await A.evaluate((x) => window.draw(x), t); fs.writeFileSync(path.join(out, `water_${t.toFixed(2)}.png`), await A.locator('#c').screenshot()); } }
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
