// Steam, mist, smoke, 2D: feathered pieces of noise that rise, curl, spread and thin out. Never circles, never opaque.
import { TAU, begin, clamp, fbm, frozen, hexRgb, makeCanvas, rnd, smooth, time } from './core.js';

const N = 160, SPR = new Map();
function wisp(v, color) { // one torn cloud with soft edges
  const key = v + color; let c = SPR.get(key); if (c) return c; c = makeCanvas(N, N); const x = c.getContext('2d'), im = x.createImageData(N, N), [r, g, b] = hexRgb(color);
  for (let i = 0; i < N * N; i++) { const px = i % N / N * 2 - 1, py = Math.floor(i / N) / N * 2 - 1, q = fbm(px * 1.7 + 9 + v * 5, py * 1.3 + 4, 3 + v, 5), wx = px + (q - 0.5) * 0.9, d = Math.hypot(wx * (1.25 + 0.4 * py), py), o = i * 4; // bent by the noise, narrower below
    im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b; im.data[o + 3] = 255 * smooth((1 - d) * 1.5) * smooth((fbm(px * 2.6 + 20 + v * 3, py * 1.9, 11 + v, 5) - 0.3) * 2.3) * smooth((1 - Math.max(Math.abs(px), Math.abs(py))) * 6); }
  x.putImageData(im, 0, 0); c = frozen(c); SPR.set(key, c); return c;
}
// x, y = where it leaves; w = width there; h = how high it gets; density 0..2; speed; curl = sideways swing; drift = wind (units over the whole way)
// color; rim [colour, 0..1] = lit from behind; angle turns the whole plume (0 = up; PI/2 = blown to the right); start = t when it begins
export function Steam(ctx, o) {
  const { x = 0, y = 0, w = 120, h = 360, seed = 1, density = 1, speed = 1, curl = 1, drift = 0, spread = 2.4, color = '#ffffff', alpha = 0.5, rim, angle = 0, start } = o, t = time(o); if (density <= 0 || alpha <= 0) return;
  begin(ctx); ctx.translate(x, y); ctx.rotate(angle); const n = Math.round(9 * Math.max(0.5, density)), a0 = alpha * clamp(density) * ctx.globalAlpha;
  for (let i = 0; i < n; i++) { const life = 2.6 / speed * (0.8 + 0.45 * rnd(seed, i)), T = t / life + i / n + rnd(seed, i + 30) * 0.12, c = Math.floor(T), u = T - c, sd = seed + i * 3.3 + c * 0.71; if (start !== undefined && t - u * life < start) continue;
    const up = 1 - (1 - u) ** 1.35, sw = Math.sin(u * 4.4 + rnd(sd, 1) * TAU + t * 0.5) * w * 0.34 * curl * (0.25 + u), X = (rnd(sd, 2) - 0.5) * w * 0.7 + sw + drift * u * u, Y = -up * h, k = w * (0.75 + (spread - 0.75) * smooth(u)) * (0.75 + 0.5 * rnd(sd, 3)), a = a0 * smooth(u * 5) * (1 - u) ** 1.25 * (0.65 + 0.5 * rnd(sd, 4)); if (a < 0.004) continue;
    ctx.save(); ctx.translate(X, Y); ctx.rotate((rnd(sd, 5) - 0.5) * 0.9 + (rnd(sd, 6) - 0.5) * u * 1.8); ctx.scale(rnd(sd, 7) < 0.5 ? -1 : 1, 1); const v = Math.floor(rnd(sd, 8) * 5.99), H = k * (1.75 - 0.45 * u);
    if (rim) { ctx.globalAlpha = a * rim[1]; ctx.drawImage(wisp(v, rim[0]), -k / 2 - k * 0.07, -H / 2 - k * 0.05, k, H); } ctx.globalAlpha = a; ctx.drawImage(wisp(v, color), -k / 2, -H / 2, k, H); ctx.restore(); }
  ctx.restore();
}
// Low mist over a whole area: long, slow, thin. y = its middle
export function Mist(ctx, { x = 0, y = 0, w = 1080, h = 260, seed = 1, alpha = 0.16, color = '#b9c6ee', speed = 1, ...o }) {
  const t = time(o); begin(ctx); const a = ctx.globalAlpha * alpha; for (let i = 0; i < 9; i++) { const W = w * (0.5 + 0.4 * rnd(seed, i)), q = ((rnd(seed, i + 9) + t * 0.012 * speed * (0.6 + rnd(seed, i + 19))) % 1 + 1) % 1; ctx.globalAlpha = a * smooth(Math.sin(q * Math.PI) * 1.6); ctx.save(); ctx.translate(x - W * 0.6 + q * (w + W * 1.2) - W * 0.2, y + (rnd(seed, i + 29) - 0.5) * h * 0.6); ctx.rotate(Math.PI / 2); ctx.drawImage(wisp(i % 6, color), -h / 2, -W / 2, h, W); ctx.restore(); } ctx.restore();
}
// One soft piece of cloud, r = its radius: for smoke, dust and gas whose path a scene computes itself. Use it wherever a filled circle would stand for smoke.
export function puff(ctx, { x = 0, y = 0, r = 60, alpha = 0.5, color = '#ffffff', angle = 0, seed = 1 }) {
  if (alpha <= 0.003 || r <= 0) return; begin(ctx); ctx.globalAlpha *= Math.min(1, alpha); ctx.translate(x, y); ctx.rotate(angle + rnd(seed, 1) * TAU); if (rnd(seed, 2) < 0.5) ctx.scale(-1, 1); ctx.drawImage(wisp(Math.floor(rnd(seed, 3) * 5.99), color), -r * 1.35, -r * 1.35, r * 2.7, r * 2.7); ctx.restore();
}
