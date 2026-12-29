// Shapes with volume, 2D: smooth outlines, soft corners, bevels, contact shadows. Paths are Path2D in the units of the current transform.
import { begin, rgba } from './core.js';

export function smoothPath(points, close = true) { // cubic curve through all points
  const p = new Path2D(), n = points.length, at = (i) => (close ? points[((i % n) + n) % n] : points[Math.max(0, Math.min(n - 1, i))]); p.moveTo(...points[0]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (close) p.closePath(); return p;
}
export function softRect(x, y, w, h, r = Math.min(w, h) * 0.2) { // corners that ease into the sides, like moulded plastic, not a compass arc
  const p = new Path2D(), q = Math.min(r * 1.28, w / 2, h / 2), c = q * 0.36, X = x + w, Y = y + h;
  p.moveTo(x + q, y); p.lineTo(X - q, y); p.bezierCurveTo(X - c, y, X, y + c, X, y + q); p.lineTo(X, Y - q); p.bezierCurveTo(X, Y - c, X - c, Y, X - q, Y);
  p.lineTo(x + q, Y); p.bezierCurveTo(x + c, Y, x, Y - c, x, Y - q); p.lineTo(x, y + q); p.bezierCurveTo(x, y + c, x + c, y, x + q, y); p.closePath(); return p;
}
// Rounded edge on a finished shape: a light band along the edges that face the light, a dark one opposite. size = width of the edge
export function bevel(ctx, path, { size = 8, light = -0.75 * Math.PI, hi = 0.5, lo = 0.34, hiColor = '#ffffff', loColor = '#160a28' } = {}) {
  const lx = Math.cos(light), ly = Math.sin(light); begin(ctx); ctx.clip(path);
  for (const [w, a] of [[2, 0.4], [1.15, 0.6]]) for (const [s, c, k] of [[1, loColor, lo], [-1, hiColor, hi]]) { if (k <= 0) continue; ctx.save(); ctx.translate(lx * size * 0.55 * s, ly * size * 0.55 * s); ctx.strokeStyle = rgba(c, k * a); ctx.lineWidth = size * w; ctx.stroke(path); ctx.restore(); }
  ctx.restore();
}
export function innerShadow(ctx, path, { size = 26, dx = 0, dy = 0, color = '#160a28', alpha = 0.3 } = {}) { // soft dark border inside a shape
  begin(ctx); ctx.clip(path); ctx.translate(dx, dy); for (let i = 0; i < 5; i++) { ctx.strokeStyle = rgba(color, alpha / 5); ctx.lineWidth = size * 2 * (1 - i / 5.5); ctx.stroke(path); } ctx.restore();
}
export function contactShadow(ctx, x, y, rx, ry = rx * 0.18, alpha = 0.42, color = '#0c0618') { // darkest where the thing touches the ground
  begin(ctx); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx); g.addColorStop(0, rgba(color, alpha)); g.addColorStop(0.5, rgba(color, alpha * 0.5)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
}
