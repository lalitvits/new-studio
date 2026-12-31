// HUD of engine v2: every overlay asks the phase machine (motion.js) whether it is mounted. No timers of its own, no reserved
// empty slots, everything inside the safe zone.
import { pill, roundRect, FONT } from './props.js';
import { pointerHand } from './grip.js';
import { clamp } from '../util.js';
import { TRANSITION, SAFE, spring, snap, mountK, mountWindow, phaseAt, EXIT, meterValue, meterColor, meterAlert } from './motion.js';

const CX = 520, INK = '#1f1a2e';
const METER_BG = { red: ['rgba(214,40,57,0.96)', '#fff', '#ff4d4d'], amber: ['rgba(255,159,28,0.97)', INK, '#ff9f1c'], green: ['rgba(43,182,115,0.96)', '#fff', '#5fe08f'] };
export const CARDS_Y = 1320, CARD_GAP = 92, CARD_H = 72;
export const CAPTION_Y = { withCards: 1190, alone: 1400 };
// one place per caption chunk (it never slides while being read): high if the quiz cards are up at any moment of the chunk
export function captionY(p, chunk) {
  const w = mountWindow(p, 'quiz');
  return w && chunk.start < w[1] + EXIT && chunk.end > w[0] + 0.02 ? CAPTION_Y.withCards : CAPTION_Y.alone;
}

const bulbIcon = (ctx) => (x, y, r) => { ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.8, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.fillStyle = '#adb5bd'; ctx.fillRect(x - r * 0.35, y + r * 0.45, r * 0.7, r * 0.45); };

function drawMeter(ctx, p, t) {
  const m = p.hud.meter, k = mountK(p, 'meter', t);
  if (!m || k <= 0) return;
  const v = Math.round(meterValue(m, t)), [bg, fg, bar] = METER_BG[meterColor(v)], al = meterAlert(m, t);
  const right = SAFE.x1 - 18, y = SAFE.y0 + 40, w = 340;
  ctx.save(); ctx.translate(right + al.dx, y - (1 - k) * 320); ctx.scale(1 + 0.05 * al.k, 1 + 0.05 * al.k);
  if (al.k > 0.02) { ctx.shadowColor = `rgba(255,40,50,${al.k})`; ctx.shadowBlur = 46; }
  pill(ctx, 0, 0, `${m.label} ${v}%`, { size: 40, align: 'right', bg, fg });
  ctx.shadowColor = 'transparent';
  roundRect(ctx, -w, 44, w, 14, 7); ctx.fillStyle = 'rgba(20,12,34,0.45)'; ctx.fill();
  roundRect(ctx, -w, 44, Math.max(14, w * v / 100), 14, 7); ctx.fillStyle = bar; ctx.fill();
  ctx.restore();
}

function badge(ctx, x, y, state, k) { // state: null = not answered yet, true = right, false = wrong
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fillStyle = state === null ? '#e4e6ee' : state ? '#2bb673' : '#e63946'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = state === null ? '#8a8fa3' : '#000'; ctx.stroke();
  if (state === null) { ctx.fillStyle = '#6b7086'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 3); } else {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
    if (state) { ctx.moveTo(-15, 0); ctx.lineTo(-4, 12); ctx.lineTo(16, -12); } else { ctx.moveTo(-12, -12); ctx.lineTo(12, 12); ctx.moveTo(12, -12); ctx.lineTo(-12, 12); }
    ctx.stroke();
  }
  ctx.restore();
}

function drawQuizCards(ctx, p, t) { // all cards mount together, neutral; each badge flips when its answer is spoken
  const opts = p.hud.options || [], win = mountWindow(p, 'quiz');
  if (!opts.length || !win || mountK(p, 'quiz', t) <= 0) return;
  ctx.font = `900 42px ${FONT}`;
  const w = Math.max(...opts.map((o) => ctx.measureText(o.text).width)) + 160, leaving = t >= win[1];
  opts.forEach((o, i) => {
    const k = o.at === undefined || leaving ? mountK(p, 'quiz', t, i * 0.035) : t < o.at ? 0 : spring(t - o.at); // o.at: a Part 1 card comes in when its adviser speaks
    if (k <= 0) return;
    const y = CARDS_Y + i * CARD_GAP, marked = o.mark && t >= o.mark.at, hi = (o.hi || []).some(([a, b]) => t >= a && t < b);
    const pop = marked ? spring(t - o.mark.at) : 0, focus = hi ? 1 + 0.03 * spring(t - o.hi.find(([a, b]) => t >= a && t < b)[0]) : 1;
    ctx.save();
    ctx.translate(CX - 6 - (leaving ? (1 - k) * 1100 : 0), y + (leaving ? 0 : (1 - k) * 90)); ctx.scale(focus * (leaving ? 1 : 0.7 + 0.3 * k), focus * (leaving ? 1 : 0.7 + 0.3 * k));
    if (!leaving) ctx.globalAlpha = clamp(k * 2.5, 0, 1);
    roundRect(ctx, -w / 2, -CARD_H / 2, w, CARD_H, CARD_H / 2);
    ctx.fillStyle = hi ? '#ffd23f' : !marked ? '#ffffff' : o.mark.ok ? '#dff7e7' : '#ffe4e4'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 22, 0, 7); ctx.fillStyle = hi ? INK : '#ffd23f'; ctx.fill();
    ctx.fillStyle = hi ? '#ffd23f' : INK; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.n), -w / 2 + 40, 3);
    ctx.fillStyle = INK; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(o.text, -w / 2 + 76, 3);
    badge(ctx, w / 2 - 4, 0, marked ? !!o.mark.ok : null, marked ? 0.4 + 0.6 * pop : 1);
    ctx.restore();
  });
}

