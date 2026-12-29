// Mirror image on wet floors, tiles, puddles, mirrors, glass tables, 2D: what is already drawn above the line, flipped, softened, faded with distance.
import { begin, clamp, rgba, scratch, time } from './core.js';

// axisY = the line where things touch the surface (current units); depth = how far the reflection reaches; clip = Path2D of the shiny area
// source = canvas with the same framing (default: this picture as it is now); blur 1..8 (rough floor = more); squash = height of the mirror image;
// wave = sideways ripple in units, moving with t; tint [colour, 0..1]; mask(ctx) may cut more out
export function Reflection(ctx, o) {
  const { axisY = 0, depth = 500, alpha = 0.3, blur = 3, squash = 1, wave = 0, clip, source, tint, seed = 1 } = o, t = time(o); if (alpha <= 0) return;
  const cw = ctx.canvas.width, ch = ctx.canvas.height, f = clamp(blur, 1, 10), w = Math.ceil(cw / f), h = Math.ceil(ch / f), M = ctx.getTransform(), D = new DOMMatrix([1 / f, 0, 0, 1 / f, 0, 0]), DM = D.multiply(M), far = 6000;
  const F = D.multiply(M).multiply(new DOMMatrix([1, 0, 0, -squash, 0, axisY * (1 + squash)])).multiply(M.inverse()), L = scratch('reflection', w, h), src = source || ctx.canvas; L.imageSmoothingQuality = 'high';
  if (wave > 0) { const n = 30; for (let i = 0; i < n; i++) { const y0 = axisY + depth * (i / n) ** 1.5, y1 = axisY + depth * ((i + 1) / n) ** 1.5; L.save(); L.setTransform(DM); L.beginPath(); L.rect(-far, y0, far * 2, y1 - y0 + 1.5 * f); L.clip(); const dx = wave * (i / n) * (Math.sin(i * 1.1 + t * 2.3 + seed) * 0.65 + Math.sin(i * 2.7 - t * 3.7) * 0.35); L.setTransform(DM.multiply(new DOMMatrix([1, 0, 0, 1, dx, 0])).multiply(DM.inverse()).multiply(F)); L.clearRect(-w * f * 2, -h * f * 2, w * f * 6, h * f * 6); L.drawImage(src, 0, 0); L.restore(); } }
  else { L.setTransform(F); L.drawImage(src, 0, 0); }
  L.setTransform(DM); if (tint) { L.globalCompositeOperation = 'source-atop'; L.globalAlpha = tint[1]; L.fillStyle = tint[0]; L.fillRect(-far, axisY, far * 2, depth); L.globalAlpha = 1; }
  L.globalCompositeOperation = 'destination-in'; const g = L.createLinearGradient(0, axisY, 0, axisY + depth); g.addColorStop(0, rgba([0, 0, 0], 1)); g.addColorStop(0.35, rgba([0, 0, 0], 0.5)); g.addColorStop(1, rgba([0, 0, 0], 0)); L.fillStyle = g; L.fillRect(-far, axisY, far * 2, depth + 1);
  begin(ctx); if (clip) ctx.clip(clip); else { ctx.beginPath(); ctx.rect(-far, axisY, far * 2, depth); ctx.clip(); }
  ctx.globalAlpha *= alpha; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(L.canvas, 0, 0, w * f, h * f); ctx.restore();
}
