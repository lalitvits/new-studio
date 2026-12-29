#!/usr/bin/env node
// Stills and 1 s contact sheets (RULES 12): node render/stills.mjs --project p.json --out dir [--times 0,1.5,3] [--sheet 1] [--scale 0.5]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { projectEnvelope } from './envelope.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, arr) => { if (x.startsWith('--')) acc.push([x.slice(2), arr[i + 1]]); return acc; }, []));
const project = JSON.parse(fs.readFileSync(a.project, 'utf8')); const out = path.resolve(a.out); fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
const errs = []; pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await pg.goto(`http://127.0.0.1:${srv.address().port}/render/frame.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
const info = await pg.evaluate(([p, e]) => window.setup(p, e, p.voice?.envRate || 60), [project, project.voice?.env || projectEnvelope(a.project)]);
const times = a.times ? a.times.split(',').map(Number) : Array.from({ length: Math.floor(info.duration / (+a.sheet || 1)) + 1 }, (_, i) => Math.min(info.duration - 0.05, i * (+a.sheet || 1)));
const scale = +a.scale || 1; const files = [];
for (const t of times) { const r = await pg.evaluate((tt) => window.renderAt(tt), t); const f = path.join(out, `f_${t.toFixed(2).padStart(6, '0')}.jpg`);
  const b64 = await pg.evaluate((q) => document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1], 0.92); fs.writeFileSync(f, Buffer.from(b64, 'base64')); files.push(f); console.log(t.toFixed(2), 'shot', r.shot, 'person', r.personVisible); }
if (a.sheet) { // 10 columns x N rows
  const cols = 10; const w = Math.round(1080 * (+a.tile || 0.16)); const lst = path.join(out, 'list.txt'); fs.writeFileSync(lst, files.map((f) => `file '${f}'\nduration 1`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', `scale=${w}:-1,tile=${cols}x${Math.ceil(files.length / cols)}:padding=4:color=white`, '-frames:v', '1', path.join(out, 'sheet.jpg')]); console.log('sheet.jpg'); }
console.log('duration', info.duration.toFixed(2), 'shots', info.shots, errs.length ? 'ERRORS ' + errs.slice(0, 5).join(' | ') : 'no page errors');
await b.close(); srv.close();