export function followButton(ctx, x, y, handle, { following = false, scale = 1, size = 52, tapped = -1 } = {}) { // tapped: seconds since the tap
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.font = `900 ${size}px ${FONT}`;
  const label = `${following ? '✓ Following' : '+ Follow'} ${handle}`, w = ctx.measureText(label).width + size * 1.6, h = size * 1.9;
  ripple(ctx, 0, 0, w, h, tapped);
  roundRect(ctx, -w / 2, -h / 2 + 9, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  roundRect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = following ? '#2bb673' : '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.stroke();
  ctx.fillStyle = following ? '#fff' : INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3);
  ctx.restore();
  return { w, h };
}
function ripple(ctx, x, y, w, h, d) { // tap ring in the shape of the button, drawn behind it: the label stays readable
  if (d < 0 || d > 0.45) return;
  const u = d / 0.45, g = 60 * snap(u);
  ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 14 * (1 - u); roundRect(ctx, x - w / 2 - g, y - h / 2 - g, w + 2 * g, h + 2 * g, h / 2 + g); ctx.stroke(); ctx.restore();
}

function drawFollowCta(ctx, p, t) { // bouncing arrow whose tip lands on the real button right below it
  const f = p.hud.followCta, own = f?.from !== undefined, win = own ? [f.from, Infinity] : mountWindow(p, 'follow'); // from = its own start, e.g. a follow ask in the middle of the quiz
  if (!f || !win || t < win[0] || (f.to !== undefined && t >= f.to)) return;
  const k = (own ? spring(t - f.from) : mountK(p, 'follow', t)) * (f.to === undefined ? 1 : snap(clamp((f.to - t) / 0.12, 0, 1)));
  if (k <= 0) return;
  const lt = t - win[0], b = Math.abs(Math.sin(lt * 5.2)), y = f.y, press = f.tapAt !== undefined ? Math.max(0, 1 - Math.abs(t - f.tapAt - 0.09) / 0.09) : 0;
  ctx.save(); ctx.translate(CX, 0); ctx.translate(0, y); ctx.scale(k, k); ctx.translate(0, -y); // pops in place: never travels over the headline
  const { h } = followButton(ctx, 0, y, p.hud.handle, { scale: (1 + 0.035 * (1 - b)) * (1 - 0.08 * press), size: f.size || 56, tapped: f.tapAt === undefined ? -1 : t - f.tapAt - 0.09 });
  ctx.translate(0, y - h / 2 - 14 - b * 26); downArrow(ctx);
  ctx.restore();
}
function downArrow(ctx) { // tip at 0,0
  ctx.beginPath(); ctx.moveTo(-24, -100); ctx.lineTo(24, -100); ctx.lineTo(24, -56); ctx.lineTo(58, -56); ctx.lineTo(0, 0); ctx.lineTo(-58, -56); ctx.lineTo(-24, -56); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.fillStyle = '#7ee08a'; ctx.fill();
}

function drawHeadlines(ctx, p, t) {
  if (!mountK(p, 'headline', t)) return;
  for (const c of p.hud.cards || []) {
    const to = Math.min(c.to, phaseAt(p, Math.max(0, c.from)).to) - TRANSITION / 2; // gone when the next scene starts to come in
    if (t < c.from || t >= to) continue;
    const beat = c.pulse ? 1 + 0.07 * Math.max(0, Math.sin((t - c.from) * 9)) : 1, k = Math.min(c.pulse ? 1.07 : 9, (c.from <= 0 ? 1 : spring(t - c.from, 2.6, 14)) * beat), out = snap(clamp((to - t) / 0.12, 0, 1)), size = c.size || 78, lines = c.lines || [c.text];
    ctx.font = `900 ${size}px ${FONT}`; const fit = Math.min(1, 800 / Math.max(...lines.map((ln) => ctx.measureText(ln).width))); // room for the outline and the spring overshoot
    ctx.save(); ctx.translate(CX, c.y || 400); ctx.scale(k * out * fit, k * out * fit); // pops out instead of fading: never half-transparent
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    lines.forEach((ln, i) => { const y = (i - (lines.length - 1) / 2) * size * 1.1; ctx.lineWidth = 20; ctx.strokeStyle = '#000'; ctx.strokeText(ln, 0, y); ctx.fillStyle = i === lines.length - 1 && c.accent ? c.accent : '#fff'; ctx.fillText(ln, 0, y); });
    if (c.arrow) { ctx.translate(0, lines.length * size * 0.55 + 118 + Math.abs(Math.sin((t - c.from) * 5.2)) * 24); downArrow(ctx); }
    ctx.restore();
  }
}

