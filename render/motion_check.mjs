#!/usr/bin/env node
// RULES 6 / 12.1 numbers: node render/motion_check.mjs projects/p/p.json [2/4]  → still windows, person in the first 3 s, shot lengths
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { projectEnvelope } from './envelope.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const project = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/render/frame.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
const info = await pg.evaluate(([p, e]) => window.setup(p, e, p.voice?.envRate || 60), [project, project.voice?.env || projectEnvelope(process.argv[2])]);
const [part, parts] = (process.argv[3] || '1/1').split('/').map(Number); // 2/4 = the second of four stretches, to run them side by side
const res = await pg.evaluate(async ([dur, part, parts]) => {
  const c = document.getElementById('c'), s = document.createElement('canvas'); s.width = 108; s.height = 192; const sx = s.getContext('2d', { willReadFrequently: true });
  const grab = async (t) => { const r = await window.renderAt(t); sx.drawImage(c, 0, 0, 108, 192); return { d: sx.getImageData(0, 0, 108, 192).data, r }; };
  const out = [];
  const N = Math.ceil((dur - 0.1) / 0.25); for (let i = Math.floor(N * (part - 1) / parts); i < Math.floor(N * part / parts); i++) { const t = i * 0.25; const a = await grab(t), b2 = await grab(t + 1 / 3); let n = 0; for (let i = 0; i < a.d.length; i += 4) { const d = Math.abs(a.d[i] - b2.d[i]) + Math.abs(a.d[i + 1] - b2.d[i + 1]) + Math.abs(a.d[i + 2] - b2.d[i + 2]); if (d > 12) n++; }
    out.push({ t, moving: n / (a.d.length / 4), person: a.r.personVisible, shot: a.r.shot }); }
  return out;
}, [info.duration, part, parts]);
const still = res.filter((x) => x.moving < 0.004);
const first3 = res.filter((x) => x.t < 3);
console.log(`windows ${res.length}; moving >= 0.4% of pixels in ${(100 * (1 - still.length / res.length)).toFixed(0)}% ; still windows: ${still.map((x) => x.t.toFixed(2)).join(', ') || 'none'}`);
console.log(`person in every 0.25 s window of 0-3 s: ${first3.every((x) => x.person)} (${first3.filter((x) => !x.person).map((x) => x.t).join(',') || 'all present'})`);
const per = {}; res.forEach((x) => (per[x.shot] = (per[x.shot] || 0) + 0.25)); console.log('shot lengths (s):', JSON.stringify(per));
console.log('min moving ratio', Math.min(...res.map((x) => x.moving)).toFixed(4));
await b.close(); srv.close();
