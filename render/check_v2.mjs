#!/usr/bin/env node
// Checks for engine v2 projects: node render/check_v2.mjs projects/<name>/<name>.json   (exit code 1 when something fails)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import * as M from '../js/draw/motion.js'; import { projectEnvelope } from './envelope.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
globalThis.localStorage ??= { getItem: () => null, setItem() {} }; // analysis.js pulls in the app's browser store
const { timeline } = await import('../js/analysis.js');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const file = process.argv[2], p = JSON.parse(fs.readFileSync(file, 'utf8')), tl = timeline(p), hud = p.hud, FPS = 30;
let bad = 0; const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'ok  ' : 'FIX '} ${name}${info ? '  · ' + info : ''}`); };
const frames = Array.from({ length: Math.round(tl.duration * FPS) }, (_, i) => i / FPS), P = M.PHASE;

// ---- logic: phases, meter, rig, camera ----
ok('project runs on engine v2', M.isV2(p));
ok('phases are the known ones, in time order', hud.phases.every((x, i) => P[x.phase] && (!i || x.from > hud.phases[i - 1].from)), hud.phases.map((x) => `${x.phase} ${x.from}`).join(', '));
const quizFrom = hud.phases.find((x) => x.phase === P.QUIZ_EVAL).from, revealTo = M.mountWindow(p, 'quiz')[1];
for (const ui of ['quiz', 'objective']) ok(`${ui} is unmounted after REVEAL_CORRECT`, frames.filter((t) => t >= revealTo + M.EXIT).every((t) => M.mountK(p, ui, t) === 0), `out ${revealTo}-${(revealTo + M.EXIT).toFixed(2)} s`);
ok('meter colours: red >= 75, amber 40-74, green < 40', [[100, 'red'], [75, 'red'], [74, 'amber'], [40, 'amber'], [39, 'green'], [0, 'green']].every(([v, c]) => M.meterColor(v) === c));
const mt = hud.meter.targets, part1 = !hud.options.some((o) => o.mark), wrong = part1 ? [] : hud.options.filter((o) => !o.mark.ok).map((o) => o.mark.at), right = part1 ? Infinity : hud.options.find((o) => o.mark.ok).mark.at; // Part 1: nothing is marked right or wrong
if (part1) { const f = (o) => (o.hi || []).reduce((a, [x, y]) => a + y - x, 0), n = hud.options.map(f); ok('Part 1: no answer is given away (no badge flips, highlights only while the numbers are asked)', hud.options.every((o) => o.at < Math.min(...hud.options.flatMap((q) => q.hi.map((h) => h[0])))), `highlight ${n.map((x) => x.toFixed(2)).join(' / ')} s`); }
const vals = frames.map((t) => M.meterValue(hud.meter, t));
ok('meter never drops before the right answer', frames.every((t, i) => !i || t > right || vals[i] >= vals[i - 1] - 1e-9), mt.map((k) => `${k.at}s→${k.to}%`).join(' '));
ok('meter never rises after the right answer', frames.every((t, i) => !i || t <= right || vals[i] <= vals[i - 1] + 1e-9));
ok('every wrong answer pushes the meter up, with an alert', wrong.every((t) => M.meterValue(hud.meter, t + 0.7) > M.meterValue(hud.meter, t) && M.meterAlert(hud.meter, t + 0.05).k > 0.5));
ok('transitions are 150-250 ms', M.TRANSITION >= 0.15 && M.TRANSITION <= 0.25, `${M.TRANSITION * 1000} ms`);
for (const c of p.characters) { const T = Array.from({ length: 12000 }, (_, i) => i / 100), r = T.map((t) => M.idleRig(c, t)), st = T.filter((t, i) => i && r[i].blink > 0 && r[i - 1].blink === 0), g = st.slice(1).map((t, i) => t - st[i]);
  ok(`${c.name}: blink every 3-5 s, breathing within 2 px / 0.99-1.01`, Math.min(...g) > 2.97 && Math.max(...g) < 5.03 && r.every((x) => Math.abs(x.bodyY) <= 2 && Math.abs(x.bodyScaleY - 1) <= 0.0101), `gaps ${Math.min(...g).toFixed(1)}-${Math.max(...g).toFixed(1)} s`); }
const cams = tl.shots.map((e) => M.cameraWrap({ hud: {} }, e, e.end).zoom); ok('camera push-in per scene is 2-4 %', cams.every((z) => z >= 1.02 && z <= 1.04));
const sh = frames.flatMap((t) => { const c = M.cameraWrap(p, tl.shots[0], t); return Math.hypot(c.x, c.y) > 0.01 ? [[t, Math.abs(c.x)]] : []; }); ok('6 px shake only on the wrong-answer buzzers', (part1 ? !sh.length : sh.length > 0) && sh.every(([t, x]) => x <= 6.01 && wrong.some((w) => t >= w && t < w + 0.71)), `peak ${Math.max(...sh.map((x) => x[1])).toFixed(1)} px`);

// ---- pixels ----
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const errs = [], browsers = [], open = async () => { const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); browsers.push(b); pg.on('pageerror', (e) => errs.push(String(e))); await pg.goto(`http://127.0.0.1:${srv.address().port}/render/frame.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 60000 }); return pg; };
const [pg, ...ghostPages] = await Promise.all([0, 1, 2, 3].map(open)); // four browsers side by side: one measures the overlays, three look for ghosting
const env = projectEnvelope(file);

