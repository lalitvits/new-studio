// Renders one frame of the animatic at time t. Pure function of (project, timeline, t) → deterministic,
// so the browser preview, the motion checks and the cloud render all see the same pictures.
import { drawCharacter, pose, lifeFor, proportions } from './character.js';
import { drawPlace } from './places.js';
import { drawProp, setFont, roundRect, FONT } from './props.js';
import { shotAt, wordAt } from '../analysis.js';
import { clamp, ease, noise1, lerp } from '../util.js';

export const W = 1080, H = 1920;
const CHAR_H = 720;
const DISSOLVE = 0.5;

function camFor(p, entry, lt) {
  const s = entry.shot;
  const dur = Math.max(0.5, entry.dur);
  const u = ease.inOut(clamp(lt / (dur + DISSOLVE), 0, 1));
  const main = s.angle === 'ots' ? s.chars[1] || s.chars[0] : s.chars[0];
  const mx = main ? charX(main, lt) : 0;
  const mc = main ? p.characters.find((c) => c.id === main.id) : null;
  const P = mc ? proportions(mc) : null;
  const hScale = mc ? (CHAR_H * (mc.height || 1) * (mc.age === 'child' ? 0.72 : 1)) / 100 : 7.2;
  const headY = P ? P.headY * hScale : -600;
  let c;
  switch (s.angle) {
    case 'wide': c = { z: 0.82, cx: mx * 0.4, cy: -600 }; break;
    case 'closeup': c = { z: 2.1, cx: mx, cy: headY + 60 }; break;
    case 'reaction': c = { z: 1.7, cx: mx, cy: headY + 150 }; break;
    case 'ots': c = { z: 1.45, cx: mx - 60, cy: headY + 260 }; break;
    case 'low': c = { z: 1.12, cx: mx, cy: -360, low: true }; break;
    case 'top': c = { z: 1.05, cx: mx, cy: -480, top: true }; break;
    case 'macro': c = { z: 1.0, cx: 0, cy: -500 }; break;
    default: c = { z: 1.28, cx: mx, cy: headY + 330 }; // medium
  }
  switch (s.move) {
    case 'push-in': c.z *= 1 + 0.15 * u; break;
    case 'pull-out': c.z *= 1.15 - 0.15 * u; break;
    case 'pan-left': c.cx += 170 * (0.5 - u); break;
    case 'pan-right': c.cx += 170 * (u - 0.5); break;
    case 'rise': c.cy += 140 * (0.5 - u); break;
    case 'follow': break;
    default: c.cx += Math.sin(lt * 0.7) * 22; c.cy += Math.cos(lt * 0.55) * 14; c.z *= 1 + 0.035 * u; // drift
  }
  return c;
}

function charX(sc, lt) {
  const base = (sc.x || 0) * 520;
  if (!sc.enterFrom) return base;
  const k = ease.out(clamp(lt / 1.1, 0, 1));
  return lerp(base + sc.enterFrom * 700, base, k);
}

function layerTransform(ctx, S, cam, d, shake) {
  const zD = Math.pow(cam.z, d);
  const floorY = H / 2 + cam.z * (0 - cam.cy);
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.translate(W / 2 + shake.x * d, floorY + shake.y * d);
  if (cam.low) ctx.transform(1, 0, 0, 1.06, 0, 0);
  if (cam.top) ctx.transform(1, 0, 0, 0.9, 0, 0);
  ctx.scale(zD, zD);
  ctx.translate(-cam.cx * d, 0);
}

function speakingAmount(p, tl, sc, t, opts) {
  const ch = p.characters.find((c) => c.id === sc.id);
  if (!ch) return 0;
  const wi = wordAt(tl, t);
  const w = tl.words[wi];
  if (!w || w.speaker.trim().toUpperCase() !== ch.name.trim().toUpperCase()) return 0;
  if (t > w.end + 0.05) return 0;
  if (opts.env) {
    const i = Math.floor((t - (p.voice.offset || 0)) * opts.envRate);
    return clamp((opts.env[i] || 0) * 1.6, 0, 1);
  }
  const syl = Math.max(1, Math.round(w.text.replace(/[^aeiouy]/gi, '').length * 0.8));
  const ph = ((t - w.t) / Math.max(0.08, w.end - w.t)) * syl;
  return 0.25 + 0.75 * Math.abs(Math.sin(ph * Math.PI));
}

