#!/usr/bin/env node
// Cloud render (RULES 13): frames from the same renderer as the app → H.264 MP4, mastered audio, QA report.
//
//   node render/render.mjs --project projects/bunty.json [--audio projects/bunty.mp3] --out out/bunty.mp4
//   node render/render.mjs --project p.json --parts 4 --part 2 --out out/part2.mp4     (render one part only)
//   node render/render.mjs --project p.json --plan 20 --out out/plan.json              (frames where to cut, so every part is the same work)
//   node render/render.mjs --project p.json --cuts 0,90,120 --part 1 --out out/part1.mp4 (render one part of that plan)
//   node render/render.mjs --project p.json --join out/part0.mp4,out/part1.mp4 --audio v.mp3 --out out/final.mp4
//
// Needs: Node 18+, ffmpeg/ffprobe on PATH, Playwright with Chromium.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { envelopeFromAudio } from './envelope.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30;

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => {
  if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));
if (!args.project) { console.error('missing --project'); process.exit(1); }
const out = path.resolve(args.out || 'out/short.mp4');
fs.mkdirSync(path.dirname(out), { recursive: true });
const project = JSON.parse(fs.readFileSync(args.project, 'utf8'));
const projDir = path.dirname(path.resolve(args.project));
const audioPath = args.audio ? path.resolve(args.audio) : guessAudio();

function guessAudio() {
  for (const ext of ['.mp3', '.wav', '.m4a']) {
    const p = path.resolve(args.project).replace(/\.json$/, ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function run(cmd, a, opts = {}) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, a, { stdio: ['pipe', 'pipe', 'pipe'], ...opts });
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (c) => (c === 0 ? res(err) : rej(new Error(`${cmd} exited ${c}\n${err.slice(-2000)}`))));
  });
}

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.md': 'text/plain' };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function renderFrames(fromT, toT, file) {
  const { chromium } = require('playwright');
  const srv = await serve();
  const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), ...(project.series?.world3d ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}) });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/render/frame.html`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  let env = project.voice?.env || null;
  if (!env && audioPath) env = envelopeFromAudio(audioPath);
  const info = await page.evaluate(([p, e, r]) => window.setup(p, e, r), [project, env, project.voice?.envRate || 60]);
  const end = Math.min(toT ?? info.duration, info.duration);
  const n0 = Math.round(fromT * FPS), n1 = Math.round(end * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg encode failed')))));
  const firstThree = [];
  await page.evaluate((tt) => window.renderAt(tt), n0 / FPS); // warm-up: the first text drawn with a font can still use the fallback
  for (let f = n0; f < n1; f++) {
    const t = f / FPS;
    const r = await page.evaluate((tt) => window.renderAt(tt), t);
    if (t < 3 && f % 8 === 0) firstThree.push({ t, person: r.personVisible });
    const b64 = await page.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - n0) % 60 === 0) console.log(`frame ${f}/${n1}`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  srv.close();
  if (errors.length) console.warn('page errors:', errors);
  return { duration: info.duration, frames: n1 - n0, firstThree };
}

async function timelineInfo(costs = false) {
  const { chromium } = require('playwright');
  const srv = await serve();
  const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), ...(project.series?.world3d ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}) });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/render/frame.html`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  await page.evaluate((p) => window.setup(p, null), project);
  const tl = await page.evaluate(() => window.timelineInfo());
  if (costs) page.on('console', (m) => m.type() === 'warning' && m.text().startsWith('plan:') && console.warn(m.text()));
  if (costs) tl.costs = await page.evaluate((fps) => window.frameCosts(fps), FPS);
  await browser.close(); srv.close();
  return tl;
}

// Sound plan → ffmpeg filter graph. Sounds with a local `file` (relative to the project) are placed on their beat.
function soundPlan(tl) {
  const shots = tl.shots;
  return (project.sounds || []).map((s) => {
    const e = shots.find((x) => x.i === +s.shot) || shots[0] || { start: 0 };
    const at = Math.max(0, e.start + (+s.offset || 0));
    const until = s.until !== '' && s.until !== undefined && s.until !== null ? +s.until : null;
    const file = s.file ? path.resolve(projDir, s.file) : null;
    return { ...s, at, until, file: file && fs.existsSync(file) ? file : null };
  });
}