// ghosting: outside the 200 ms windows a frame must not change when every OTHER scene is replaced by something else
const mids = tl.shots.flatMap((e) => [e.start + 0.11, (e.start + e.end) / 2, e.end - 0.11].filter((t) => t > e.start && t < e.end).map((t) => [e.i, t]));
const ghostJob = Promise.all(ghostPages.map((gp, n) => gp.evaluate(async ([p, env, mids]) => {
  const c = document.getElementById('c'), sum = () => { const d = c.getContext('2d').getImageData(0, 0, 1080, 1920).data; let h = 0; for (let i = 0; i < d.length; i += 28) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0; return h; }, bad = [];
  window.setup(p, env, 60); await window.renderAt(1); // the first text drawn with a font can still use the fallback
  for (const [i, t] of mids) { const h = []; for (const other of [false, true]) { window.setup(other ? { ...p, shots: p.shots.map((s, k) => (k === i ? s : { ...s, place: 'product' })) } : p, env, 60); await window.renderAt(t); h.push(sum()); } if (h[0] !== h[1]) bad.push(t.toFixed(2)); }
  return bad;
}, [p, env, mids.filter((_, i) => i % ghostPages.length === n)])));

// overlays alone on a clear canvas: bounding boxes, every 0.1 s, at half size
const boxes = await pg.evaluate(async ([p, dur]) => {
  const H = await import('/js/draw/hud2.js'), R = await import('/js/draw/renderer.js'), { timeline } = await import('/js/analysis.js'), { setFont } = await import('/js/draw/props.js');
  setFont(p.series.font); const tl = timeline(p), c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d', { willReadFrequently: true });
  const box = (fn, y0 = 0) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 540, 960); x.setTransform(0.5, 0, 0, 0.5, 0, 0); fn(); const d = x.getImageData(0, 0, 540, 960).data; let a = 1e9, t = 1e9, r = -1, bt = -1;
    for (let j = y0 >> 1; j < 960; j++) for (let i = 0; i < 540; i++) if (d[(j * 540 + i) * 4 + 3] > 150) { if (i < a) a = i; if (i > r) r = i; if (j < t) t = j; bt = j; } return r < 0 ? null : [a * 2, t * 2, r * 2 + 2, bt * 2 + 2]; };
  const only = (k) => ({ ...p, hud: { ...p.hud, tag: null, objective: null, meter: null, options: null, cards: null, followCta: null, ...k } });
  const out = [];
  for (let t = 0; t < dur; t += 0.1) out.push({ t, all: box(() => H.drawHudV2(x, p, t)), quiz: box(() => H.drawHudV2(x, only({ options: p.hud.options }), t)), top: box(() => H.drawHudV2(x, only({ tag: p.hud.tag, objective: p.hud.objective, meter: p.hud.meter }), t)), head: box(() => H.drawHudV2(x, only({ cards: p.hud.cards }), t)),
    cta: box(() => H.drawHudV2(x, only({ followCta: p.hud.followCta }), t)), cap: box(() => H.drawCaptionsV2(x, p, tl, t, (s) => R.captionColor(p, s))) });
  return out;
}, [p, tl.duration]);
const settled = (t) => ['quiz', 'objective', 'follow', 'tag'].every((ui) => { const w = M.mountWindow(p, ui); return !w || ((w[0] <= 0 || t < w[0] || t > w[0] + 0.5) && (t < w[1] - M.EXIT - M.TRANSITION || t > w[1] + M.EXIT)); });
const S = M.SAFE, inSafe = (q) => !q || (q[0] >= S.x0 - 6 && q[1] >= S.y0 - 6 && q[2] <= S.x1 + 6 && q[3] <= S.y1), hit = (a, c) => a && c && a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3];
const list = (L) => L.slice(0, 5).map((o) => `${o.t.toFixed(1)}s ${JSON.stringify(o.all)} ${JSON.stringify(o.cap)}`).join(' | ');
let f = boxes.filter((o) => settled(o.t) && !(inSafe(o.all) && inSafe(o.cap))); ok(`all overlays inside the safe zone x ${S.x0}-${S.x1}, y ${S.y0}-${S.y1}`, !f.length, list(f));
for (const [n, a, c] of [['captions never touch the quiz cards', 'cap', 'quiz'], ['headline never touches the top pills', 'head', 'top'], ['Follow button never touches headline', 'cta', 'head'], ['captions never touch the Follow button', 'cap', 'cta']]) { f = boxes.filter((o) => settled(o.t) && hit(o[a], o[c])); ok(n, !f.length, f.slice(0, 4).map((o) => `${o.t.toFixed(1)}s ${o[a]} / ${o[c]}`).join(' | ')); }
f = boxes.filter((o) => hit(o.cta, o.head) || hit(o.cta, o.top)); ok('  … nor while either of them pops in or out', !f.length, f.map((o) => o.t.toFixed(1)).join(', '));
f = boxes.filter((o) => hit(o.cap, o.quiz)); ok('  … also while the cards move in and out', !f.length, f.map((o) => o.t.toFixed(1)).join(', '));
f = boxes.filter((o) => o.t >= revealTo + M.EXIT && o.quiz); ok('no quiz pixels after REVEAL_CORRECT', !f.length);
if (part1) hud.options.forEach((o, i) => { const q = boxes.find((x) => x.t > o.at + 0.5)?.quiz, w = boxes.filter((x) => x.t < hud.options[0].at - 0.05 && x.quiz); ok(`card ${i + 1} comes in when its adviser speaks`, q && Math.abs((q[3] - q[1]) - (76 + i * 92)) < 14 && !w.length, `${o.at}s`); });
else { const q0 = boxes.find((o) => o.t > quizFrom + 0.6)?.quiz; ok('all three cards stand together from the start of QUIZ_EVAL', q0 && q0[3] - q0[1] > 230 && boxes.filter((o) => o.t > quizFrom + 0.6 && o.t < revealTo).every((o) => Math.abs(o.quiz[3] - o.quiz[1] - (q0[3] - q0[1])) < 20)); }
f = boxes.filter((o) => o.cap && o.cap[3] - o.cap[1] > 122); ok('no geometry under the captions (height = letters only)', !f.length, `tallest ${Math.max(...boxes.map((o) => (o.cap ? o.cap[3] - o.cap[1] : 0)))} px`);

const ghosts = (await ghostJob).flat();
ok(`no scene shows through another (${mids.length} frames)`, !ghosts.length, ghosts.join(', '));
ok('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
await Promise.all(browsers.map((b) => b.close())); srv.close(); console.log(bad ? `${bad} to fix` : 'all checks passed'); process.exit(bad ? 1 : 0);
