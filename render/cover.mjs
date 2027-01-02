#!/usr/bin/env node
// 9:16 thumbnail: a clean frame (no captions, no hud cards) + big title text.
// node render/cover.mjs --project p.json --t 1.3 --title "line1|line2" --sub "small line" --handle "@x" --out cover.png [--titley 250] [--suby 1740] [--camy -800]
// (--titley 420 --suby 1560 keeps every text inside the 3:4 profile-grid crop, y 240-1680)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, arr) => { if (x.startsWith('--')) acc.push([x.slice(2), arr[i + 1]]); return acc; }, []));
const project = JSON.parse(fs.readFileSync(a.project, 'utf8')); if (project.hud) project.hud.cards = [];
if (a.nohud) delete project.hud;   // optional (--nohud 1): no series chips behind the title
if (a.camy) for (const k of project.shots[0].path || []) k.y = +a.camy;   // optional: move the camera so the subject sits lower under the title
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/render/frame.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
await pg.evaluate(([p]) => window.setup(p, null, 60), [project]);
await pg.evaluate(([t]) => window.renderAt(t, { captions: false }), [+a.t || 1]);
await pg.evaluate(([title, sub, handle, accent, stroke, ty, sy]) => {
  const c = document.getElementById('c'), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
  const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(60,12,10,0.78)'); g.addColorStop(1, 'rgba(60,12,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 760);
  const g2 = x.createLinearGradient(0, 1500, 0, 1920); g2.addColorStop(0, 'rgba(60,12,10,0)'); g2.addColorStop(1, 'rgba(60,12,10,0.85)'); x.fillStyle = g2; x.fillRect(0, 1500, 1080, 420);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const F = '"DK Deva", "Baloo 2", sans-serif';
  const lines = title.split('|');
  lines.forEach((ln, i) => { x.font = `900 ${i ? 150 : 130}px ${F}`; const y = ty + i * 190; x.lineWidth = 26; x.strokeStyle = stroke; x.strokeText(ln, 540, y); x.fillStyle = i ? accent : '#fff7e0'; x.fillText(ln, 540, y); });
  x.font = `800 64px ${F}`; x.lineWidth = 14; x.strokeStyle = stroke; x.strokeText(sub, 540, sy); x.fillStyle = '#fff7e0'; x.fillText(sub, 540, sy);
  x.font = `800 54px ${F}`; x.fillStyle = accent; x.fillText(handle, 540, sy + 95);
}, [a.title, a.sub, a.handle, '#ffd24a', '#3a0d0a', +a.titley || 250, +a.suby || 1740]);
const b64 = await pg.evaluate(() => document.getElementById('c').toDataURL('image/png').split(',')[1]);
fs.writeFileSync(a.out, Buffer.from(b64, 'base64')); console.log('wrote', a.out);
await b.close(); srv.close();
