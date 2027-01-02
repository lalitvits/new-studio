// Renders one frame of the animatic at time t. Pure function of (project, timeline, t) → deterministic,
// so the browser preview, the motion checks and the cloud render all see the same pictures.
import { drawCharacter, pose, lifeFor, proportions } from './character.js';
import { drawRealCharacter } from './real.js';
import { dkcarve } from './himalaya.js';
import { REAL_MACROS as REAL_ONLY } from './realmacro.js';
import { DK_MACROS } from './dkmacro.js';
const REAL_MACROS = { ...REAL_ONLY, ...DK_MACROS, dkcarve };
import { drawPlace, drawDog, waterY, hasFar } from './places.js';
import { drawProp, setPropLight, setFont, roundRect, pill, FONT } from './props.js';
import { isV2, transitionAt, cameraWrap, idleRig, mouthState, mouthClock, meterValue } from './motion.js';
import { drawHudV2, drawCaptionsV2, endBackdrop, endButton } from './hud2.js';
import { CinematicPost, Reflection, puff, surfaceGrain, WaterDrop, WaterDropletCluster, WaterRain, ambientWash, cinemaFor, coverEmissive, filmGrain, litSubject, resetEmissive, setWaterTheme } from '../fx/index.js';
import { shotAt, wordAt } from '../analysis.js';
import { clamp, ease, noise1, lerp, hash } from '../util.js';

export const W = 1080, H = 1920;
const CHAR_H = 720;
const DISSOLVE = 0.5;
const WHIP = 0.42; // seconds of a whip-pan transition, centred on the cut

function camFor(p, entry, lt) {
  const c = shotCam(p, entry, lt);
  if (isV2(p)) c.z *= cameraWrap(p, entry, entry.start + lt).zoom;
  return c;
}
function shotCam(p, entry, lt) {
  const s = entry.shot;
  const dur = Math.max(0.5, entry.dur);
  const sm = (x) => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep: no visible start/stop of the move
  const u = sm(clamp((lt + DISSOLVE / 2) / (dur + DISSOLVE), 0, 1));
  const main = (s.focus && s.chars.find((c) => c.id === s.focus)) || (s.angle === 'ots' ? s.chars[1] || s.chars[0] : s.chars[0]);
  const mx = main ? charX(main, lt, s) : 0;
  const mc = main ? p.characters.find((c) => c.id === main.id) : null;
  const P = mc ? proportions(mc) : null;
  const hScale = mc ? (CHAR_H * (mc.height || 1) * (mc.age === 'child' ? 0.72 : 1)) / 100 : 7.2;
  const headY = (P ? P.headY * hScale : -600) + (main ? charY(main, lt) : 0);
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
  if (s.zoom) c.z *= s.zoom;
  if (s.camX !== undefined) c.cx = s.camX;
  if (s.camY !== undefined) c.cy = s.camY;
  switch (s.move) {
    case 'push-in': c.z *= 1 + 0.15 * u; break;
    case 'pull-out': c.z *= 1.15 - 0.15 * u; break;
    case 'pan-left': c.cx += 170 * (0.5 - u); break;
    case 'pan-right': c.cx += 170 * (u - 0.5); break;
    case 'rise': c.cy += 140 * (0.5 - u); break;
    case 'follow': break;
    case 'dolly-in': c.z *= 1 + 0.26 * u; c.cy += 40 * u; break;                       // strong push toward the subject
    case 'orbit': c.cx += 320 * (u - 0.5); c.z *= 1.06 + 0.04 * Math.sin(u * Math.PI); break; // sideways arc: layers slide past each other
    case 'crane': c.cy += 160 - 300 * u; c.z *= 1.12 - 0.14 * u; break;                  // rises and pulls back
    default: c.cx += Math.sin(lt * 0.7) * 22; c.cy += Math.cos(lt * 0.55) * 14; c.z *= 1 + 0.035 * u; // drift
  }
  // camera path: the camera travels inside the shot to what is being said (face → ceiling → button), no cut.
  // s.path = [{at, x, y, z, dur}]: world point (x, y) at the frame centre with zoom z; each key is reached over `dur`
  // seconds starting at `at` (seconds into the shot), smootherstep; a small drift keeps it alive between keys.
  if (Array.isArray(s.path) && s.path.length) {
    const keys = s.path;
    let v = { x: keys[0].x ?? c.cx, y: keys[0].y ?? c.cy, z: keys[0].z ?? c.z };
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i], kk = clamp((lt - (k.at || 0)) / Math.max(0.05, k.dur ?? 0.9), 0, 1);
      if (kk <= 0) break;
      const e = sm(kk);
      v = { x: lerp(v.x, k.x ?? v.x, e), y: lerp(v.y, k.y ?? v.y, e), z: lerp(v.z, k.z ?? v.z, e) };
    }
    c.cx = v.x + Math.sin(lt * 0.6) * 14; c.cy = v.y + Math.cos(lt * 0.5) * 10; c.z = v.z * (1 + 0.012 * Math.sin(lt * 0.4));
  }
  // zoom punch on a shock beat (fx.punch: one time or a list, seconds into the shot)
  const punches = [].concat(s.fx?.punch ?? []);
  for (const pt of punches) { const d = lt - pt; if (d >= 0 && d < 0.7) c.z *= 1 + 0.13 * (d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) * 7)); }
  // dutch tilt for panic (degrees), eased in
  c.rot = ((s.tilt || 0) * Math.PI / 180) * ease.out(clamp(lt / 0.8, 0, 1));
  // roll: the camera turns while it moves (degrees, from → to over [at, at + dur] seconds of the shot)
  if (s.roll) { const k = ease.inOut(clamp((lt - (s.roll.at || 0)) / Math.max(0.1, s.roll.dur ?? dur), 0, 1)); c.rot += ((s.roll.from ?? 0) + ((s.roll.to ?? 0) - (s.roll.from ?? 0)) * k) * Math.PI / 180; }
  // dolly zoom (vertigo): the subject's layer keeps its size while the layers behind swell and the foreground falls away
  if (s.vertigo) { const v = typeof s.vertigo === 'number' ? { k: s.vertigo } : s.vertigo; c.vz = v.k * sm(clamp((lt - (v.at || 0)) / Math.max(0.1, v.dur ?? dur - (v.at || 0)), 0, 1)); }
  return c;
}

function carOffset(s, lt) {
  if (!s || !s.carMove) return 0;
  const m = s.carMove;
  return lerp(m.from, 0, ease.out(clamp(lt / (m.dur || 2), 0, 1)));
}

function charX(sc, lt, s) {
  let base = (sc.x || 0) * 520 + (sc.y ? carOffset(s, lt) : 0);
  if (sc.runTo && lt > (sc.runAt || 0)) base += sc.runTo * 1300 * ease.inOut(clamp((lt - (sc.runAt || 0)) / 1.3, 0, 1)); // runs off
  if (!sc.enterFrom) return base;
  const k = ease.out(clamp(lt / 1.1, 0, 1));
  return lerp(base + sc.enterFrom * 700, base, k);
}

// vertical offset: seated inside the car (sc.y) and ducking down from sc.duckAt seconds
function charY(sc, lt) {
  let y = sc.y || 0;
  if (sc.duckAt !== undefined && sc.duckAt !== null && sc.duckAt !== '') y += 190 * ease.antic(clamp((lt - sc.duckAt) / 0.45, 0, 1));
  if (sc.hop) { const k = clamp((lt - (sc.hop.at || 0)) / (sc.hop.dur || 0.6), 0, 1); y += (sc.hop.drop || 0) * ease.inOut(k) - (sc.hop.h ?? 200) * Math.sin(Math.PI * k); } // a leap: arc up, land drop lower
  if (sc.riseAt !== undefined && sc.riseAt !== null && sc.riseAt !== '') y -= (sc.rise ?? 300) * ease.inOut(clamp((lt - sc.riseAt) / 0.9, 0, 1)); // climbs up and out
  return y;
}

function isMoving(sc, lt) {
  return (sc.enterFrom && lt < 1.1) || (sc.runTo && lt > (sc.runAt || 0) && lt < (sc.runAt || 0) + 1.3);
}

// HUD smoke meter value (0-100) at time t
export function meterAt(p, t) {
  if (p.hud?.meter?.targets) return meterValue(p.hud.meter, t);
  const keys = p.hud?.meter?.keys || [];
  if (!keys.length || t < keys[0][0]) return 0;
  for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
  return keys[keys.length - 1][1];
}

function layerTransform(ctx, S, cam, d, shake) {
  const zD = Math.pow(cam.z, d) * (cam.vz ? Math.pow(1 + cam.vz, 1 - d) : 1); // vertigo: layers behind (d < 1) grow, foreground (d > 1) shrinks
  const floorY = H / 2 + cam.z * (0 - cam.cy);
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const rot = (cam.rot || 0) + (shake.r || 0);
  if (rot) { ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.translate(-W / 2, -H / 2); }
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
  if (!w || w.speaker.trim().toUpperCase() !== (sc.speakAs || ch.name).trim().toUpperCase()) return 0;
  if (t > w.end + 0.05) return 0;
  if (opts.env) {
    const i = Math.floor((t - (p.voice.offset || 0)) * opts.envRate);
    return clamp((opts.env[i] || 0) * 1.6, 0, 1);
  }
  const syl = Math.max(1, Math.round(w.text.replace(/[^aeiouy]/gi, '').length * 0.8));
  const ph = ((t - w.t) / Math.max(0.08, w.end - w.t)) * syl;
  return 0.25 + 0.75 * Math.abs(Math.sin(ph * Math.PI));
}