export function drawHudV2(ctx, p, t) {
  const hud = p.hud; if (!hud) return;
  ctx.save();
  const tg = mountK(p, 'tag', t), ob = mountK(p, 'objective', t);
  if (hud.tag && tg > 0) pill(ctx, SAFE.x0, SAFE.y0 + 34 - (1 - tg) * 320, hud.tag, { size: 35, icon: hud.tagIcon === 'none' ? null : bulbIcon(ctx) });
  if (hud.objective && ob > 0) pill(ctx, SAFE.x0 - (1 - ob) * 620, SAFE.y0 + 104, hud.objective.text, { size: 32, bg: 'rgba(42,157,143,0.95)' });
  drawMeter(ctx, p, t); drawQuizCards(ctx, p, t); drawHeadlines(ctx, p, t); drawFollowCta(ctx, p, t);
  ctx.restore();
}

// ---------- captions: 2-3 words, the spoken one in colour with a small spring pop. No underline, no other geometry. ----------
export function drawCaptionsV2(ctx, p, tl, t, base) {
  if (!mountK(p, 'captions', t)) return;
  const chunk = tl.captions.filter((c) => c.start <= t && t < c.end).pop();
  if (!chunk) return;
  const size = 84, gap = 28, hi = base(chunk.speaker).toLowerCase() === '#ffffff' ? '#ffd23f' : '#ffffff';
  ctx.font = `900 ${size}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const words = chunk.words.map((w) => w.text.replace(/["“”]/g, '')), widths = words.map((w) => ctx.measureText(w).width), total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const maxW = 2 * (SAFE.x1 - CX) - 30, s = Math.min(1, maxW / total) * (0.92 + 0.08 * snap((t - chunk.start) / 0.14));
  ctx.save(); ctx.translate(CX, captionY(p, chunk)); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.95)';
  let x = -total / 2; const items = chunk.words.map((w, i) => { const cx = x + widths[i] / 2; x += widths[i] + gap; return { i, cx, on: t >= w.t && (i === words.length - 1 || t < chunk.words[i + 1].t), said: t >= w.t, lt: t - w.t }; });
  for (const q of items.sort((a, b) => a.on - b.on)) { // the active word is drawn last, over its neighbours
    ctx.save(); ctx.translate(q.cx, 0); if (q.on) { const k = 1 + 0.08 * spring(q.lt, 3.2, 14); ctx.scale(k, k); }
    ctx.strokeText(words[q.i], 0, 0); ctx.fillStyle = q.on ? hi : base(chunk.speaker); ctx.globalAlpha = q.said ? 1 : 0.8; ctx.fillText(words[q.i], 0, 0); ctx.restore();
  }
  ctx.restore();
}

// ---------- end card parts (backdrop, button + hand); the bulb itself is drawn by drawEndCard2 ----------
export function endBackdrop(ctx, W, H) { // opaque: nothing of the last scene can show through
  const g = ctx.createRadialGradient(W / 2, 760, 60, W / 2, 860, 1180); g.addColorStop(0, '#6a4fc4'); g.addColorStop(0.45, '#3a2a80'); g.addColorStop(1, '#150e33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export const TAP = { inAt: 0.72, at: 1.12 }; // seconds into the end card: the hand comes in, the fingertip touches the button
export function endButton(ctx, hud, lt, y) {
  const k = spring(lt - 0.55); if (k <= 0) return;
  const x = 540, press = Math.max(0, 1 - Math.abs(lt - TAP.at - 0.05) / 0.09), following = lt >= TAP.at + 0.05;
  const pop = following ? 0.06 * Math.exp(-7 * (lt - TAP.at - 0.05)) * Math.sin(2 * Math.PI * 3 * (lt - TAP.at - 0.05)) : 0;
  followButton(ctx, x, y, hud.handle, { following, scale: k * (1 - 0.1 * press + pop), size: 50, tapped: lt - TAP.at - 0.05 });
  const tip = { x: x + 210, y: y + 20 };
  const u = snap((lt - TAP.inAt) / (TAP.at - TAP.inAt)); if (u <= 0) return;
  const lift = lt > TAP.at + 0.15 ? 14 * snap((lt - TAP.at - 0.15) / 0.3) + 3 * Math.sin((lt - TAP.at) * 4) : 0;   // rests on the button after the tap
  pointerHand(ctx, tip.x + (1 - u) * 330, tip.y + (1 - u) * 620 + lift, { s: 0.95, press });
}
