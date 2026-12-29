// Scene light, 2D: one preset per mood. The background gets the ambient wash, people and props keep their colours and get the rim.
// The same names exist for 3D in three/lighting.js.
import { begin, rgba } from './core.js';

// light = where the key light comes from (canvas radians, -3/4 PI = top left); rim/key/ambient = [colour, strength 0..1]
// shadow = colour the blacks are lifted to, high = colour the whites are pulled to, curve = strength of the S-curve
export const LIGHTING = {
  day: { light: -0.75 * Math.PI, key: ['#fff0cf', 0.34], ambient: ['#b9cbea', 0.17], rim: ['#fff6df', 0.6], shade: ['#2a2350', 0.3], shadow: [3, 6, 17], high: [255, 251, 241], curve: 0.36, vignette: 0.34, bloom: 0.7 },
  indoorWarm: { light: -0.75 * Math.PI, key: ['#ffc983', 0.36], ambient: ['#8f93cc', 0.2], rim: ['#ffe6b8', 0.62], shade: ['#2b1b46', 0.32], shadow: [4, 5, 19], high: [255, 250, 238], curve: 0.4, vignette: 0.42, bloom: 0.8 },
  night: { light: -0.3 * Math.PI, key: ['#7f9dff', 0.2], ambient: ['#5566bc', 0.36], rim: ['#b9d0ff', 0.8], shade: ['#0d1238', 0.4], shadow: [3, 6, 22], high: [255, 250, 238], curve: 0.36, vignette: 0.46, bloom: 1 },
};
export const lightingOf = (mood) => (typeof mood === 'object' && mood ? { ...LIGHTING[mood.preset || 'day'], ...mood } : LIGHTING[mood] || LIGHTING.day);

// Call after the background layers and before the people. w, h = picture size in the current units.
export function ambientWash(ctx, mood, { w = 1080, h = 1920, k = 1 } = {}) {
  const L = lightingOf(mood); if (k <= 0) return; begin(ctx);
  const lx = Math.cos(L.light), ly = Math.sin(L.light), cx = w * (0.5 + 0.5 * lx), cy = h * (0.45 + 0.42 * ly);
  let g = ctx.createRadialGradient(cx, cy, h * 0.12, cx, cy, h * 1.05); // away from the light the room falls into cool shade
  g.addColorStop(0, rgba([255, 255, 255])); g.addColorStop(0.35, rgba([255, 255, 255])); g.addColorStop(1, L.ambient[0]);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= Math.min(1, L.ambient[1] * 2.2 * k); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
  begin(ctx); g = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * 0.8); g.addColorStop(0, rgba(L.key[0], 1)); g.addColorStop(1, rgba(L.key[0], 0));
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha *= Math.min(1, L.key[1] * 1.6 * k); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
}

// ---------- which mood a shot has ----------
// shot.mood > series.cinema.mood > shot.light 'night' > the place. A video that already has its own colour grade (series.grade) keeps it:
// it only gets the rim, the bloom of its lamps, a soft curve and the grain. series.cinema = false switches the whole pipeline off.
const PLACE_MOOD = { lift: 'indoorWarm', shaft: 'night', bedroom: 'night', kitchen: 'indoorWarm', dining: 'indoorWarm', bathroom: 'indoorWarm', coolerroom: 'indoorWarm', room: 'indoorWarm', shop: 'indoorWarm', office: 'indoorWarm', flat: 'night', carflood: 'night' };
const GRAPHIC = new Set(['product', 'mascot', 'verse']); // cards, not scenes: they stay as designed
export function cinemaFor(series, shot) {
  const s = series.cinema; if (s === false || GRAPHIC.has(shot.place)) return null; const o = { ...(typeof s === 'object' ? s : {}), ...(typeof shot.cinema === 'object' ? shot.cinema : {}) }, own = !!series.grade;
  const mood = shot.mood || o.mood || (['lift', 'shaft'].includes(shot.place) ? PLACE_MOOD[shot.place] : shot.light === 'night' ? 'night' : PLACE_MOOD[shot.place] || 'day');
  return { mood, ambient: own ? 0 : 1, rim: 1, shade: own ? 0.5 : 1, grade: own ? 0.4 : 1, vignette: own ? 0 : undefined, grain: 0.014, texture: own ? 0.018 : 0.026, ...o };
}