const WET_FLOOR = { bathroom: { depth: 330, alpha: 0.34, blur: 3, wave: 5 }, lift: { depth: 200, alpha: 0.2, blur: 4 } }; // polished or wet floors show people upside down
const ink0 = (p0) => p0.ink || '#1f1a2e';
function drawChars(ctx, p, tl, entry, lt, t, which, opts, info) {
  const s = entry.shot;
  const p0 = p.series;
  s.chars.forEach((sc, idx) => {
    const inFg = s.angle === 'ots' && idx === 0 && s.chars.length > 1;
    if ((which === 'fg') !== inFg) return;
    if (!inFg && (which === 'front') !== !!sc.front) return;
    const ch = p.characters.find((c) => c.id === sc.id);
    if (!ch) return;
    const v2 = isV2(p), rig = v2 ? idleRig(ch, t) : null;
    const life = v2 ? { ...lifeFor(ch, t), blink: rig.blink } : lifeFor(ch, t);
    const x = charX(sc, lt, s) + (sc.electro ? Math.sin(t * 70) * 7 + Math.sin(t * 43) * 4 : 0) + (sc.choke ? Math.sin(t * 24) * 4 * Math.min(1, sc.choke) : 0); // electrocuted: fast shake
    const moving = isMoving(sc, lt);
    const gestT = sc.armNow ? 1 : clamp(lt / 0.36, 0, 1); // armNow: the pose is already there when the shot starts (frame 0)
    const talk = v2 ? mouthState(speakingAmount(p, tl, sc, mouthClock(t), opts)) : speakingAmount(p, tl, sc, t, opts);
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
    if (spk) lookX = Math.sign(charX(spk, lt, s) - x) * 1.8;
    let facing = 1;
    if (moving) facing = sc.runTo && lt > (sc.runAt || 0) ? Math.sign(sc.runTo) : Math.sign(-sc.enterFrom) || 1;
    else if (sc.facing) facing = sc.facing;
    else if (sc.view === 'three' || sc.view === 'side') {
      const other = s.chars.find((o) => o !== sc);
      facing = other ? Math.sign(charX(other, lt, s) - x) || 1 : x > 0 ? -1 : 1;
    }
    const heldText = s.prop.kind === sc.held ? s.prop.text : '';
    const po = pose({
      view: sc.view, facing, expr: sc.expr, arm: sc.arm, armT: sc.arm === 'down' ? 1 : sc.arm === 'pranam' && ch.joints === 2 && sc.armNow ? 1 : sc.arm === 'pranam' && ch.style ? ease.inOut(clamp((lt - 0.05) / 0.75, 0, 1)) : ease.antic(gestT), held: sc.held || 'none',
      heldText, talk, blink: (sc.expr === 'shocked' && lt < 1) || sc.noBlink ? 0 : life.blink, lookX: sc.lookUpAt !== undefined && lt >= sc.lookUpAt ? lookX * 0.3 : lookX,
      lookY: sc.lookUpAt !== undefined && lt >= sc.lookUpAt ? -1.8 : life.lookY,
      tilt: life.sway * 0.4 + talk * 0.15, lean: moving ? 0.3 : 0,
      walk: moving ? 1 : 0, walkPhase: lt * (sc.runTo ? 14 : 9), squash, browPop, t, rig, cool: !!sc.cool, ...(sc.reach && { reach: sc.reach }), ...(sc.reachL && { reachL: sc.reachL }), ...(sc.handMode && { handMode: sc.handMode }),
    });
    if (sc.armTo) po.armT = lerp(po.armT, sc.armTo.to ?? 0, ease.inOut(clamp((lt - (sc.armTo.at || 0)) / (sc.armTo.dur || 0.8), 0, 1))); // a timed change of the gesture (dk-07: the wheel lowered)
    po.fx = sc.fx; po.lt = lt; // timed acts of a seated figure (ganesh.js)
    ctx.save();
    if (sc.y && !inFg && !(sc.hop && lt > (sc.hop.at || 0))) { const cy = sc.clipY ?? -210; ctx.beginPath(); ctx.rect(x - 900, -4000, 1800, 4000 + cy); ctx.clip(); } // seated in the car: nothing below the sill
    if (inFg) { ctx.translate((opts.cam?.cx || 0) * 1.45 + (sc.fgX ?? -330), sc.fgY ?? 560); const k = sc.fgS ?? 1.6; ctx.scale(k, k); }
    const dOpts = { x: inFg ? 0 : x, y: inFg ? 0 : charY(sc, lt), height: CHAR_H * (sc.scale || 1), ink: p0.ink, outline: p0.outline, shadow: !sc.y };
    const body = (ctx) => p.series.look === 'real' ? drawRealCharacter(ctx, sc.choke ? { ...ch, skin: flush(ch.skin, 0.5 * Math.min(1, sc.choke)) } : ch, po, dOpts) : p.series.look === 'rich' && !inFg ? richChar(ctx, (c2) => drawCharacter(c2, ch, po, dOpts), x, dOpts.y) : drawCharacter(ctx, ch, po, dOpts);
    const cine = opts.cine, hh = dOpts.height, wet = cine && !inFg && !sc.y && WET_FLOOR[s.place];
    const r = cine ? litSubject(ctx, body, { box: [dOpts.x - hh * 1.1, dOpts.y - hh * 1.5, hh * 2.2, hh * 1.8], size: hh, mood: cine.mood, rim: cine.rim, shade: cine.shade, before: wet ? (src) => Reflection(ctx, { source: src, axisY: dOpts.y + 4, t, ...wet }) : undefined }) : body(ctx);
    if (sc.soot && !inFg) { // after a blast: soot smudges on the face, frizzled smoking hair
      const hx2 = x, hy2 = r.headY, hr = r.headR;
      ctx.save(); ctx.fillStyle = 'rgba(40,35,35,0.55)';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(hx2 + (hash(k + 3) - 0.5) * hr * 1.4, hy2 + (hash(k + 7) - 0.3) * hr * 1.0, hr * (0.12 + hash(k) * 0.12), hr * 0.08, hash(k + 1) * 3, 0, 7); ctx.fill(); }
      for (let k = 0; k < 4; k++) { const ph = (t * 0.7 + k / 4) % 1; puff(ctx, { x: hx2 + (k - 1.5) * hr * 0.4 + Math.sin(t * 2 + k) * 8, y: hy2 - hr * 1.1 - ph * hr * 1.6, r: hr * (0.2 + ph * 0.42), alpha: (1 - ph) * 0.8 * Math.min(1, ph * 5), color: '#6c6c70', seed: k, angle: ph }); }
      ctx.restore();
    }
    if (sc.choke && !inFg) { // choking: face goes red, sweat flies off, a silent cough puffs out
      const hx2 = x, hy2 = r.headY, hr = r.headR;
      if (p.series.look !== 'real') { ctx.save(); ctx.beginPath(); ctx.rect(hx2 - hr * 1.3, hy2 - hr * 0.15, hr * 2.6, hr * 1.4); ctx.clip();
      ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.min(1, sc.choke) * 0.45; ctx.fillStyle = '#ff5a48';
      ctx.beginPath(); ctx.ellipse(hx2, hy2, hr * 0.93, hr * 0.97, 0, 0, 7); ctx.fill(); ctx.restore(); }
      for (let k = 0; k < 4; k++) { const T = t * 1.5 + k / 4, ph = T % 1, sd = k % 2 ? 1 : -1; WaterDrop(ctx, { x: hx2 + sd * hr * (0.95 + ph * 0.75), y: hy2 - hr * 0.6 + (ph * 1.35 * ph - ph * 0.6) * hr, r: hr * (0.1 - (k % 3) * 0.018) * Math.min(1, ph * 6), angle: Math.atan2(2.7 * ph - 0.6, sd * 0.75), stretch: 1.25, body: 0.75, alpha: Math.min(1, (1 - ph) * 3), seed: k }); }
    }
    if (sc.electro && !inFg) { // blue zig-zag current around the body
      const top = r.headY - r.headR, cy0 = charY(sc, lt);
      ctx.save(); ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 5; ctx.shadowColor = '#7ad7ff'; ctx.shadowBlur = 16;
      for (let k = 0; k < 4; k++) { const a0 = Math.floor(t * 18) + k * 13; ctx.beginPath();
        for (let i = 0; i <= 8; i++) { const u = i / 8, side = k % 2 ? 1 : -1; ctx.lineTo(x + side * (90 + noise1(a0 + i, k) * 40), lerp(top - 20, cy0 - 40, u) + (hash(a0 + i) - 0.5) * 30); }
        ctx.stroke(); }
      ctx.restore();
    }
    // where is the head on screen? (frame check: a person in frame)
    const m = ctx.getTransform();
    const hy = r.headY, hx = inFg ? 0 : x;
    const sx = (m.a * hx + m.c * hy + m.e) / (opts.S || 1), sy = (m.b * hx + m.d * hy + m.f) / (opts.S || 1);
    info.heads.push({ name: ch.name, x: sx, y: sy, r: r.headR * m.a / (opts.S || 1) });
    ctx.restore();
  });
}