async function master(videoFile, tl, finalFile) {
  const dur = tl.duration;
  const plan = soundPlan(tl);
  const inputs = ['-i', videoFile];
  const filters = [];
  const fx = [];
  let idx = 1;
  let voiceLabel = null;
  if (audioPath) { inputs.push('-i', audioPath); voiceLabel = `[${idx}:a]`; idx++; }
  const silences = plan.filter((s) => s.kind === 'silence').map((s) => [s.at, s.at + 0.5]);
  const mute = silences.map(([a, b]) => `volume=enable='between(t,${a.toFixed(2)},${b.toFixed(2)})':volume=0`).join(',');
  for (const s of plan) {
    if (!s.file || s.kind === 'silence') continue;
    const loop = s.kind === 'ambience' || s.kind === 'music';
    inputs.push(...(loop ? ['-stream_loop', '-1'] : []), '-i', s.file);
    const gain = { ambience: -22, music: -20, cue: -8, gag: -7 }[s.kind] ?? -10;
    const end = s.until ?? (loop ? dur : null);
    const trim = end ? `atrim=0:${Math.max(0.1, end - s.at).toFixed(2)},afade=t=out:st=${Math.max(0, end - s.at - 0.3).toFixed(2)}:d=0.3,` : '';
    const ms = Math.round(s.at * 1000);
    const skip = +s.start > 0 ? `atrim=start=${(+s.start).toFixed(3)},asetpts=PTS-STARTPTS,` : ''; // start partway into the file
    filters.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,${skip}${trim}volume=${(s.gain ?? gain)}dB,adelay=${ms}|${ms}${loop && mute ? ',' + mute : ''}[s${idx}]`);
    fx.push(`[s${idx}]`);
    idx++;
  }
  let graph = '';
  let outLabel;
  if (voiceLabel) {
    filters.push(`${voiceLabel}aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round((project.voice?.offset || 0) * 1000)}|${Math.round((project.voice?.offset || 0) * 1000)},apad=whole_dur=${dur.toFixed(3)}${fx.length ? ',asplit=2[v1][v2]' : '[v1]'}`);
    if (fx.length) {
      filters.push(`${fx.join('')}amix=inputs=${fx.length}:normalize=0[fxmix]`);
      filters.push(`[fxmix][v2]sidechaincompress=threshold=0.08:ratio=${project.voice?.duckRatio ?? 3}:attack=20:release=300[ducked]`); // duck under the voice (gentle: effects stay audible)
      filters.push(`[v1][ducked]amix=inputs=2:normalize=0[mix]`);
    } else filters.push(`[v1]anull[mix]`);
    outLabel = '[mix]';
  } else if (fx.length) {
    filters.push(`${fx.join('')}amix=inputs=${fx.length}:normalize=0[mix]`); outLabel = '[mix]';
  }
  if (outLabel) {
    const pre = `${outLabel}apad=whole_dur=${dur.toFixed(3)},atrim=0:${dur.toFixed(3)}`;
    // pass 1: measure loudness of the mix
    const probeGraph = [...filters, `${pre},loudnorm=I=-14:TP=-2:LRA=11:print_format=json[aout]`].join(';');
    const log = await run('ffmpeg', ['-hide_banner', '-nostats', ...inputs, '-filter_complex', probeGraph, '-map', '[aout]', '-f', 'null', '-']);
    const m = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
    // pass 2: linear gain to -14 LUFS, then a limiter so the true peak stays under -1.5 dB
    const ln = `loudnorm=I=-14:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
    filters.push(`${pre},${ln},aresample=192000,alimiter=limit=0.72:attack=1:release=60:level=false,aresample=48000[aout]`);
    graph = filters.join(';');
    await run('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', graph, '-map', '0:v', '-map', '[aout]',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', dur.toFixed(3), '-movflags', '+faststart', finalFile]);
  } else {
    // no sound at all: silent AAC track so every platform accepts it
    await run('ffmpeg', ['-y', '-v', 'error', '-i', videoFile, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-map', '0:v', '-map', '1:a',
      '-c:v', 'copy', '-c:a', 'aac', '-t', dur.toFixed(3), '-movflags', '+faststart', finalFile]);
  }
  return plan;
}