function drawChars(ctx, p, tl, entry, lt, t, which, opts, info) {
  const s = entry.shot;
  const p0 = p.series;
  s.chars.forEach((sc, idx) => {
    const inFg = s.angle === 'ots' && idx === 0 && s.chars.length > 1;
    if ((which === 'fg') !== inFg) return;
    const ch = p.characters.find((c) => c.id === sc.id);
    if (!ch) return;
    const life = lifeFor(ch, t);
    const x = charX(sc, lt);
    const moving = sc.enterFrom && lt < 1.1;
    const gestT = clamp(lt / 0.36, 0, 1);
    const talk = speakingAmount(p, tl, sc, t, opts);
    let squash = 0, browPop = 0;
    if (sc.expr === 'shocked' || sc.expr === 'scared') {
      // take: freeze ~6 frames, then stretch up and settle
      const k = clamp((lt - 0.2) / 0.35, 0, 1);
      squash = lt < 0.2 ? 0.04 : -0.1 * Math.sin(k * Math.PI) * (1 - k * 0.3);
    } else if (lt < 0.3) squash = 0.05 * Math.sin((lt / 0.3) * Math.PI);
    if (talk > 0.5) browPop = 1.2;
    // listeners look toward the speaker
    let lookX = life.lookX;
    const spk = s.chars.find((o) => o !== sc && speakingAmount(p, tl, o, t, opts) > 0);
    if (spk) lookX = Math.sign(charX(spk, lt) - x) * 1.8;
    let facing = 1;
    if (moving) facing = Math.sign(-sc.enterFrom) || 1;
    else if (sc.view === 'three' || sc.view === 'side') {
      const other = s.chars.find((o) => o !== sc);
      facing = other ? Math.sign(charX(other, lt) - x) || 1 : x > 0 ? -1 : 1;
    }
    const heldText = s.prop.kind === sc.held ? s.prop.text : '';
    const po = pose({
      view: sc.view, facing, expr: sc.expr, arm: sc.arm, armT: sc.arm === 'down' ? 1 : ease.antic(gestT), held: sc.held || 'none',
      heldText, talk, blink: sc.expr === 'shocked' && lt < 1 ? 0 : life.blink, lookX, lookY: life.lookY,
      tilt: life.sway * 0.4 + talk * 0.15, lean: moving ? 0.25 * -Math.sign(sc.enterFrom) * -1 : 0,
      walk: moving ? 1 : 0, walkPhase: lt * 9, squash, browPop, t,
    });
    ctx.save();
    if (inFg) { ctx.translate((opts.cam?.cx || 0) * 1.45 - 330, 560); ctx.scale(1.6, 1.6); }
    const r = drawCharacter(ctx, ch, po, { x: inFg ? 0 : x, y: 0, height: CHAR_H, ink: p0.ink, outline: p0.outline });
    // where is the head on screen? (frame check: a person in frame)
    const m = ctx.getTransform();
    const hy = r.headY, hx = inFg ? 0 : x;
    const sx = (m.a * hx + m.c * hy + m.e) / (opts.S || 1), sy = (m.b * hx + m.d * hy + m.f) / (opts.S || 1);
    info.heads.push({ name: ch.name, x: sx, y: sy, r: r.headR * m.a / (opts.S || 1) });
    ctx.restore();
  });
}