// skin colour (hex) mixed towards an out-of-breath red
const flush = (hex, k) => '#' + [0, 1, 2].map((i) => Math.round(parseInt(hex.substr(1 + i * 2, 2), 16) * (1 - k) + [222, 52, 40][i] * k).toString(16).padStart(2, '0')).join('');
function drawMacro(ctx, p, entry, lt, t, S) {
  const s = entry.shot;
  const holder = p.characters.find((c) => c.id === s.chars[0]?.id) || p.characters[0] || { skin: '#e8b88f', shirt: '#e07a5f' };
  const v2 = isV2(p), wrap = v2 ? cameraWrap(p, entry, t) : { x: 0, y: 0 };
  const z = v2 ? wrap.zoom : 1 + (s.move === 'push-in' ? 0.12 : s.move === 'pull-out' ? -0.08 : 0.04) * ease.inOut(clamp(lt / Math.max(1, entry.dur), 0, 1));
  const bob = Math.sin(t * 2.1) * 10, sway = Math.sin(t * 1.3) * 0.03;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.translate(W / 2 + noise1(t * 1.2, 4) * 8 + wrap.x, H * 0.43 + bob + wrap.y);
  ctx.scale(z, z); ctx.rotate(sway);
  const ink = p.series.ink;
  const kind = s.prop.kind !== 'none' ? s.prop.kind : 'phone';
  const G = { thali: [-330, -60, 700], bucket: [-260, -80, 700], gasknob: null, cloth: null, phone: [-205, 60, 760], battery: [-430, -120, 760], lock: [-300, 20, 620], buckle: [-150, 300, 700], hammer: [-75, 170, 760],
    sack: [-320, -60, 700], paper: [-300, -100, 760], key: [-180, -20, 600], cup: [-240, -60, 700], vent: null }[kind] ?? [-205, 60, 760];
  if (REAL_MACROS[kind]) { REAL_MACROS[kind](ctx, Math.max(0, lt), { cast: (id) => p.characters.find((c) => c.id === id), t, prop: s.prop, v2 }); return; }
  if (!G || s.prop.noHand) { drawProp(ctx, kind, { size: kind === 'sign' ? 520 : kind === 'birdeye' ? 400 : s.prop.size || 760, text: s.prop.text, t: ['cornerhit', 'laminated', 'gasknob', 'engine', 'spill', 'oilwater', 'spark', 'regulator', 'liftdisplay', 'doorgap', 'timer5', 'waterplug', 'gapfall', 'shaftroof', 'glass', 'fingermouth', 'heimlich', 'chaispill', 'toothpaste', 'tapwater', 'icerub', 'soilwater', 'seedpalm', 'birdeye'].includes(kind) ? lt : t, ink, lw: 9 }); return; }
  // arm from the bottom: one jointed drawing (forearm + cuff over the wrist), fist closes over the prop
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = 200; ctx.beginPath(); ctx.moveTo(170, 1200); ctx.lineTo(70, 330); ctx.stroke();
  ctx.strokeStyle = holder.shirt; ctx.lineWidth = 186; ctx.stroke();
  ctx.fillStyle = holder.skin; ctx.lineWidth = 8; ctx.strokeStyle = ink;
  ctx.beginPath(); ctx.ellipse(40, 240, 120, 100, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // palm
  ctx.strokeStyle = ink; ctx.lineWidth = 200; ctx.beginPath(); ctx.moveTo(110, 520); ctx.lineTo(85, 380); ctx.stroke();
  ctx.strokeStyle = holder.shirt; ctx.lineWidth = 186; ctx.stroke(); // cuff over the wrist
  drawProp(ctx, kind, { size: kind === 'sign' ? 520 : G[2], text: s.prop.text, t, ink, lw: 9 });
  // fingers over the prop, thumb inside
  ctx.fillStyle = holder.skin; ctx.strokeStyle = ink; ctx.lineWidth = 8;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(G[0], G[1] + i * 62, 52, 30, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(210, 170, 40, 62, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // screen glow + tap ripple on the trigger word
  if (lt >= 0 && lt < 0.6 && kind === 'phone') {
    ctx.strokeStyle = 'rgba(78,168,222,' + (1 - lt / 0.6) + ')'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 60 + lt * 300, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawShot(ctx, p, tl, entry, t, opts, info) {
  if (entry.shot.place === 'world3d') { // the picture comes from the 3D set (js/world3d); captions and HUD are drawn on top as usual
    ctx.setTransform(1, 0, 0, 1, 0, 0); if (opts.world) info.heads = opts.world(ctx, p.hud?.loopAt !== undefined && t >= p.hud.loopAt - 0.4 && entry.i > 0 ? Math.max(0, t - p.hud.loopAt) : t, opts, tl) || []; return; }
  const S = opts.S || 1;
  const s = entry.shot, cine = cinemaFor(p.series, s);
  opts = { ...opts, cine }; resetEmissive(ctx); setPropLight(!!cine);
  const lt = t - entry.start;
  const cam = camFor(p, entry, lt);
  const fx = s.fx || {};
  const since = (k) => (fx[k] === undefined || fx[k] === null ? null : lt - fx[k]);
  let amp = (p.series.shake ?? 0.2) * 22;
  for (const k of ['shake', 'doorbreak', 'kick']) { const d = since(k); if (d !== null && d >= 0 && d < 0.7) amp += 60 * (1 - d / 0.7); } // a shock gets a real shake
  const hand = (p.series.shake ?? 0.2) / 0.2;           // 1 at the series' default handheld amount
  const shake = {
    x: hand * (13 * noise1(t * 0.42, 1) + 4 * noise1(t * 1.9, 3)) + (amp - (p.series.shake ?? 0.2) * 22) * noise1(t * 9, 5) + (amp > 30 ? Math.sin(t * 60) * amp * 0.4 : 0),
    y: hand * (9 * noise1(t * 0.37, 2) + 3 * noise1(t * 2.3, 4)) + (amp - (p.series.shake ?? 0.2) * 22) * noise1(t * 8, 6),
    r: hand * 0.006 * noise1(t * 0.33, 7),               // slight roll, like a hand-held phone
  };
  if (isV2(p)) { const w = cameraWrap(p, entry, t); shake.x += w.x; shake.y += w.y; }
  info.cam = cam;
  const fireD = since('fire');
  const po = { cine: !!cine, light: s.light, sign: s.sign, signX: s.signX, noSofa: false, doorBreak: since('doorbreak'),
    fire: fireD === null ? 0 : clamp(fireD / 1.2, 0, 1) + (s.fireLevel || 0), dog: s.dog, dogX: s.dogX, hay: s.hay, hayX: s.hayX, car: s.car, carX: s.carX,
    smoke: s.smoke ? meterAt(p, t) / 100 : 0, water: s.water ? Math.min(meterAt(p, t), s.waterMax ?? 100) : 0, fire: s.firemeter ? meterAt(p, t) / 100 : (s.fireLevel || 0), knobOff: since('knob'), covered: s.covered, lights: s.lights,
    splash: s.carMove && lt < (s.carMove.dur || 2) * 0.8 ? 1 : 0, wheelRot: s.carMove ? (carOffset(s, lt) - s.carMove.from) / 125 : 0, bonnet: s.bonnet ? clamp((lt - (s.bonnet || 0)) / 0.5, 0, 1) : 0, tumX: s.tumX, cracked: s.cracked, shatter: since('shatter'),
    winDown: s.winDown === undefined || s.winDown === null ? 0 : s.winDown === true ? 1 : clamp((lt - s.winDown) / 1.2, 0, 1), pressure: s.pressure,
    fireball: since('fireball'), coverAt: since('cover'), noKadhai: s.noKadhai, spread: s.spread || 0, tap: s.tap, soot: s.soot, fgClear: s.fgClear,
    gas: s.gasmeter ? meterAt(p, t) / 100 : (s.gasLevel || 0), doorOpen: s.doorAt === undefined ? true : lt - s.doorAt, dark: s.dark, leak: s.leak ?? true, fanOn: s.fanOn, windowsOpen: s.windowsOpen,
    floorText: s.floorCount ? String(Math.min(s.floorCount[1], s.floorCount[0] + Math.floor(Math.max(0, lt) / (s.floorCount[2] || 1)))) : s.floorText, lightOff: s.lightOff, flicker: since('flicker'), fanOff: s.fanOff, heat: s.heatmeter ? meterAt(p, t) / 100 : (s.heat || 0), doorGap: s.doorGap === undefined ? 0 : clamp((lt - s.doorGap) / 0.8, 0, 1) * 0.6, alarmOn: s.alarmOn,
    cooker: s.cooker ? { ...s.cooker, k: clamp((meterAt(p, t) - 30) / 65, 0, 1), lift: s.cooker.liftAt === undefined ? 0 : ease.out(clamp((lt - s.cooker.liftAt) / 0.25, 0, 1)), steam: s.cooker.steam ? s.cooker.steam * clamp((lt + (s.cooker.steamPre || 0)) / 1.2, 0, 1) : 0 } : undefined,
    look: p.series.look, bucket: s.bucket ? [...s.bucket.slice(0, 3), Math.max(0, lt) + (s.bucket[3] || 0)] : undefined, oilTip: s.oilTip ? [...s.oilTip.slice(0, 4), lt + (s.oilTip[4] || 0)] : undefined, shock: s.shockmeter ? meterAt(p, t) / 100 : (s.shock || 0), mcbOff: since('mcb'), wet: s.wet, blast: since('blast'), doorsLevel: s.doorsLevel, airflow: s.airflow, o2: s.o2meter ? meterAt(p, t) / 100 : undefined, glassX: s.glassX, spoon: s.spoon,
    grow: s.growAnim ? clamp((lt - s.growAnim.from) / s.growAnim.dur, 0, 1) * (s.growAnim.to ?? 1) + (s.growAnim.base || 0) : (s.grow || 0), sprout: s.sproutAnim ? clamp((lt - s.sproutAnim.from) / s.sproutAnim.dur, 0, 1) : (s.sprout || 0), planted: s.planted, seedDown: s.seedDown, petals: s.petals, fireflies: s.fireflies, gada: s.gada,
    calm: s.calmAnim ? ease.inOut(clamp((lt - s.calmAnim.from) / s.calmAnim.dur, 0, 1)) * (s.calmAnim.to ?? 1) + (s.calmAnim.base || 0) : (s.calm || 0), thoughts: s.thoughts, thoughtX: s.thoughtX, thoughtY: s.thoughtY, thoughtS: s.thoughtS, thoughtK: s.thoughts ? ease.out(clamp(lt / 0.8, 0, 1)) : 1, doorLight: s.doorAnim ? clamp((lt - s.doorAnim.from) / s.doorAnim.dur, 0, 1) : (s.doorLight || 0), phoneOff: s.phoneOff, rath: s.rath, ay: s.ay, hm: s.hm, lt };
  if (fireD !== null) po.fire = clamp(fireD / 1.2, 0, 1) + (s.fireLevel || 0);
  if (s.carMove) po.carX = (s.carX || 0) + carOffset(s, lt);
  if (s.carMove && po.tumX !== undefined) po.tumX = s.tumX;
  ctx.save();
  if (s.place === 'dash') {
    drawDash(ctx, p, entry, lt, t, S, shake, fx);
    info.heads.push({ name: 'hands', x: W / 2, y: H * 0.75, r: 150, hand: true });
  } else if (s.place === 'product') {
    drawProduct(ctx, p, s, lt, t, S);
    info.heads.push({ name: 'product', x: W / 2, y: H * 0.45, r: 200 });
  } else if (s.place === 'verse') {
    drawVerseCard(ctx, p, lt, t, S);
    info.heads.push({ name: 'verse', x: W / 2, y: H * 0.45, r: 200 });
  } else if (s.place === 'mascot') {
    if (p.hud?.endcard === 'v2') drawEndCard2(ctx, p, lt, t, S); else drawMascot(ctx, p, lt, t, S);
    info.heads.push({ name: 'mascot', x: W / 2, y: H * 0.45, r: 200 });
  } else if (s.angle === 'macro') {
    // rack focus: s.rack = {from:'bg'|'prop', at, dur}; k 0 = background sharp, 1 = prop sharp
    const rk = s.rack ? ease.inOut(clamp((lt - (s.rack.at || 0)) / (s.rack.dur || 0.9), 0, 1)) : 1;
    const k = s.rack && s.rack.from === 'prop' ? 1 - rk : rk;     // 1 = focus on the prop (bg blurred)
    const bgDraw = (b, s2, zz) => {
      layerTransform(b, s2, { z: zz * (isV2(p) ? cameraWrap(p, entry, t).zoom : 1), cx: Math.sin(t * 0.4) * 60, cy: -900 }, 0.6, shake);
      drawPlace(b, s.place, 'far', t, po); drawPlace(b, s.place, 'bg', t, po); drawPlace(b, s.place, 'mid', t, po);
    };
    blurLayer(ctx, 10, (b, s2) => { bgDraw(b, s2, 1.6); });
    if (k < 0.999) { ctx.save(); ctx.globalAlpha = 1 - k; bgDraw(ctx, S, 1.6); ctx.restore(); }
    ctx.setTransform(S, 0, 0, S, 0, 0);
    if (cine) ambientWash(ctx, cine.mood, { w: W, h: H, k: cine.ambient });
    ctx.fillStyle = 'rgba(20,10,40,0.18)'; ctx.fillRect(0, 0, W, H);
    if (k < 0.999 && s.rack) { // prop soft while the background is in focus
      ctx.save(); ctx.globalAlpha = 1 - k; blurLayer(ctx, 9, (b, s2) => drawMacro(b, p, entry, lt, t, s2)); ctx.restore();
      ctx.save(); ctx.globalAlpha = k; drawMacro(ctx, p, entry, lt, t, S); ctx.restore();
    } else drawMacro(ctx, p, entry, lt, t, S);
    info.heads.push({ name: 'hand', x: W / 2, y: H * 0.6, r: 100, hand: true });
  } else {
    if (hasFar(s.place)) { layerTransform(ctx, S, cam, 0.32, shake); drawPlace(ctx, s.place, 'far', t, po); }
    layerTransform(ctx, S, cam, hasFar(s.place) ? 0.68 : 0.55, shake); drawPlace(ctx, s.place, 'bg', t, po);
    layerTransform(ctx, S, cam, 1, shake); drawPlace(ctx, s.place, 'mid', t, po);
    if (cine) { // the set gets its surface grain (glued to the wall) and the ambient light; people come after it and stay clear
      layerTransform(ctx, S, cam, hasFar(s.place) ? 0.68 : 0.55, shake); surfaceGrain(ctx, -3200, -3400, 6400, 5400, { amt: cine.texture, scale: 2.4 });
      ctx.setTransform(S, 0, 0, S, 0, 0); ambientWash(ctx, cine.mood, { w: W, h: H, k: cine.ambient }); layerTransform(ctx, S, cam, 1, shake); }
    drawChars(ctx, p, tl, entry, lt, t, 'mid', { ...opts, S, cam }, info);
    drawPlace(ctx, s.place, 'over', t, po);
    drawChars(ctx, p, tl, entry, lt, t, 'front', { ...opts, S, cam }, info);
    // foreground: drawn small and scaled up = a cheap, soft depth-of-field blur
    blurLayer(ctx, 4, (b, s2) => {
      layerTransform(b, s2, cam, hasFar(s.place) ? 1.55 : 1.45, shake); drawPlace(b, s.place, 'fg', t, po);
      drawChars(b, p, tl, entry, lt, t, 'fg', { ...opts, S: s2, cam }, info);
    });
  }
  ctx.restore();
  if (s.rain) drawRain(ctx, S, t, s.rain === true ? 1 : s.rain);
  if (s.arcs) { // electric arcs flashing across the whole frame (screen space)
    ctx.setTransform(S, 0, 0, S, 0, 0);
    const n = Math.floor(t * 12);
    for (let k = 0; k < 3; k++) { if (hash(n * 7 + k) > s.arcs * 0.9) continue;
      const x0 = hash(n + k * 3) * W, y0 = hash(n + k * 5 + 1) * H * 0.6, x1 = hash(n + k * 9 + 2) * W, y1 = y0 + 300 + hash(n + k) * 500;
      ctx.save(); ctx.strokeStyle = '#bff0ff'; ctx.lineWidth = 7; ctx.shadowColor = '#7ad7ff'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let i = 1; i <= 8; i++) ctx.lineTo(lerp(x0, x1, i / 8) + (hash(n * 13 + i + k) - 0.5) * 120, lerp(y0, y1, i / 8)); ctx.stroke(); ctx.restore(); }
    if (hash(n * 3) < 0.25 * s.arcs) { ctx.fillStyle = 'rgba(190,235,255,0.18)'; ctx.fillRect(0, 0, W, H); }
  }
  if (s.wipe === 'dust' && lt > -0.35 && lt < 0.7) { // a dust / smoke cloud sweeps across instead of a plain dissolve
    const k = (lt + 0.35) / 1.05;
    ctx.setTransform(S, 0, 0, S, 0, 0);
    for (let i = 0; i < 34; i++) {
      const px = -600 + k * 2300 + (i % 4) * 160 - (i % 16) * 40, py = 60 + (i % 17) * 112 + Math.sin(i * 2.1) * 60;
      puff(ctx, { x: px, y: py, r: 380 + (i % 5) * 70, alpha: Math.sin(Math.PI * clamp(k, 0, 1)), color: i % 2 ? '#d8cbb4' : '#c4b59c', seed: i, angle: t * 0.5 * (i % 2 ? 1 : -1) });
    }
    ctx.globalAlpha = 1;
  }
  if (p.series.look === 'rich' || p.series.look === 'real') richLight(ctx, S, t, s.place, !!cine);
  if (cine) { CinematicPost(ctx, { mood: cine.mood, k: cine.grade, bloom: cine.bloom, curve: cine.curve, vignette: cine.vignette }); if (cine.vignette !== 0) return; }
  // vignette
  ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(15,5,30,0.38)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}


// ---------- "rich" look: soft volume shading on characters + a lighting pass over the room ----------
let charLayer = null;
function richChar(ctx, draw, x, y) {
  const cw = ctx.canvas.width, chh = ctx.canvas.height;
  if (!charLayer) charLayer = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(cw, chh) : Object.assign(document.createElement('canvas'), { width: cw, height: chh });
  if (charLayer.width !== cw || charLayer.height !== chh) { charLayer.width = cw; charLayer.height = chh; }
  const L = charLayer.getContext('2d');
  L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; L.clearRect(0, 0, cw, chh);
  L.setTransform(ctx.getTransform());
  const r = draw(L);
  L.globalCompositeOperation = 'source-atop';
  const hh = CHAR_H;
  let g = L.createLinearGradient(x - hh * 0.26, 0, x + hh * 0.26, 0);            // key light from the upper left
  g.addColorStop(0, 'rgba(255,236,200,0.20)'); g.addColorStop(0.42, 'rgba(255,236,200,0)'); g.addColorStop(0.62, 'rgba(40,14,70,0.10)'); g.addColorStop(1, 'rgba(30,10,60,0.34)');
  L.fillStyle = g; L.fillRect(x - hh, y - hh * 1.4, hh * 2, hh * 1.5);
  g = L.createLinearGradient(0, y - hh * 0.55, 0, y);                            // floor bounce: darker toward the feet
  g.addColorStop(0, 'rgba(20,8,40,0)'); g.addColorStop(1, 'rgba(20,8,40,0.26)');
  L.fillStyle = g; L.fillRect(x - hh, y - hh * 0.55, hh * 2, hh * 0.56);
  if (r && r.headR) {                                                             // soft cheek / forehead light on the face
    g = L.createRadialGradient(x - r.headR * 0.3, r.headY - r.headR * 0.3, r.headR * 0.1, x, r.headY, r.headR * 1.25);
    g.addColorStop(0, 'rgba(255,225,190,0.24)'); g.addColorStop(1, 'rgba(255,225,190,0)');
    L.fillStyle = g; L.fillRect(x - r.headR * 2, r.headY - r.headR * 2, r.headR * 4, r.headR * 4);
    g = L.createRadialGradient(x, r.headY + r.headR * 0.9, r.headR * 0.3, x, r.headY + r.headR * 0.9, r.headR * 1.1); // neck sits in the head's shadow
    g.addColorStop(0, 'rgba(60,20,30,0.20)'); g.addColorStop(1, 'rgba(60,20,30,0)');
    L.fillStyle = g; L.fillRect(x - r.headR * 2, r.headY, r.headR * 4, r.headR * 2);
  }
  L.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(charLayer, 0, 0); ctx.restore(); coverEmissive(ctx, charLayer);
  return r;
}

function richLight(ctx, S, t, place, cine) {
  if (['product', 'mascot'].includes(place)) return;
  ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.globalCompositeOperation = 'soft-light';                                    // warm top, cool bottom colour grade
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,190,110,0.30)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,60,140,0.32)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen';                                        // god-rays from the window, drifting slowly
  for (let k = 0; k < 3; k++) {
    const x0 = 80 + k * 260 + Math.sin(t * 0.25 + k) * 30, w0 = 90 + k * 25;
    g = ctx.createLinearGradient(x0, 0, x0 + 500, H * 0.9);
    g.addColorStop(0, `rgba(255,226,170,${0.17 - k * 0.04})`); g.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, -20); ctx.lineTo(x0 + w0, -20); ctx.lineTo(x0 + w0 + 620, H * 0.95); ctx.lineTo(x0 + 330, H * 0.95); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';                                   // floating dust that catches the light
  for (let i = 0; i < 46; i++) {
    const px = (hash(i * 3 + 1) * W + Math.sin(t * 0.4 + i) * 22 + t * (4 + hash(i) * 6)) % W;
    const py = (hash(i * 5 + 2) * H - t * (6 + hash(i + 9) * 10) + H * 4) % H;
    ctx.globalAlpha = 0.18 + 0.32 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
    ctx.fillStyle = '#fff4d8'; ctx.beginPath(); ctx.arc(px, py, 1.6 + hash(i + 4) * 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (cine) { ctx.restore(); return; }
  g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.78);  // deeper vignette
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(25,8,45,0.36)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------- driver's view (POV): windscreen, dashboard, steering wheel, hands ----------
function drawDash(ctx, p, entry, lt, t, S, shake, fx) {
  const s = entry.shot;
  const ink = p.series.ink;
  const z = 1 + 0.05 * ease.inOut(clamp(lt / Math.max(1, entry.dur), 0, 1));
  const scr = () => ctx.setTransform(S * z, 0, 0, S * z, S * (W / 2 - (W / 2) * z + shake.x), S * (H / 2 - (H / 2) * z + shake.y));
  // outside, seen through the glass
  ctx.setTransform(S * 0.6, 0, 0, S * 0.6, S * (W / 2 + shake.x * 0.4 + Math.sin(t * 0.3) * 20), S * (930 + shake.y * 0.4));
  const outside = s.outside || 'village';
  drawPlace(ctx, outside, 'bg', t, {});
  drawPlace(ctx, outside, 'mid', t, { hay: s.hay ?? false, fire: s.fireLevel || 0 });
  if (s.water) drawPlace(ctx, outside, 'over', t, { water: meterAt(p, t) * 0.9 });
  if (s.dog) drawDog(ctx, 300, 120, 1.2, t);
  scr();
  if (s.rain) { // drops sliding down the glass + wipers
    WaterDropletCluster(ctx, { x: 540, y: 450, w: 1080, h: 900, seed: 12, size: 17, density: 3.6, slideSpeed: 190, t });
    for (const [px, ph] of [[330, 0], [720, 0.3]]) {
      const a = -Math.PI / 2 + Math.sin(t * 3.2 + ph) * 1.05;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, 905); ctx.lineTo(px + Math.cos(a) * 420, 905 + Math.sin(a) * 420); ctx.stroke();
    }
  }
  // smoke inside the cabin, on the glass
  const sm = s.smoke ? meterAt(p, t) / 100 : 0;
  if (sm > 0) {
    ctx.fillStyle = `rgba(200,200,205,${sm * 0.45})`; ctx.fillRect(0, 0, W, 920);
    for (let i = 0; i < 10; i++) { puff(ctx, { x: (i * 137 + t * 40) % 1500 - 210, y: 200 + (i * 71) % 600 + Math.sin(t + i) * 30, r: 210, alpha: 0.6 * sm, color: '#f1f1f1', seed: i, angle: t * 0.2 * (i % 2 ? 1 : -1) }); }
    ctx.globalAlpha = 1;
  }
  // the kick: chappal comes up, hits the glass on fx.kick, glass cracks and stays cracked
  const kick = fx.kick;
  const hitP = { x: 540, y: 470 };
  const crackAt = s.cracked ? -10 : kick;
  if (crackAt !== null && crackAt !== undefined && lt >= crackAt) {
    const k = clamp((lt - crackAt) / 0.15, 0, 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5;
    for (let i = 0; i < 11; i++) {
      const a = i * 0.57 + 0.2; let x = hitP.x, y = hitP.y; ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 1; j <= 4; j++) { x = hitP.x + Math.cos(a + (j % 2 ? 0.08 : -0.06)) * j * 90 * k; y = hitP.y + Math.sin(a + (j % 2 ? 0.08 : -0.06)) * j * 70 * k; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    for (const rr of [50, 110]) { ctx.beginPath(); ctx.ellipse(hitP.x, hitP.y, rr * k, rr * 0.8 * k, 0, 0, 7); ctx.stroke(); }
  }
  if (kick !== undefined && kick !== null) {
    const d = lt - (kick - 0.35);
    if (d > 0 && d < 1.2) {
      const k = d < 0.35 ? ease.out(d / 0.35) : d < 0.6 ? 1 : 1 - ease.inOut((d - 0.6) / 0.5);
      const fxp = lerp(-150, hitP.x - 40, k), fyp = lerp(1500, hitP.y + 60, k);
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink; ctx.lineWidth = 190; ctx.beginPath(); ctx.moveTo(-250, 1900); ctx.lineTo(fxp - 60, fyp + 140); ctx.stroke();
      ctx.strokeStyle = '#f8f9fa'; ctx.lineWidth = 176; ctx.stroke(); // white pajama
      ctx.save(); ctx.translate(fxp, fyp); ctx.rotate(-0.7);
      ctx.fillStyle = '#7b4a2a'; ctx.beginPath(); ctx.ellipse(0, 0, 80, 150, 0, 0, 7); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = ink; ctx.stroke(); // chappal sole
      ctx.fillStyle = '#d9a07a'; ctx.beginPath(); ctx.ellipse(0, 10, 62, 128, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(60, -20); ctx.stroke();
      ctx.restore();
    }
  }
  // windscreen frame + mirror
  ctx.fillStyle = '#161a33';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 70); ctx.lineTo(0, 70); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(170, 0); ctx.lineTo(40, 920); ctx.lineTo(0, 920); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 170, 0); ctx.lineTo(W - 40, 920); ctx.lineTo(W, 920); ctx.fill();
  roundRect(ctx, 420, 70, 240, 80, 20); ctx.fillStyle = '#2b2d42'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
  ctx.fillStyle = 'rgba(150,180,255,0.35)'; roundRect(ctx, 432, 82, 216, 56, 14); ctx.fill();
  // dashboard
  ctx.beginPath(); ctx.moveTo(0, 940); ctx.quadraticCurveTo(W / 2, 830, W, 940); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fillStyle = '#232a4d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = ink; ctx.stroke();
  for (const [gx, max] of [[300, 160], [780, 8]]) {
    ctx.beginPath(); ctx.arc(gx, 1130, 150, 0, 7); ctx.fillStyle = '#0d1b3e'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#8d99ae'; ctx.stroke();
    ctx.fillStyle = '#e9ecef'; ctx.font = `800 26px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.75 + i * 0.1875); ctx.fillText(String(Math.round(max * i / 8)), gx + Math.cos(a) * 112, 1130 + Math.sin(a) * 112); }
    const a = Math.PI * 0.75 + Math.abs(Math.sin(t * 7)) * 0.02; // engine dead: needles on zero
    ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(gx, 1130); ctx.lineTo(gx + Math.cos(a) * 120, 1130 + Math.sin(a) * 120); ctx.stroke();
  }
  const blink = Math.sin(t * 8) > 0;
  ctx.beginPath(); ctx.arc(540, 1080, 52, 0, 7); ctx.fillStyle = blink ? '#ff2e3f' : '#5a1a22'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
  roundRect(ctx, 510, 1062, 60, 36, 6); ctx.fillStyle = blink ? '#fff' : '#bbb'; ctx.fill();
  ctx.fillStyle = '#e9ecef'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(s.warn || 'BATTERY', 540, 1168);
  if (fx.key !== undefined) { // key in the ignition: turns on fx.key, springs back (engine won't start)
    const d = lt - fx.key, a = d < 0 ? 0 : d < 0.25 ? d / 0.25 * 0.9 : d < 0.9 ? 0.9 - Math.abs(Math.sin(d * 30)) * 0.1 : Math.max(0, 0.9 - (d - 0.9) * 3);
    ctx.save(); ctx.translate(860, 1190); ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fillStyle = '#495057'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = p.series.ink; ctx.stroke();
    ctx.rotate(a); drawProp(ctx, 'key', { size: 130, t, ink: p.series.ink, lw: 6 }); ctx.restore();
  }
  // steering wheel
  const grip = fx.grip !== undefined && lt >= fx.grip && lt < fx.grip + 0.9 ? Math.sin((lt - fx.grip) * 40) * 12 : 0;
  ctx.save(); ctx.translate(540 + grip, 1640); ctx.rotate(Math.sin(t * 1.1) * 0.03 + grip * 0.004);
  ctx.lineWidth = 90; ctx.strokeStyle = ink; ctx.beginPath(); ctx.arc(0, 0, 340, 0, 7); ctx.stroke();
  ctx.lineWidth = 74; ctx.strokeStyle = '#2b2d42'; ctx.stroke();
  for (const a of [Math.PI, 0, Math.PI / 2]) { ctx.lineWidth = 60; ctx.strokeStyle = '#2b2d42'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 320, Math.sin(a) * 320); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fillStyle = '#3d405b'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = ink; ctx.stroke();
  ctx.restore();
  // seat belt + buckle on the right
  ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 60; ctx.beginPath(); ctx.moveTo(1120, 760); ctx.lineTo(930, 1980); ctx.stroke();
  ctx.save(); ctx.translate(985, 1290); ctx.rotate(0.15 + Math.sin(t * 2) * 0.05); drawProp(ctx, 'buckle', { size: 170, t, ink, lw: 7 }); ctx.restore();
  // driver's hands on the wheel (grey sleeves)
  const tum = p.characters.find((c) => /tum|papa/i.test(c.name)) || { skin: '#d9a07a', shirt: '#8d99ae' };
  for (const [hx, hy, ox] of [[270, 1380, -60], [810, 1380, 1140]]) {
    const jx = hx + grip + Math.sin(t * 2.3 + hx) * 4;
    ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 180; ctx.beginPath(); ctx.moveTo(ox, 2050); ctx.lineTo(jx, hy + 60); ctx.stroke();
    ctx.strokeStyle = tum.shirt; ctx.lineWidth = 166; ctx.stroke();
    ctx.fillStyle = tum.skin; ctx.lineWidth = 8; ctx.strokeStyle = ink;
    ctx.beginPath(); ctx.ellipse(jx, hy, 78, 66, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (let f = 0; f < 4; f++) { ctx.beginPath(); ctx.moveTo(jx - 55 + f * 36, hy - 40); ctx.lineTo(jx - 55 + f * 36, hy + 10); ctx.stroke(); }
  }
}

// ---------- rain over the whole frame ----------
function drawRain(ctx, S, t, k = 1) {
  ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  WaterRain(ctx, { w: W, h: H, k, t });
  // lightning flash every ~7 s
  const ph = t % 7.3;
  if (ph < 0.09 || (ph > 0.16 && ph < 0.2)) { ctx.fillStyle = 'rgba(230,240,255,0.28)'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

// ---------- affiliate product card ----------
function drawProduct(ctx, p, s, lt, t, S) {
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7f3ea'); g.addColorStop(1, '#ffe9b8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,210,63,0.35)'; ctx.beginPath(); ctx.arc(W / 2, 760, 420 + Math.sin(t * 2) * 12, 0, 7); ctx.fill();
  const k = ease.antic(clamp(lt / 0.5, 0, 1));
  ctx.save(); ctx.translate(W / 2 + (s.variant === 'b' ? -60 : 0), 800); ctx.scale(k * (s.variant === 'b' ? 1.3 : 1), k * (s.variant === 'b' ? 1.3 : 1)); ctx.rotate(Math.sin(t * 1.5) * 0.04);
  drawProp(ctx, 'torch', { size: 620, t, ink: p.series.ink, lw: 10 });
  ctx.restore();
  const feats = s.features || [];
  feats.forEach((f, i) => {
    const kk = ease.antic(clamp((lt - 0.4 - i * 0.35) / 0.35, 0, 1));
    if (kk <= 0) return;
    ctx.save(); ctx.translate(W / 2, 1320 + i * 96); ctx.scale(kk, kk);
    ctx.font = `900 44px ${FONT}`; const w = ctx.measureText(f).width + 110;
    roundRect(ctx, -w / 2, -40, w, 80, 40); ctx.fillStyle = '#1f1a2e'; ctx.fill();
    ctx.beginPath(); ctx.arc(-w / 2 + 42, 0, 22, 0, 7); ctx.fillStyle = '#7ee08a'; ctx.fill();
    ctx.strokeStyle = '#1f1a2e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-w / 2 + 31, 0); ctx.lineTo(-w / 2 + 40, 10); ctx.lineTo(-w / 2 + 54, -9); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(f, -w / 2 + 76, 3);
    ctx.restore();
  });
  // disclosure, always visible
  roundRect(ctx, 820, 250, 150, 70, 20); ctx.fillStyle = '#e63946'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('#ad', 895, 287);
  if (s.headline) {
    ctx.font = `900 64px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#1f1a2e'; ctx.strokeText(s.headline, W / 2, 380);
    ctx.fillStyle = '#ffd23f'; ctx.fillText(s.headline, W / 2, 380);
  }
}


// ---------- follow pill: page picture, @handle, FOLLOW button; stays up long enough to read ----------
// hud.follow = { handle, from, to, tapAt, y }: slides in once, the button is pressed when the voice says it
function drawFollowPill(ctx, f, t) {
  const S = ctx.getTransform().a;
  const k = ease.out(clamp((t - f.from) / 0.4, 0, 1)); if (k <= 0) return;
  const y = f.y || 1400, w = 960, h = 132, tap = f.tapAt !== undefined ? Math.max(0, 1 - Math.abs(t - f.tapAt - 0.2) / 0.2) : 0, on = f.tapAt !== undefined && t > f.tapAt + 0.2;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y + (1 - k) * 60);
  ctx.shadowColor = 'rgba(30,5,0,0.45)'; ctx.shadowBlur = 26 * S; ctx.shadowOffsetY = 8 * S; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5; ctx.strokeStyle = '#e59a1f'; ctx.stroke();
  // page picture: a lamp on a lotus (dharam), or the Gyan bulb (icon: 'bulb')
  if (f.icon === 'bulb') { ctx.save(); ctx.translate(-w / 2 + h / 2, 0); const r = h / 2 - 12; ctx.fillStyle = '#1d1640'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    const gl = ctx.createRadialGradient(0, -8, 2, 0, -8, r); gl.addColorStop(0, 'rgba(255,226,122,0.9)'); gl.addColorStop(1, 'rgba(255,226,122,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#1f1a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -10, 24, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#adb5bd'; ctx.fillRect(-11, 12, 22, 16); ctx.strokeRect(-11, 12, 22, 16); ctx.restore(); }
  else { ctx.save(); ctx.translate(-w / 2 + h / 2, 0); const r = h / 2 - 12, g = ctx.createRadialGradient(0, -8, 4, 0, 0, r); g.addColorStop(0, '#ffcf5c'); g.addColorStop(1, '#d9480f'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe49a'; ctx.strokeStyle = '#b5650f'; ctx.lineWidth = 1.5; for (const a of [-1.15, 1.15, -0.6, 0.6, 0]) { ctx.save(); ctx.translate(0, 26); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-13, -16, 0, -36); ctx.quadraticCurveTo(13, -16, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const fl = Math.sin(t * 9) * 1.5; ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(-10, -20, fl, -40); ctx.quadraticCurveTo(10, -20, 0, -12); ctx.fill(); ctx.restore(); }
  const bw = 236, bh = 84, bx = w / 2 - bw / 2 - 26;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; let sz = 58; ctx.font = `900 ${sz}px "Baloo 2", "DK Deva", sans-serif`; while (ctx.measureText(f.handle).width > w - bw - h - 50 && sz > 24) { sz -= 1; ctx.font = `900 ${sz}px "Baloo 2", "DK Deva", sans-serif`; } ctx.fillStyle = '#4a120c'; ctx.fillText(f.handle, -w / 2 + h + 6, 4);
  ctx.translate(bx, 0); ctx.scale(1 - tap * 0.1, 1 - tap * 0.1); ctx.fillStyle = on ? '#2f7d3b' : '#d9480f'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill(); ctx.textAlign = 'center'; ctx.font = '900 46px "Baloo 2", "DK Deva", sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('FOLLOW', 0, 4);
  ctx.restore(); ctx.globalAlpha = 1;
}

// a comment box under the follow pill: slides in at c.at, c.text types itself from c.typeAt, then the send arrow lights up
function drawCommentBar(ctx, c, t, y) {
  const S = ctx.getTransform().a, k = ease.out(clamp((t - c.at) / 0.35, 0, 1)); if (k <= 0) return; const w = 760, h = 104, seg = [...new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(c.text)].map((q) => q.segment), n = Math.round(seg.length * clamp((t - c.typeAt) / 0.75, 0, 1)), full = n === seg.length;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y + (1 - k) * 50); ctx.shadowColor = 'rgba(30,5,0,0.45)'; ctx.shadowBlur = 22 * S; ctx.shadowOffsetY = 6 * S; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 4; ctx.strokeStyle = '#e59a1f'; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `${n ? 900 : 700} ${n ? 54 : 46}px "DK Deva", "Baloo 2", sans-serif`; ctx.fillStyle = n ? '#b3141f' : '#8a6a52'; const txt = n ? seg.slice(0, n).join('') : 'कमेंट में लिखो…'; ctx.fillText(txt, -w / 2 + 48, 5); if (!full && Math.sin(t * 9) > -0.3) { ctx.fillStyle = '#b3141f'; ctx.fillRect(-w / 2 + 52 + (n ? ctx.measureText(txt).width : -12), -26, 4, 52); }
  const p = full ? 1 + 0.16 * Math.exp(-Math.max(0, t - c.typeAt - 0.75) * 7) : 1; ctx.translate(w / 2 - 54, 0); ctx.scale(p, p); ctx.fillStyle = full ? '#d9480f' : '#e8cfae'; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-15, -17); ctx.lineTo(21, 0); ctx.lineTo(-15, 17); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- dharam.gita.gyan verse card: the shloka, its source and a one-line meaning, flute-quiet, petals drifting ----------
function drawVerseCard(ctx, p, lt, t, S) {
  const v = (p.hud && p.hud.verse) || {};
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a0f12'); g.addColorStop(0.55, '#8a2a14'); g.addColorStop(1, '#d9480f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const gl = ctx.createRadialGradient(W / 2, 760, 40, W / 2, 760, 900); gl.addColorStop(0, `rgba(255,214,120,${0.55 + 0.08 * Math.sin(t * 1.6)})`); gl.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(t * 0.04); ctx.strokeStyle = 'rgba(255,214,120,0.16)'; ctx.lineWidth = 6; for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(1100, 0); ctx.stroke(); } ctx.restore();
  for (let i = 0; i < 26; i++) { const x = (i * 211 + t * (24 + (i % 5) * 9)) % (W + 200) - 100, y = ((i * 397 + t * (50 + (i % 4) * 18)) % (H + 200)) - 100; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.8 + (i % 3) * 0.4) + i); ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, 7); ctx.fillStyle = i % 3 ? '#ffb000' : '#f28c28'; ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore(); }
  ctx.globalAlpha = 1;
  const a = clamp(lt / 0.6, 0, 1);
  const FONTD = '"DK Deva", "Baloo 2", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const line = (txt, y, size, col, w = 900, ow = 0) => { let sz = size; ctx.font = `${w} ${sz}px ${FONTD}`; while (ctx.measureText(txt).width > 900 && sz > 20) { sz *= 0.95; ctx.font = `${w} ${sz}px ${FONTD}`; }
    if (ow) { ctx.lineWidth = ow; ctx.strokeStyle = '#3a0d0a'; ctx.strokeText(txt, W / 2, y); } ctx.fillStyle = col; ctx.fillText(txt, W / 2, y); };
  ctx.globalAlpha = a;
  line('ॐ', 330, 150, '#ffd24a', 900);
  line(v.title || '', 480, 54, '#ffe9a8', 900, 8);
  (v.lines || []).forEach((l, i) => { ctx.globalAlpha = clamp((lt - 0.35 - i * 0.3) / 0.5, 0, 1); line(l, 700 + i * 125, 78, '#fff3d6', 900, 12); });
  ctx.globalAlpha = clamp((lt - 1.5) / 0.5, 0, 1); // the meaning, broken into lines that stay large enough to read
  { ctx.font = `700 50px ${FONTD}`; const rows = ['']; for (const w of String(v.meaning || '').split(' ')) { const q = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w; if (ctx.measureText(q).width > 900) rows.push(w); else rows[rows.length - 1] = q; } rows.forEach((r, i) => line(r, 1215 + i * 72, 50, '#ffd9b0', 700, 8)); }
  if (p.hud.follow) drawFollowPill(ctx, { ...p.hud.follow, from: Math.min(p.hud.follow.from, t - 1), y: 1480 }, t); // already on screen when the card arrives
  else { ctx.globalAlpha = clamp((lt - 2.2) / 0.5, 0, 1); line(v.handle || '', 1420, 48, '#ffc83d', 900, 8); }
  ctx.globalAlpha = 1;
}

// ---------- end sting: the series mascot pops up ----------
// End card v2 (Gyan ChorDas): the bulb is OFF, clicks ON with a flash ("gyan aaya"), the name, ONE ask, and a follow
// pill that gets tapped. Everything sits above the bottom 20% where the platforms draw their buttons. Short (~1.4 s).
function drawEndCard2(ctx, p, lt, t, S) {
  const hud = p.hud || {}, ink = p.series.ink;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const v2 = isV2(p);
  if (v2) endBackdrop(ctx, W, H);
  else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1640'); g.addColorStop(1, '#4a3591'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc((i * 211) % W, (i * 397) % 1500, 3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  const onAt = 0.32, on = clamp((lt - onAt) / 0.08, 0, 1);
  // the bulb pops in (off), then clicks on
  const k = ease.antic(clamp(lt / 0.3, 0, 1));
  ctx.save(); ctx.translate(W / 2, 700); ctx.scale(0.78 * (0.6 + 0.4 * k), 0.78 * (0.6 + 0.4 * k)); ctx.rotate(Math.sin(t * 3) * 0.04);
  if (on > 0) {
    const glow = on * (0.8 + 0.2 * Math.sin(t * 5));
    const gl = ctx.createRadialGradient(0, -60, 40, 0, -60, 620); gl.addColorStop(0, `rgba(255,230,120,${0.6 * glow})`); gl.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = gl; ctx.fillRect(-700, -760, 1400, 1400);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    const burst = 1 + 0.5 * Math.exp(-(lt - onAt) * 6);
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.38, r0 = (330 + Math.sin(t * 6 + i) * 12) * burst; ctx.globalAlpha = glow; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, -60 + Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + 90), -60 + Math.sin(a) * (r0 + 90)); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.beginPath(); ctx.moveTo(-120, 170); ctx.bezierCurveTo(-130, 80, -260, 20, -260, -100); ctx.arc(0, -100, 260, Math.PI, 0); ctx.bezierCurveTo(260, 20, 130, 80, 120, 170); ctx.closePath();
  ctx.fillStyle = on > 0.5 ? '#ffe066' : '#c9ced6'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = ink; ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); roundRect(ctx, -125 + i * 6, 175 + i * 52, 250 - i * 12, 48, 18); ctx.fillStyle = '#adb5bd'; ctx.fill(); ctx.lineWidth = 10; ctx.stroke(); }
  // face: sleepy while off, wide awake when on
  for (const sd of [-1, 1]) {
    if (on < 0.5) { ctx.strokeStyle = '#1b1320'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(sd * 85, -110, 40, 0.2, Math.PI - 0.2); ctx.stroke(); continue; }
    const bl = (t % 3) < 0.12;
    ctx.beginPath(); ctx.ellipse(sd * 85, -110, 50, bl ? 6 : 66, 0, 0, 7); ctx.fillStyle = '#1b1320'; ctx.fill();
    if (!bl) { ctx.beginPath(); ctx.arc(sd * 85 + 15, -138, 15, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
  }
  ctx.strokeStyle = ink; ctx.lineWidth = 12; ctx.beginPath();
  if (on < 0.5) { ctx.moveTo(-40, 10); ctx.lineTo(40, 10); } else ctx.arc(0, -10, 70, 0.2, Math.PI - 0.2);
  ctx.stroke();
  if (on > 0.5) { ctx.fillStyle = 'rgba(255,120,120,0.45)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 150, -30, 34, 20, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
  // the click flash
  if (!v2 && lt > onAt && lt < onAt + 0.25) { ctx.globalAlpha = 0.7 * (1 - (lt - onAt) / 0.25); ctx.fillStyle = '#fffbe0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // name, one ask, follow pill (all above 75% of the height)
  const txt = (s, y, size, fill, a) => { ctx.globalAlpha = a; ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(s, W / 2, y); ctx.fillStyle = fill; ctx.fillText(s, W / 2, y); ctx.globalAlpha = 1; };
  txt(hud.series || 'Gyan ChorDas', 1085, 96, '#ffd23f', clamp((lt - 0.38) / 0.2, 0, 1));
  if (hud.ask) txt(hud.ask, 1195, 60, '#ffffff', clamp((lt - 0.5) / 0.2, 0, 1));
  if (hud.handle && v2) endButton(ctx, hud, lt, 1330);
  else if (hud.handle) {
    const a = clamp((lt - 0.6) / 0.2, 0, 1), tapped = lt > 1.0;
    ctx.globalAlpha = a; ctx.font = `900 58px ${FONT}`;
    const label = tapped ? `✓ Following ${hud.handle}` : `+ Follow ${hud.handle}`;
    const w = ctx.measureText(label).width + 100, y = 1310, sq = lt > 0.95 && lt < 1.05 ? 0.94 : 1;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(sq, sq);
    roundRect(ctx, -w / 2, -52, w, 104, 52); ctx.fillStyle = tapped ? '#2bb673' : '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = tapped ? '#ffffff' : '#1f1a2e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3);
    ctx.restore();
    // a finger comes in and taps the pill
    const fk = clamp((lt - 0.7) / 0.3, 0, 1), back = clamp((lt - 1.15) / 0.3, 0, 1);
    if (fk > 0 && back < 1) {
      const fx = W / 2 + 140 + (1 - ease.out(fk)) * 300 + back * 300, fy = y + 30 + (1 - ease.out(fk)) * 300 + back * 300;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.5);
      ctx.fillStyle = '#e0a07a'; ctx.strokeStyle = ink; ctx.lineWidth = 8;
      ctx.beginPath(); roundRect(ctx, -32, -10, 64, 190, 30); ctx.fill(); ctx.stroke();
      ctx.beginPath(); roundRect(ctx, -60, 110, 120, 140, 40); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

function drawMascot(ctx, p, lt, t, S) {
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1f5e'); g.addColorStop(1, '#5b3fa0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc((i * 211) % W, (i * 397) % H, 3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  const k = ease.antic(clamp(lt / 0.5, 0, 1));
  ctx.translate(W / 2, 900 + (1 - k) * 700); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.rotate(Math.sin(t * 3) * 0.05);
  const ink = p.series.ink;
  if (p.hud?.mascot === 'bulb') { // Gyan ChorDas: a light bulb with a face
    const glow = 0.75 + 0.25 * Math.sin(t * 5);
    const gl = ctx.createRadialGradient(0, -60, 40, 0, -60, 520); gl.addColorStop(0, `rgba(255,230,120,${0.55 * glow})`); gl.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = gl; ctx.fillRect(-600, -640, 1200, 1200);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.38, r0 = 330 + Math.sin(t * 6 + i) * 12; ctx.globalAlpha = glow; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, -60 + Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + 90), -60 + Math.sin(a) * (r0 + 90)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(-120, 170); ctx.bezierCurveTo(-130, 80, -260, 20, -260, -100); ctx.arc(0, -100, 260, Math.PI, 0); ctx.bezierCurveTo(260, 20, 130, 80, 120, 170); ctx.closePath();
    ctx.fillStyle = '#ffe066'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = ink; ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); roundRect(ctx, -125 + i * 6, 175 + i * 52, 250 - i * 12, 48, 18); ctx.fillStyle = '#adb5bd'; ctx.fill(); ctx.lineWidth = 10; ctx.stroke(); }
    const bl = (t % 3) < 0.12;
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sd * 85, -110, 46, bl ? 6 : 60, 0, 0, 7); ctx.fillStyle = '#1b1320'; ctx.fill();
      if (!bl) { ctx.beginPath(); ctx.arc(sd * 85 + 14, -135, 14, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, -10, 60, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,120,0.45)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 150, -30, 34, 20, 0, 0, 7); ctx.fill(); }
  } else for (const sd of [-1, 1]) {
    ctx.strokeStyle = ink; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(sd * 90, -220); ctx.quadraticCurveTo(sd * 140, -340, sd * 120 + Math.sin(t * 6 + sd) * 20, -400); ctx.stroke();
    ctx.beginPath(); ctx.arc(sd * 120 + Math.sin(t * 6 + sd) * 20, -410, 34, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  }
  if (p.hud?.mascot !== 'bulb') {
    ctx.beginPath(); ctx.ellipse(0, 0, 270, 250, 0, 0, 7); ctx.fillStyle = '#7ee08a'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = ink; ctx.stroke();
    const bl = (t % 3) < 0.12;
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sd * 95, -20, 62, bl ? 6 : 80, 0, 0, 7); ctx.fillStyle = '#1b1320'; ctx.fill();
      if (!bl) { ctx.beginPath(); ctx.arc(sd * 95 + 18, -50, 18, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 90, 70, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.globalAlpha = clamp((lt - 0.3) / 0.3, 0, 1);
  ctx.font = `900 92px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 18; ctx.strokeStyle = '#000'; ctx.strokeText(p.hud?.series || 'Agyani Paheli', W / 2, 1380);
  ctx.fillStyle = p.hud?.mascot === 'bulb' ? '#ffd23f' : '#7ee08a'; ctx.fillText(p.hud?.series || 'Agyani Paheli', W / 2, 1380);
  if (p.hud?.handle) { // the channel's Instagram handle under the name, in a pill
    ctx.globalAlpha = clamp((lt - 0.55) / 0.3, 0, 1);
    ctx.font = `900 64px ${FONT}`; const hw = ctx.measureText(p.hud.handle).width + 90;
    roundRect(ctx, W / 2 - hw / 2, 1470, hw, 100, 50); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#1f1a2e'; ctx.fillText(p.hud.handle, W / 2, 1524);
  }
  ctx.globalAlpha = 1;
}

// ---------- series HUD: tag, goal, smoke meter, answer options, big cards ----------
export function drawHud(ctx, p, t, minimal = false) {
  const hud = p.hud;
  if (!hud) return;
  if (minimal) return;
  ctx.save();
  const alien = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#7ee08a'; ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x - r * 0.35, y, r * 0.22, 0, 7); ctx.arc(x + r * 0.35, y, r * 0.22, 0, 7); ctx.fill(); };
  const bulb = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.8, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.fillStyle = '#adb5bd'; ctx.fillRect(x - r * 0.35, y + r * 0.45, r * 0.7, r * 0.45); };
  const tagIcon = hud.tagIcon === 'none' ? null : hud.tagIcon === 'bulb' ? bulb : alien;
  if (hud.tag) pill(ctx, 40, 110, hud.tag, { size: 36, icon: tagIcon });
  if (hud.objective && t >= hud.objective.from) {
    const k = ease.out(clamp((t - hud.objective.from) / 0.3, 0, 1));
    ctx.globalAlpha = k; pill(ctx, 40 - (1 - k) * 60, 190, hud.objective.text, { size: 32, bg: 'rgba(42,157,143,0.92)' }); ctx.globalAlpha = 1;
  }
  const m = meterAt(p, t);
  if (hud.meter && t >= hud.meter.keys[0][0]) {
    const label = `${hud.meter.label} ${Math.round(m / 5) * 5}%`;
    const bad = hud.meter.good ? m <= 30 : m > 60, fine = hud.meter.good && m > 60; // good: a full meter is good news (oxygen)
    const pulse = bad ? 1 + 0.05 * Math.sin(t * 10) : 1;
    ctx.save(); ctx.translate(1040, 110); ctx.scale(pulse, pulse);
    pill(ctx, 0, 0, label, { size: 42, align: 'right', bg: bad ? 'rgba(214,40,57,0.92)' : fine ? 'rgba(43,182,115,0.95)' : 'rgba(15,12,30,0.8)' });
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(700, 160, 340, 14);
    ctx.fillStyle = bad ? '#ff4d4d' : fine ? '#7ee08a' : '#ced4da'; ctx.fillRect(700, 160, 340 * m / 100, 14);
  }
  (hud.options || []).forEach((o, i) => {
    if (t < o.at) return;
    const k = ease.antic(clamp((t - o.at) / 0.35, 0, 1));
    const hi = (o.hi || []).some(([a, b]) => t >= a && t < b);
    ctx.save(); ctx.translate(W / 2, 1320 + i * 92); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.globalAlpha = clamp(k, 0, 1);
    const pw = pill(ctx, 0, 0, o.text, { size: 44, align: 'center', bg: hi ? 'rgba(255,210,63,0.98)' : 'rgba(255,255,255,0.95)', fg: '#1f1a2e',
      icon: (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, 7); ctx.fillStyle = hi ? '#1f1a2e' : '#ffd23f'; ctx.fill(); ctx.fillStyle = hi ? '#ffd23f' : '#1f1a2e'; ctx.font = `900 ${r * 1.5}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.n), x, y + 2); ctx.font = `900 44px ${FONT}`; } });
    ctx.restore();
    if (o.mark && t >= o.mark.at) { // answer reveal: ✓ / ✗ drawn as shapes (no emoji font needed)
      const k2 = ease.antic(clamp((t - o.mark.at) / 0.3, 0, 1));
      ctx.save(); ctx.translate(W / 2 + pw / 2 + 48, 1320 + i * 92); ctx.scale(k2, k2);
      ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fillStyle = o.mark.ok ? '#2bb673' : '#e63946'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
      if (o.mark.ok) { ctx.moveTo(-15, 0); ctx.lineTo(-4, 12); ctx.lineTo(16, -12); } else { ctx.moveTo(-12, -12); ctx.lineTo(12, 12); ctx.moveTo(12, -12); ctx.lineTo(-12, 12); }
      ctx.stroke(); ctx.restore();
    }
  });
  if (hud.follow && t >= hud.follow.from && t < (hud.follow.to ?? 1e9)) drawFollowPill(ctx, hud.follow, t);
  if (hud.followMid && t >= hud.followMid.from && t < hud.followMid.to) { const o = clamp((hud.followMid.to - t) / 0.35, 0, 1); ctx.save(); ctx.translate(0, (1 - o) * (1 - o) * 520); drawFollowPill(ctx, hud.followMid, t); if (hud.followMid.comment) drawCommentBar(ctx, hud.followMid.comment, t, (hud.followMid.y || 1400) + 142); ctx.restore(); } // a second pill in the middle of the story (dk-12): slides down when its time is over
  if (hud.chip && t >= hud.chip.from && t < hud.chip.to) { // small reminder under the meter, no voice
    const k = ease.out(clamp((t - hud.chip.from) / 0.3, 0, 1)) * clamp((hud.chip.to - t) / 0.2, 0, 1); ctx.globalAlpha = k;
    pill(ctx, 1040 + (1 - k) * 80, 232, hud.chip.text, { size: 28, align: 'right', bg: 'rgba(217,72,15,0.92)' }); ctx.globalAlpha = 1; }
  for (const c of hud.cards || []) {
    if (t < c.from || t >= c.to) continue;
    const k = ease.antic(clamp((t - c.from) / 0.35, 0, 1));
    const out = clamp((c.to - t) / 0.2, 0, 1) * (c.blink && Math.sin(t * 12) < -0.3 ? 0.25 : 1);
    ctx.save(); ctx.translate(c.x || W / 2, c.y || 330); ctx.scale(k, k); ctx.globalAlpha = out;
    ctx.font = `900 ${c.size || 78}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    (c.lines || [c.text]).forEach((ln, i, arr) => {
      const y = (i - (arr.length - 1) / 2) * (c.size || 78) * (c.lead || 1.1);
      ctx.lineWidth = 20; ctx.strokeStyle = c.stroke || '#000'; ctx.strokeText(ln, 0, y);
      if (c.glow) { ctx.save(); ctx.shadowColor = c.glowColor || '#ffe27a'; ctx.shadowBlur = 40 + 14 * Math.sin(t * 4 + i); ctx.fillStyle = '#fff3b0'; ctx.fillText(ln, 0, y); ctx.fillText(ln, 0, y); ctx.restore(); }
      ctx.fillStyle = i === arr.length - 1 && c.accent ? c.accent : (c.glow ? '#fff3b0' : '#fff'); ctx.fillText(ln, 0, y);
    });
    if (c.bar) { // a loading bar under the text that fills from bar[0] to bar[1] (debit in progress)
      const y = (c.lines || [1]).length * (c.size || 78) * 0.55 + 22, bw = 640, f = clamp((t - c.bar[0]) / (c.bar[1] - c.bar[0]), 0, 1);
      roundRect(ctx, -bw / 2, y, bw, 34, 17); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke();
      roundRect(ctx, -bw / 2 + 6, y + 6, (bw - 12) * Math.max(0.04, f), 22, 11); ctx.fillStyle = c.accent || '#ff4d4d'; ctx.fill();
    }
    if (c.arrow) { // bouncing arrow under the text, pointing at the person below
      const y = (c.lines || [1]).length * (c.size || 78) * 0.55 + 16 + Math.abs(Math.sin(t * 6)) * 16; ctx.beginPath(); ctx.moveTo(-22, y); ctx.lineTo(22, y); ctx.lineTo(22, y + 40); ctx.lineTo(54, y + 40); ctx.lineTo(0, y + 96); ctx.lineTo(-54, y + 40); ctx.lineTo(-22, y + 40); ctx.closePath();
      ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.fillStyle = c.accent || '#ffd23f'; ctx.fill();
    }
    ctx.restore();
  }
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
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, hh); resetEmissive(b);
  draw(b, (ctx.canvas.width / W) / factor);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore(); coverEmissive(ctx, c); // lamps in the soft layer still glow
}

// ---------- whip-pan: directional smear of a rendered frame (src) onto ctx; amt 0..1 ----------
let whipTmp = null;
function whipSmear(ctx, src, amt, dir, t) {
  const cw = ctx.canvas.width, chh = ctx.canvas.height;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(src, 0, 0);
  const N = 16, span = cw * 0.55 * amt;
  if (span > 2) {
    for (let i = 1; i < N; i++) { // running average of N shifted copies = uniform horizontal blur
      ctx.globalAlpha = 1 / (i + 1);
      const off = ((i / (N - 1)) - 0.5) * span * dir;
      ctx.drawImage(src, off, 0);
    }
    // a little vertical stretch gives the speed feel; light streaks on top
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 9; i++) {
      const y = hash(i * 5 + 1) * chh, hh = (3 + hash(i * 3 + 2) * 10) * (cw / W), x = ((hash(i + 7) + t * 3 * dir) % 1 + 1) % 1;
      const len = cw * (0.35 + hash(i * 11) * 0.5) * amt;
      const g = ctx.createLinearGradient(x * cw - len * dir, 0, x * cw, 0);
      g.addColorStop(0, 'rgba(255,230,170,0)'); g.addColorStop(1, `rgba(255,236,190,${0.35 * amt})`);
      ctx.fillStyle = g; ctx.fillRect(Math.min(x * cw, x * cw - len * dir), y, len, hh);
    }
  }
  ctx.restore();
}

// ---------- colour grade: warm light / cool shade split, bloom, light shafts, dust, vignette ----------
// p.series.grade = { warm:'#ffb25a', cool:'#2a2f6b', bloom:0.3, shafts:0.1, dust:30, vignette:0.45, sat:1.08 }
// per-shot grade: sh.grade overrides the series grade; sh.gradeTo = {at, dur, ...values} ramps to new values (hex colours and numbers)
const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function gradeFor(base, sh, lt) {
  const a = { ...base, ...(sh.grade || {}) };
  if (!sh.gradeTo) return a;
  const k = ease.inOut(clamp((lt - (sh.gradeTo.at || 0)) / (sh.gradeTo.dur || 1), 0, 1)), out = { ...a };
  for (const key of Object.keys(sh.gradeTo)) {
    if (key === 'at' || key === 'dur') continue;
    const from = a[key], to = sh.gradeTo[key];
    if (typeof to === 'number') out[key] = lerp(from ?? 0, to, k);
    else if (typeof to === 'string' && to[0] === '#') { const A = hexRgb(from && from[0] === '#' ? from : to), B = hexRgb(to); out[key] = `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
  }
  return out;
}
let bloomC = null;
function colorGrade(ctx, g, t) {
  const cw = ctx.canvas.width, chh = ctx.canvas.height, S = cw / W;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (g.bloom) { // blurred, brightened copy added back with 'screen'
    const bw = Math.ceil(cw / 8), bh = Math.ceil(chh / 8);
    if (!bloomC || bloomC.width !== bw) bloomC = makeCanvas(bw, bh);
    const b = bloomC.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, bw, bh);
    b.filter = g.selective ? 'brightness(0.52) contrast(4.6) brightness(2) blur(2px)' : 'brightness(1.15) contrast(1.7) saturate(1.2) blur(2px)'; b.drawImage(ctx.canvas, 0, 0, bw, bh); b.filter = 'none'; // selective: only what is brighter than ~75 % glows
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = g.bloom; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bloomC, 0, 0, cw, chh);
  }
  ctx.globalAlpha = 1;
  if (g.warm) { // warm key light from the upper left
    const gr = ctx.createRadialGradient(cw * 0.25, chh * 0.18, 0, cw * 0.25, chh * 0.18, chh * 0.85);
    gr.addColorStop(0, g.warm); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = g.warmAmt ?? 0.85; ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, chh);
  }
  if (g.cool) { // cool shade pools in the lower right and the bottom
    const gr = ctx.createLinearGradient(cw * 0.2, chh * 0.45, cw * 0.9, chh);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, g.cool);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = g.coolAmt ?? 0.38; ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, chh);
  }
  if (g.shafts) { // slow light shafts slanting down from the top left
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i++) {
      const x0 = (0.05 + i * 0.22 + 0.03 * Math.sin(t * 0.3 + i)) * cw, wdt = (0.07 + 0.03 * i % 2) * cw;
      const gr = ctx.createLinearGradient(x0, 0, x0 + chh * 0.35, chh * 0.75);
      gr.addColorStop(0, `rgba(255,225,150,${g.shafts})`); gr.addColorStop(1, 'rgba(255,225,150,0)');
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 0.7 + i * 2); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + wdt, 0); ctx.lineTo(x0 + wdt + chh * 0.38, chh * 0.78); ctx.lineTo(x0 + chh * 0.3, chh * 0.78); ctx.closePath(); ctx.fill();
    }
  }
  if (g.dust) { // drifting golden motes
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < g.dust; i++) {
      const x = ((hash(i * 3 + 1) + t * (0.012 + hash(i) * 0.02) + 0.02 * Math.sin(t + i)) % 1 + 1) % 1, y = ((hash(i * 7 + 2) - t * (0.01 + hash(i + 4) * 0.02)) % 1 + 1) % 1;
      const r = (2 + hash(i * 5) * 4.5) * S;
      ctx.globalAlpha = (0.25 + 0.5 * hash(i * 9)) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7));
      ctx.fillStyle = '#ffe8b0'; ctx.beginPath(); ctx.arc(x * cw, y * chh, r, 0, 7); ctx.fill();
    }
  }
  if (g.vignette) {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const gr = ctx.createRadialGradient(cw / 2, chh / 2, chh * 0.3, cw / 2, chh / 2, chh * 0.78);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(30,8,10,${g.vignette})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, chh);
  }
  ctx.restore();
}

