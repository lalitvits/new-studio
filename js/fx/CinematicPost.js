// The last pass over a finished 2D picture: bloom of the light sources only, S-curve, cool shadows / warm highlights, vignette, film grain.
// Titles, captions and HUD are drawn after it and stay clean.
import { begin, clamp, emissiveOf, frozen, makeCanvas, rgba, rnd, scratch, time } from './core.js';
import { lightingOf } from './lighting.js';

function bloomPass(ctx, amt) { // only pixels of the emissive layer that are also bright in the picture (something in front of a lamp hides its glow)
  const m = emissiveOf(ctx); if (!m || amt <= 0) return; const cw = ctx.canvas.width, ch = ctx.canvas.height, w = m.width, h = m.height, B = scratch('bloom0', w, h);
  B.drawImage(ctx.canvas, 0, 0, w, h); B.globalCompositeOperation = 'multiply'; B.drawImage(B.canvas, 0, 0); B.globalCompositeOperation = 'destination-in'; B.drawImage(m, 0, 0);
  const lv = [B.canvas]; for (let i = 1; i < 6; i++) { const s = scratch('bloom' + i, Math.max(2, Math.ceil(w / 2 ** i)), Math.max(2, Math.ceil(h / 2 ** i))); s.imageSmoothingQuality = 'high'; s.drawImage(lv[i - 1], 0, 0, s.canvas.width, s.canvas.height); lv.push(s.canvas); }
  const U = scratch('bloomUp', w, h); U.imageSmoothingQuality = 'high'; U.globalCompositeOperation = 'lighter'; [[1, 0.5], [2, 0.5], [3, 0.5], [4, 0.6], [5, 0.7]].forEach(([i, a]) => { U.globalAlpha = a; U.drawImage(lv[i], 0, 0, w, h); });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(amt); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(U.canvas, 0, 0, cw, ch); ctx.restore();
}
// mood = 'day' | 'indoorWarm' | 'night' | { preset, ...changes }; k = strength of the whole grade 0..1
export function CinematicPost(ctx, { mood = 'day', k = 1, bloom, curve, vignette } = {}) {
  const L = lightingOf(mood), cw = ctx.canvas.width, ch = ctx.canvas.height, full = (op, a, style) => { if (a <= 0) return; ctx.globalCompositeOperation = op; ctx.globalAlpha = clamp(a); ctx.fillStyle = style; ctx.fillRect(0, 0, cw, ch); };
  bloomPass(ctx, bloom ?? L.bloom); begin(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const c = (curve ?? L.curve) * k; if (c > 0) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = clamp(c); ctx.drawImage(ctx.canvas, 0, 0); } // a picture in soft light on itself = an S-curve
  full('screen', k, rgba(L.shadow)); full('multiply', k, rgba(L.high));
  const v = (vignette ?? L.vignette) * k; if (v > 0) { const g = ctx.createRadialGradient(cw / 2, ch * 0.48, ch * 0.3, cw / 2, ch * 0.48, ch * 0.76); g.addColorStop(0, 'rgba(10,6,28,0)'); g.addColorStop(0.55, `rgba(10,6,28,${v * 0.28})`); g.addColorStop(1, `rgba(10,6,28,${v})`); full('source-over', 1, g); }
  ctx.restore();
}
const G = 512, GRAIN = []; // eight different grain tiles, made once
function grainTile(i) { if (GRAIN[i]) return GRAIN[i]; const c = makeCanvas(G, G), x = c.getContext('2d'), im = x.createImageData(G, G); for (let p = 0; p < G * G; p++) { const v = rnd(40 + i, p) + rnd(60 + i, p) - 1, o = p * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v > 0 ? 255 : 0; im.data[o + 3] = Math.abs(v) * 255; } x.putImageData(im, 0, 0); return (GRAIN[i] = frozen(c)); }
// amt 0.01 - 0.02. A new pattern every frame, chosen by the frame number: the same frame always has the same grain. It also breaks up banding in dark skies.
export function filmGrain(ctx, { amt = 0.014, seed = 1, fps = 30, ...o }) {
  if (amt <= 0) return; const f = o.frame ?? Math.round(time(o) * fps), i = Math.floor(rnd(seed, f) * 7.99), dx = -Math.floor(rnd(seed, f + 5e5) * G), dy = -Math.floor(rnd(seed, f + 9e5) * G);
  begin(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = amt * 2.4; ctx.globalCompositeOperation = 'source-over'; for (let y = dy; y < ctx.canvas.height; y += G) for (let x = dx; x < ctx.canvas.width; x += G) ctx.drawImage(grainTile(i), x, y); ctx.restore();
}
