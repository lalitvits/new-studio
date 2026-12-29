// Engine v2 (series.engine === 'v2'): timing, phases, rig idle and camera helpers. Pure functions of time, no drawing,
// so the preview, the checks (render/check_v2.mjs) and the cloud render agree. Projects without the flag never get here.
import { clamp, lerp, hash, strSeed } from '../util.js';

export const isV2 = (p) => p.series?.engine === 'v2';

// ---------- 9:16 safe zone (1080 x 1920): Reels / Shorts buttons and texts cover what is outside ----------
export const SAFE_TOP = 140, SAFE_BOTTOM = 280, SAFE_RIGHT = 120, SAFE_LEFT = 40;
export const SAFE = { x0: SAFE_LEFT, y0: SAFE_TOP, x1: 1080 - SAFE_RIGHT, y1: 1920 - SAFE_BOTTOM };

// ---------- easing ----------
export function cubicBezier(x1, y1, x2, y2) { // same curve as CSS cubic-bezier(); x is solved by bisection
  const f = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < x) lo = m; else hi = m; }
    return f(y1, y2, (lo + hi) / 2);
  };
}
export const snap = cubicBezier(0.22, 1, 0.36, 1);
// damped spring 0 → 1 (seconds since the start); small overshoot, settled after ~0.4 s
export const spring = (s, freq = 2.6, damp = 11) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(2 * Math.PI * freq * s));

// ---------- scene transitions: never two scenes blended, every pixel belongs to one scene ----------
export const TRANSITION = 0.2; // seconds (150-250 ms)
// shot.trans = 'zoom' (hard cut + quick spring settle, default) | 'slide-left' | 'slide-right' | 'slide-up' | 'wipe-left' | 'wipe-right' | 'cut'
export const transOf = (shot) => shot.trans || 'zoom';
export function transitionAt(tl, t) { // a moving transition is centred on the cut: {j, kind, dir, k 0..1}
  for (let j = 1; j < tl.shots.length; j++) {
    const [kind, dir] = transOf(tl.shots[j].shot).split('-');
    if (kind !== 'slide' && kind !== 'wipe') continue;
    const u = (t - tl.shots[j].start) / TRANSITION + 0.5;
    if (u > 0 && u < 1) return { j, kind, dir: dir || 'left', k: snap(u) };
  }
  return null;
}
export const cutZoom = (shot, lt) => (transOf(shot) === 'zoom' && lt >= 0 && lt < 0.45 ? 1 + 0.06 * (1 - spring(lt, 2.2, 14)) : 1);

// ---------- scenePhase: what the video is doing, and which overlays are mounted ----------
export const PHASE = Object.freeze({ HOOK: 'HOOK', QUIZ_EVAL: 'QUIZ_EVAL', REVEAL_CORRECT: 'REVEAL_CORRECT', EXTRA_TIP: 'EXTRA_TIP', SHOUTOUT: 'SHOUTOUT', CTA: 'CTA', OUTRO: 'OUTRO' });
const ALL = Object.values(PHASE), NOT_OUTRO = ALL.filter((x) => x !== PHASE.OUTRO);
export const MOUNTED_IN = {
  tag: NOT_OUTRO, meter: NOT_OUTRO, captions: NOT_OUTRO, headline: NOT_OUTRO,
  objective: [PHASE.HOOK, PHASE.QUIZ_EVAL, PHASE.REVEAL_CORRECT],
  quiz: [PHASE.QUIZ_EVAL, PHASE.REVEAL_CORRECT],
  follow: [PHASE.CTA],
};
// hud.phases = [{phase, from}], in time order; a phase lasts until the next one starts
export function phaseAt(p, t) {
  const L = p.hud?.phases || [];
  let i = 0;
  while (i + 1 < L.length && t >= L[i + 1].from) i++;
  return L[i] ? { name: L[i].phase, from: L[i].from, to: L[i + 1]?.from ?? Infinity } : { name: null, from: 0, to: Infinity };
}
export function mountWindow(p, ui) { // [from, to] while `ui` is mounted, or null
  const L = p.hud?.phases || [], on = MOUNTED_IN[ui];
  const a = L.findIndex((x) => on.includes(x.phase));
  if (a < 0) return null;
  let b = a;
  while (b + 1 < L.length && on.includes(L[b + 1].phase)) b++;
  return [L[a].from, L[b + 1]?.from ?? Infinity];
}
export const EXIT = 0.24; // seconds an overlay takes to slide out after its phases end
// 0 = unmounted, 1 = in place. In: spring from the start of the window. Out: snaps away right after its end.
export function mountK(p, ui, t, delay = 0) {
  const w = mountWindow(p, ui);
  if (w && phaseAt(p, w[1]).name === PHASE.OUTRO) w[1] -= EXIT + TRANSITION / 2; // gone before the end card starts to wipe in
  if (!w || t < w[0] || t >= w[1] + EXIT) return 0;
  if (t >= w[1]) return 1 - snap((t - w[1]) / EXIT);
  return w[0] <= 0 ? 1 : spring(t - w[0] - delay);
}