let scratch = null;
function scratchCanvas(w, h) {
  if (!scratch) scratch = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  return scratch;
}

function drawSceneV2(ctx, p, tl, cur, t, opts, info) {
  const tr = transitionAt(tl, t);
  if (!tr) return drawShot(ctx, p, tl, cur, t, opts, info);
  const cw = ctx.canvas.width, ch = ctx.canvas.height, S = cw / W, out = { heads: [] }, inn = { heads: [] };
  const sc = scratchCanvas(cw, ch);
  drawShot(ctx, p, tl, tl.shots[tr.j - 1], t, opts, out);
  drawShot(sc.getContext('2d'), p, tl, tl.shots[tr.j], t, opts, inn);
  const sx = tr.dir === 'left' ? -1 : tr.dir === 'right' ? 1 : 0, sy = tr.dir === 'up' ? -1 : 0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (tr.kind === 'slide') { // push: the new picture shoves the old one out, edge against edge
    const dx = Math.round(sx * tr.k * cw), dy = Math.round(sy * tr.k * ch);
    if (dx || dy) ctx.drawImage(ctx.canvas, dx, dy);
    ctx.drawImage(sc, dx - sx * cw, dy - sy * ch);
  } else { // wipe: a slanted edge uncovers the new picture, with a thin bright line on the seam
    const slant = cw * 0.16, e = sx < 0 ? cw + slant - tr.k * (cw + 2 * slant) : -slant + tr.k * (cw + 2 * slant), far = sx < 0 ? cw + slant * 2 : -slant * 2;
    ctx.save(); ctx.beginPath(); ctx.moveTo(e + slant, 0); ctx.lineTo(far, 0); ctx.lineTo(far, ch); ctx.lineTo(e - slant, ch); ctx.closePath(); ctx.clip(); ctx.drawImage(sc, 0, 0); ctx.restore();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 16 * S; ctx.beginPath(); ctx.moveTo(e + slant, 0); ctx.lineTo(e - slant, ch); ctx.stroke();
  }
  ctx.restore();
  info.heads = (t < tl.shots[tr.j].start ? out : inn).heads;
}

