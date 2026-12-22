// node projects/3d-test/render.mjs still t1 t2 ... | video <part> <parts>   (needs http.server 8123 at the repo root)
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs';
const { chromium } = createRequire('/opt/')( 'playwright' ); const [mode, ...a] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 400, height: 700 } });
p.on('console', (m) => m.type() === 'error' && console.log(m.text())); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('http://localhost:8123/projects/3d-test/index.html'); await p.waitForFunction('window.ready', null, { timeout: 60000 });
const shot = async (t) => Buffer.from((await p.evaluate((t) => { window.renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', 0.95); }, t)).split(',')[1], 'base64');
fs.mkdirSync('out/3d', { recursive: true });
if (mode === 'still') for (const t of a) { const s = Date.now(); fs.writeFileSync(`out/3d/s_${(+t).toFixed(2).padStart(5, '0')}.jpg`, await shot(+t)); console.log(t, Date.now() - s, 'ms'); }
else { const [i, n] = a.map(Number), N = 300, f0 = Math.floor(N * i / n), f1 = Math.floor(N * (i + 1) / n), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', `out/3d/p${i}.mp4`]);
  for (let f = f0; f < f1; f++) if (!ff.stdin.write(await shot(f / 30))) await new Promise((r) => ff.stdin.once('drain', r)); ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
await b.close();