// ---------- meter: explicit targets {at, to}, never a straight line across the whole video ----------
export const METER_EASE = 0.6;
export function meterValue(meter, t) {
  let v = meter.targets[0].to;
  for (const k of meter.targets.slice(1)) { if (t < k.at) break; v = lerp(v, k.to, snap((t - k.at) / METER_EASE)); }
  return v;
}
export const meterColor = (v) => (v >= 75 ? 'red' : v >= 40 ? 'amber' : 'green');
export function meterAlert(meter, t) { // 1 → 0 right after the value was pushed UP (a wrong answer), with a sideways shake in px
  let hit = null;
  meter.targets.forEach((k, i) => { if (i && k.to > meter.targets[i - 1].to && t >= k.at) hit = k.at; });
  const d = hit === null ? Infinity : t - hit;
  return d > 0.9 ? { k: 0, dx: 0 } : { k: Math.exp(-3.2 * d), dx: 16 * Math.exp(-5.5 * d) * Math.sin(2 * Math.PI * 9 * d) };
}

// ---------- rig: breathing, blinking, 3-state mouth (any character) ----------
const BLINK = 0.17;
export function idleRig(ch, t) {
  const seed = strSeed(ch.id || ch.name), ph = hash(seed + 5) * 6.28, w = 1.75 + hash(seed + 8) * 0.5, s = Math.sin(t * w + ph);
  // blink n is at 4n + (0..1) s, seeded: the gap between two blinks is always 3-5 s
  const T = t + hash(seed + 2) * 4, n = Math.floor(T / 4), d = T - (n * 4 + hash(seed + n * 13.7));
  const blink = d < 0 || d > BLINK ? 0 : d < 0.05 ? d / 0.05 : d < 0.1 ? 1 : 1 - (d - 0.1) / (BLINK - 0.1);
  return { bodyY: -2 * s, bodyScaleY: 1 + 0.01 * s, blink };
}
export const MOUTH = { closed: 0, half: 0.45, open: 1 };
export const mouthState = (amp) => (amp < 0.14 ? MOUTH.closed : amp < 0.5 ? MOUTH.half : MOUTH.open);
export const mouthClock = (t) => Math.floor(t * 15 + 1e-6) / 15; // a mouth shape holds for 2 frames, so it reads and never flickers

// ---------- camera wrapper around every scene ----------
export const PUSH_IN = 0.035, SHAKE_PX = 6;
export function cameraWrap(p, entry, t) {
  const lt = t - entry.start, u = clamp(lt / Math.max(0.5, entry.dur), 0, 1);
  let x = 0, y = 0;
  for (const o of p.hud?.options || []) { // damped shake on each wrong-answer buzzer
    if (!o.mark || o.mark.ok) continue;
    const d = t - o.mark.at;
    if (d < 0 || d > 0.7) continue;
    const a = SHAKE_PX * Math.exp(-5 * d);
    x += a * Math.cos(2 * Math.PI * 11 * d); y += a * 0.5 * Math.sin(2 * Math.PI * 13 * d);
  }
  return { zoom: (1 + PUSH_IN * u) * cutZoom(entry.shot, lt), x, y };
}