export function renderFrame(ctx, p, tl, t, opts = {}) {
  setFont(p.series.font); setWaterTheme(p.series.water);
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
  const wj = tl.shots.findIndex((x, j) => j > 0 && x.shot.wipe === 'whip' && Math.abs(t - x.start) < WHIP / 2);
  if (wj > 0) { // whip-pan: the picture smears sideways, the cut hides in the blur
    const wsh = tl.shots[wj], u = clamp((t - wsh.start) / WHIP + 0.5, 0, 1);
    const src = scratchCanvas(ctx.canvas.width, ctx.canvas.height), sctx = src.getContext('2d');
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    const inf2 = { heads: [] };
    drawShot(sctx, p, tl, u < 0.5 ? tl.shots[wj - 1] : wsh, t, opts, inf2);
    whipSmear(ctx, src, Math.pow(Math.sin(Math.PI * u), 1.3), wsh.shot.whipDir === 'right' ? -1 : 1, t);
    info.heads = inf2.heads;
  } else if (isV2(p)) { // one scene per pixel: hard cut, or two opaque pictures side by side while a slide / wipe runs
    drawSceneV2(ctx, p, tl, cur, t, opts, info);
  } else if (prev && t - cur.start < DISSOLVE / 2) {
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
  const curPlace = tl.shots.length ? tl.shots[shotAt(tl, t)].shot.place : '';
  if (p.series.grade && !['product', 'mascot', 'verse', 'dash'].includes(curPlace)) {
    const csh = tl.shots[shotAt(tl, t)], sh = csh.shot;
    colorGrade(ctx, sh.grade || sh.gradeTo ? { ...gradeFor(p.series.grade, sh, t - csh.start), selective: p.series.cinema !== false } : { ...p.series.grade, selective: p.series.cinema !== false }, t);
  }
  const cineNow = cinemaFor(p.series, tl.shots[shotAt(tl, t)].shot); if (cineNow) filmGrain(ctx, { t, amt: cineNow.grain, seed: 3 }); // last thing before titles, HUD and captions, which stay clean
  ctx.setTransform(S, 0, 0, S, 0, 0);
  // loop: from hud.loopAt the top bar replays from 0, so the last frame matches frame 0 (seamless replay)
  const hudT = p.hud?.loopAt !== undefined && t >= p.hud.loopAt ? t - p.hud.loopAt : t;
  if (isV2(p)) drawHudV2(ctx, p, t); else drawHud(ctx, p, hudT, ['product', 'mascot', 'verse'].includes(curPlace));
  if (opts.captions !== false) { if (isV2(p)) drawCaptionsV2(ctx, p, tl, t, (s) => captionColor(p, s)); else drawCaptions(ctx, p, tl, t); }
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
