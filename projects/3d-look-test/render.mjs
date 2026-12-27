// node projects/3d-look-test/render.mjs still t1 t2 ... | video <part> <parts>   [--plain]   (needs: python3 -m http.server 8123 at the repo root)
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs';
const { chromium } = createRequire('/opt/')('playwright'); const args = process.argv.slice(2), plain = args.includes('--plain'), [mode, ...a] = args.filter((x) => x !== '--plain');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 400, height: 700 } });
p.on('console', (m) => m.type() === 'error' && console.log(m.text())); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:8123/projects/3d-look-test/index.html${plain ? '?plain' : ''}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
const DUR = await p.evaluate(() => window.DUR), dir = 'out/3d-look' + (plain ? '-plain' : ''); fs.mkdirSync(dir, { recursive: true });
const fmt = process.env.PNG ? 'image/png' : 'image/jpeg', ext = process.env.PNG ? 'png' : 'jpg'; // PNG=1 for exact before/after checks
const shot = async (t) => Buffer.from((await p.evaluate(([t, f]) => { window.renderAt(t); return document.getElementById('out').toDataURL(f, 0.93); }, [t, fmt])).split(',')[1], 'base64');
if (mode === 'still') for (const t of a) { const s = Date.now(); fs.writeFileSync(`${dir}/s_${(+t).toFixed(2).padStart(5, '0')}.${ext}`, await shot(+t)); console.log(t, Date.now() - s, 'ms'); }
else { const [i, n] = a.map(Number), N = Math.round(DUR * 30), f0 = Math.floor(N * i / n), f1 = Math.floor(N * (i + 1) / n), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', `${dir}/p${i}.mp4`]);
  for (let f = f0; f < f1; f++) if (!ff.stdin.write(await shot(f / 30))) await new Promise((r) => ff.stdin.once('drain', r)); ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
await b.close();