async function qa(file, tl, plan, extra = {}) {
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]).toString());
  const v = probe.streams.find((s) => s.codec_type === 'video');
  const a = probe.streams.find((s) => s.codec_type === 'audio');
  const dur = +probe.format.duration;
  const loud = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-']).catch((e) => e.message);
  const I = +(loud.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
  const TP = +(loud.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
  const sil = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=n=-40dB:d=0.8', '-f', 'null', '-']).catch((e) => e.message);
  const gaps = [...sil.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  const blk = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vf', 'blackdetect=d=0.1:pix_th=0.1', '-an', '-f', 'null', '-']).catch((e) => e.message);
  const black = [...blk.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  const frz = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vf', 'freezedetect=n=0.001:d=0.5', '-an', '-f', 'null', '-']).catch((e) => e.message);
  const frozen = [...frz.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]);
  const words = (project.script?.lines || []).reduce((n, l) => n + String(l.text || '').split(/\s+/).filter(Boolean).length, 0);
  const limit = project.script?.limit || 35;
  const checks = [
    ['Duration within limit', dur <= limit + 0.05 && dur >= 10, `${dur.toFixed(2)} s (limit ${limit})`],
    ['1080×1920', v.width === 1080 && v.height === 1920, `${v.width}×${v.height}`],
    ['30 fps', Math.abs(eval(v.r_frame_rate) - 30) < 0.01, v.r_frame_rate],
    ['H.264 yuv420p', v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', `${v.codec_name} ${v.pix_fmt}`],
    ['AAC 48 kHz', a && a.codec_name === 'aac' && +a.sample_rate === 48000, a ? `${a.codec_name} ${a.sample_rate}` : 'no audio'],
    ['Loudness ≈ −14 LUFS', !audioPath || Math.abs(I + 14) <= 1, `${I} LUFS`],
    ['True peak ≤ −1.5 dB', !audioPath || TP <= -1.45, `${TP} dBTP (ebur128 sample+true peak)`],
    ['No silence gap > 0.8 s (outside planned beats)', !audioPath || gaps.length === 0, gaps.map((g) => `${g[0].toFixed(2)}-${g[1].toFixed(2)}`).join(', ') || 'none'],
    ['No black frames', black.length === 0, black.map((g) => g.join('-')).join(', ') || 'none'],
    ['No frozen frames > 0.5 s', frozen.length === 0, frozen.join(', ') || 'none'],
    ['Audio/video length match', !a || Math.abs(+a.duration - +v.duration) < 0.1, a ? `${(+a.duration).toFixed(2)} vs ${(+v.duration).toFixed(2)}` : '-'],
    ['Words per second', words / tl.duration > 1.5, `${(words / tl.duration).toFixed(2)} w/s over the whole video`],
    ['Person in frames of 0-3 s', !extra.firstThree || extra.firstThree.every((x) => x.person), extra.firstThree ? `${extra.firstThree.filter((x) => x.person).length}/${extra.firstThree.length} checked frames` : 'not measured in join step'],
  ];
  const missing = plan.filter((s) => s.kind !== 'silence' && !s.file).map((s) => s.name);
  const md = [`# QA · ${project.script?.title || project.name}`, '', '| Check | Result | Value |', '|---|---|---|',
    ...checks.map(([n, ok, val]) => `| ${n} | ${ok ? 'ok' : '**FIX**'} | ${val} |`), '',
    missing.length ? `Sounds without a local file (not in the mix): ${missing.join(', ')}. Add \`"file": "sfx/name.wav"\` to each sound in the project JSON.` : 'All listed sounds were mixed.',
    audioPath ? `Voice: ${path.basename(audioPath)}` : 'No voice file given: video has a silent track.'].join('\n');
  return { md, checks };
}

// Cut the frames into n runs of about equal work: the smallest "heaviest part" that still fits in n parts.
function equalWork(costs, n) {
  const fit = (max) => { const cuts = [0]; let sum = 0; costs.forEach((c, f) => { if (sum + c > max && f > cuts.at(-1)) { cuts.push(f); sum = 0; } sum += c; }); return [...cuts, costs.length]; };
  let lo = Math.max(...costs), hi = costs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (fit(mid).length - 1 <= n) hi = mid; else lo = mid; }
  return fit(hi);
}

(async () => {
  if (args.plan) {
    const { costs } = await timelineInfo(true), n = Math.max(1, Math.min(20, parseInt(args.plan, 10) || 20)), cuts = equalWork(costs, n);
    const work = cuts.slice(1).map((b, k) => +costs.slice(cuts[k], b).reduce((x, y) => x + y, 0).toFixed(1));
    fs.writeFileSync(out, JSON.stringify({ cuts, work }));
    console.log(`${costs.length} frames, ${work.length} parts\ncuts ${cuts}\nwork ${work}`);
    return;
  }
  if (args.join) {
    const parts = String(args.join).split(',').map((p) => path.resolve(p));
    const list = path.join(path.dirname(out), 'parts.txt');
    fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
    const joined = out.replace(/\.mp4$/, '.video.mp4');
    await run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined]);
    const tl = await timelineInfo();
    const plan = await master(joined, tl, out);
    const firstThree = parts.flatMap((p) => { try { return JSON.parse(fs.readFileSync(p.replace(/\.mp4$/, '.json'), 'utf8')).firstThree || []; } catch { return []; } });
    const r = await qa(out, tl, plan, firstThree.length ? { firstThree } : {});
    fs.writeFileSync(out.replace(/\.mp4$/, '.qa.md'), r.md);
    console.log(r.md);
    return;
  }
  const tl = await timelineInfo();
  const parts = +(args.parts || 1);
  if (args.part !== undefined) {
    const k = +args.part;
    // split on whole frames so parts join seamlessly
    const total = Math.round(tl.duration * FPS), cuts = args.cuts && String(args.cuts).split(',').map(Number);
    if (cuts && (cuts.at(-1) !== total || !(cuts[k + 1] > cuts[k]))) throw new Error(`--cuts does not fit this project (${total} frames)`);
    const a = (cuts ? cuts[k] : Math.round((total * k) / parts)) / FPS, b = (cuts ? cuts[k + 1] : Math.round((total * (k + 1)) / parts)) / FPS;
    const r = await renderFrames(a, b, out);
    fs.writeFileSync(out.replace(/\.mp4$/, '.json'), JSON.stringify(r));
    console.log(`part ${k}: ${a.toFixed(2)}-${b.toFixed(2)} s, ${r.frames} frames`);
    return;
  }
  const video = out.replace(/\.mp4$/, '.video.mp4');
  const r = await renderFrames(0, null, video);
  const plan = await master(video, tl, out);
  const q = await qa(out, tl, plan, r);
  fs.writeFileSync(out.replace(/\.mp4$/, '.qa.md'), q.md);
  console.log(q.md);
})().catch((e) => { console.error(e); process.exit(1); });