function drawMacro(ctx, p, entry, lt, t, S) {
  const s = entry.shot;
  const holder = p.characters.find((c) => c.id === s.chars[0]?.id) || p.characters[0] || { skin: '#e8b88f', shirt: '#e07a5f' };
  const z = 1 + (s.move === 'push-in' ? 0.12 : s.move === 'pull-out' ? -0.08 : 0.04) * ease.inOut(clamp(lt / Math.max(1, entry.dur), 0, 1));
  const bob = Math.sin(t * 2.1) * 10, sway = Math.sin(t * 1.3) * 0.03;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.translate(W / 2 + noise1(t * 1.2, 4) * 8, H * 0.43 + bob);
  ctx.scale(z, z); ctx.rotate(sway);
  const ink = p.series.ink;
  // arm from the bottom: one jointed drawing (forearm + cuff over the wrist), fist closes over the prop
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = 200; ctx.beginPath(); ctx.moveTo(170, 1200); ctx.lineTo(70, 330); ctx.stroke();
  ctx.strokeStyle = holder.shirt; ctx.lineWidth = 186; ctx.stroke();
  ctx.fillStyle = holder.skin; ctx.lineWidth = 8; ctx.strokeStyle = ink;
  ctx.beginPath(); ctx.ellipse(40, 240, 120, 100, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // palm
  ctx.strokeStyle = ink; ctx.lineWidth = 200; ctx.beginPath(); ctx.moveTo(110, 520); ctx.lineTo(85, 380); ctx.stroke();
  ctx.strokeStyle = holder.shirt; ctx.lineWidth = 186; ctx.stroke(); // cuff over the wrist
  const kind = s.prop.kind !== 'none' ? s.prop.kind : 'phone';
  drawProp(ctx, kind, { size: kind === 'sign' ? 520 : 760, text: s.prop.text, t, ink, lw: 9 });
  // fingers over the prop, thumb inside
  ctx.fillStyle = holder.skin; ctx.strokeStyle = ink; ctx.lineWidth = 8;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-205, 60 + i * 62, 52, 30, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(210, 170, 40, 62, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // screen glow + tap ripple on the trigger word
  if (lt >= 0 && lt < 0.6 && kind === 'phone') {
    ctx.strokeStyle = 'rgba(78,168,222,' + (1 - lt / 0.6) + ')'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 60 + lt * 300, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawShot(ctx, p, tl, entry, t, opts, info) {
  const S = opts.S || 1;
  const s = entry.shot;
  const lt = t - entry.start;
  const cam = camFor(p, entry, lt);
  const amp = (p.series.shake ?? 0.2) * 22;
  const shake = { x: noise1(t * 1.6, 1) * amp, y: noise1(t * 1.3, 2) * amp };
  info.cam = cam;
  const po = { light: s.light, sign: s.sign, signX: s.signX, noSofa: false };
  ctx.save();
  if (s.angle === 'macro') {
    blurLayer(ctx, 10, (b, s2) => {
      layerTransform(b, s2, { z: 1.6, cx: Math.sin(t * 0.4) * 60, cy: -900 }, 0.6, shake);
      drawPlace(b, s.place, 'bg', t, po); drawPlace(b, s.place, 'mid', t, po);
    });
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.fillStyle = 'rgba(20,10,40,0.18)'; ctx.fillRect(0, 0, W, H);
    drawMacro(ctx, p, entry, lt, t, S);
    info.heads.push({ name: 'hand', x: W / 2, y: H * 0.6, r: 100, hand: true });
  } else {
    layerTransform(ctx, S, cam, 0.55, shake); drawPlace(ctx, s.place, 'bg', t, po);
    layerTransform(ctx, S, cam, 1, shake); drawPlace(ctx, s.place, 'mid', t, po);
    drawChars(ctx, p, tl, entry, lt, t, 'mid', { ...opts, S, cam }, info);
    // foreground: drawn small and scaled up = a cheap, soft depth-of-field blur
    blurLayer(ctx, 4, (b, s2) => {
      layerTransform(b, s2, cam, 1.45, shake); drawPlace(b, s.place, 'fg', t, po);
      drawChars(b, p, tl, entry, lt, t, 'fg', { ...opts, S: s2, cam }, info);
    });
  }
  ctx.restore();
  // vignette
  ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(15,5,30,0.38)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

const blurCanvases = new Map();
function makeCanvas(w, h) {
  return typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
}
// Draw into a canvas `factor` times smaller, then scale it up over ctx (canvas filter blur is very slow on CPU).
function blurLayer(ctx, factor, draw) {
  const w = Math.max(1, Math.ceil(ctx.canvas.width / factor)), hh = Math.max(1, Math.ceil(ctx.canvas.height / factor));
  const key = `${w}x${hh}`;
  let c = blurCanvases.get(key);
  if (!c) { c = makeCanvas(w, hh); blurCanvases.set(key, c); }
  const b = c.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, hh);
  draw(b, (ctx.canvas.width / W) / factor);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

let scratch = null;
function scratchCanvas(w, h) {
  if (!scratch) scratch = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  return scratch;
}

export function renderFrame(ctx, p, tl, t, opts = {}) {
  setFont(p.series.font);
  const S = ctx.canvas.width / W;
  opts = { ...opts, S };
  const info = { heads: [], shot: -1 };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#20182b'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (!tl.shots.length) {
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.fillStyle = '#fff'; ctx.font = `800 60px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Add shots in the Shots tab', W / 2, H / 2);
    return info;
  }
  const k = shotAt(tl, t);
  const cur = tl.shots[k];
  info.shot = cur.i;
  // dissolve: centered on the cut, so the new picture is half-in exactly on its word
  const next = tl.shots[k + 1];
  const prev = tl.shots[k - 1];
  if (prev && t - cur.start < DISSOLVE / 2) {
    drawShot(ctx, p, tl, prev, t, opts, { heads: [] });
    const sc = scratchCanvas(ctx.canvas.width, ctx.canvas.height);
    const sctx = sc.getContext('2d');
    const inf2 = { heads: [] };
    drawShot(sctx, p, tl, cur, t, opts, inf2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = clamp(0.5 + (t - cur.start) / DISSOLVE, 0, 1);
    ctx.drawImage(sc, 0, 0); ctx.restore();
    info.heads = inf2.heads;
  } else if (next && next.start - t < DISSOLVE / 2) {
    drawShot(ctx, p, tl, cur, t, opts, info);
    const sc = scratchCanvas(ctx.canvas.width, ctx.canvas.height);
    const sctx = sc.getContext('2d');
    drawShot(sctx, p, tl, next, t, opts, { heads: [] });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = clamp(0.5 - (next.start - t) / DISSOLVE, 0, 1);
    ctx.drawImage(sc, 0, 0); ctx.restore();
  } else {
    drawShot(ctx, p, tl, cur, t, opts, info);
  }
  ctx.setTransform(S, 0, 0, S, 0, 0);
  if (opts.captions !== false) drawCaptions(ctx, p, tl, t);
  if (p.script.hookText && t < 3.2) drawHook(ctx, p, t);
  if (opts.safe) drawSafe(ctx);
  info.personVisible = info.heads.some((hd) => hd.x > -hd.r * 0.5 && hd.x < W + hd.r * 0.5 && hd.y > -hd.r * 0.5 && hd.y < H + hd.r * 0.5);
  return info;
}

function drawHook(ctx, p, t) {
  const a = t < 3 ? 1 : 1 - (t - 3) / 0.2;
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
  ctx.font = `900 70px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = wrap(ctx, p.script.hookText, 860);
  lines.forEach((ln, i) => {
    const y = 330 + i * 84;
    ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(ln, W / 2, y);
    ctx.fillStyle = '#fff'; ctx.fillText(ln, W / 2, y);
  });
  ctx.restore();
}

function wrap(ctx, text, maxW) {
  const out = []; let cur = '';
  for (const w of String(text).split(/\s+/)) {
    const tryL = cur ? cur + ' ' + w : w;
    if (ctx.measureText(tryL).width > maxW && cur) { out.push(cur); cur = w; } else cur = tryL;
  }
  if (cur) out.push(cur);
  return out;
}

export function captionColor(p, speaker) {
  const key = speaker.trim().toUpperCase();
  const cc = p.series.captionColors || {};
  if (cc[key]) return cc[key];
  const ch = p.characters.find((c) => c.name.trim().toUpperCase() === key);
  return ch ? ch.captionColor : '#ffffff';
}

function drawCaptions(ctx, p, tl, t) {
  // a caption never leads the voice: it appears on its first word
  let chunk = null;
  for (const c of tl.captions) if (c.start <= t && t < c.end) chunk = c;
  if (!chunk) return;
  const size = 84;
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const base = captionColor(p, chunk.speaker);
  const hi = base.toLowerCase() === '#ffffff' ? '#ffd23f' : '#ffffff';
  const words = chunk.words.map((w) => w.text.replace(/["“”]/g, ''));
  const gap = 26;
  const widths = words.map((w) => ctx.measureText(w).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const appear = ease.out(clamp((t - chunk.start) / 0.12, 0, 1));
  const sc = Math.min(1, 900 / total) * (0.92 + 0.08 * appear);
  ctx.save();
  ctx.translate(W / 2, H * 0.62);
  ctx.scale(sc, sc);
  let x = -total / 2;
  chunk.words.forEach((w, i) => {
    const active = t >= w.t && (i === chunk.words.length - 1 || t < chunk.words[i + 1].t);
    const spoken = t >= w.t;
    ctx.save();
    ctx.translate(x + widths[i] / 2, 0);
    const pop = active ? 1 + Math.min(0.1, (gap * 0.9) / widths[i]) * Math.sin(clamp((t - w.t) / 0.15, 0, 1) * Math.PI / 2) : 1; // never grows into its neighbours
    ctx.scale(pop, pop);
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.95)';
    ctx.strokeText(words[i], -widths[i] / 2, 0);
    ctx.fillStyle = active ? hi : base;
    ctx.globalAlpha = spoken ? 1 : 0.8;
    ctx.fillText(words[i], -widths[i] / 2, 0);
    if (active) { // underline sweep across the word while it is spoken
      const k = clamp((t - w.t) / Math.max(0.1, w.end - w.t), 0, 1);
      ctx.globalAlpha = 1;
      roundRect(ctx, -widths[i] / 2, size * 0.5, Math.max(12, widths[i] * k), 12, 6);
      ctx.fillStyle = hi; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.stroke();
    }
    ctx.restore();
    x += widths[i] + gap;
  });
  ctx.restore();
}

export function drawSafe(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,0,80,0.16)';
  ctx.fillRect(0, H * 0.8, W, H * 0.2); // platform UI bottom
  ctx.fillRect(W * 0.86, H * 0.35, W * 0.14, H * 0.45); // right-edge buttons
  ctx.strokeStyle = 'rgba(0,255,170,0.9)'; ctx.setLineDash([18, 12]); ctx.lineWidth = 4;
  ctx.strokeRect(W * 0.15, H * 0.15, W * 0.7, H * 0.7);
  ctx.strokeStyle = 'rgba(255,210,63,0.9)';
  ctx.beginPath(); ctx.moveTo(0, H * 0.62); ctx.lineTo(W, H * 0.62); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '700 30px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('safe 70%', W * 0.16, H * 0.15 + 36);
  ctx.fillText('captions 62%', 20, H * 0.62 - 14);
  ctx.fillText('platform UI', 20, H * 0.8 + 40);
  ctx.restore();
}

// Camera moving at time t? (analytic, for the motion bar)
export function cameraMoving(p, tl, t) {
  if (!tl.shots.length) return false;
  const e = tl.shots[shotAt(tl, t)];
  return !!e.shot.move || (p.series.shake ?? 0.2) > 0;
}

// Draw a character for the turnaround sheet / design view.
export function drawTurnaround(ctx, c, ink, outline, t = 0, expr = 'neutral') {
  const views = ['front', 'three', 'side', 'back'];
  const w = ctx.canvas.width, hgt = ctx.canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fbf4e8'; ctx.fillRect(0, 0, w, hgt);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 1;
  for (let y = 0; y < hgt; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  const ch = hgt * 0.78;
  views.forEach((v, i) => {
    const x = (w / 4) * (i + 0.5);
    const life = lifeFor(c, t);
    drawCharacter(ctx, c, pose({ view: v, facing: 1, expr, t, blink: life.blink, lookX: 0, lookY: 0 }), { x, y: hgt * 0.92, height: ch, ink, outline: Math.max(2, outline * (ch / 720)) });
    ctx.fillStyle = '#555'; ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(v === 'three' ? '3/4' : v, x, hgt * 0.985);
  });
  // height guide lines (same proportions in every view)
  const P = proportions(c);
  const u = (ch * (c.height || 1) * (c.age === 'child' ? 0.72 : 1)) / 100;
  ctx.strokeStyle = 'rgba(230,57,70,0.35)'; ctx.setLineDash([6, 6]);
  for (const yy of [0, P.hipY, P.shoulderY, P.headY]) { ctx.beginPath(); ctx.moveTo(0, hgt * 0.92 + yy * u); ctx.lineTo(w, hgt * 0.92 + yy * u); ctx.stroke(); }
  ctx.setLineDash([]);
}
