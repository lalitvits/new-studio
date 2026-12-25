import { drawHuman } from './human.js';
import { drawFolk } from './folk.js';
import { drawEpic } from './epic.js';
import { drawGanesha, drawVyasa } from './ganesh.js';
import { drawHanuman, drawJambavan } from './hanuman.js';
// A character is code + data (RULES 8.5): design params from the locked sheet + a pose contract per frame.
// Drawn in "units": feet at (0,0), total height ~100 units, y up = negative.
import { drawProp } from './props.js';
import { clamp, lerp, noise1, hash, strSeed } from '../util.js';

const BODY = {
  slim: { sw: 25, hw: 22, leg: 30, torso: 30 },
  round: { sw: 30, hw: 36, leg: 27, torso: 31, belly: true },
  tall: { sw: 24, hw: 21, leg: 36, torso: 31 },
  stocky: { sw: 34, hw: 28, leg: 26, torso: 30 },
  warrior: { sw: 33, hw: 25, leg: 36, torso: 33 },
};

export const has = (c, a) => String(c.accessory || '').split('+').includes(a);

export function proportions(c) {
  if (c.style === 'real' || c.style === 'epic' || c.style === 'folk') return { sw: 26, hw: 24, leg: 54, torso: 33.5, headR: 11.8, shoulderY: -87.5, headY: -106, total: 119, hipY: -54 };
  const b = { ...(BODY[c.body] || BODY.slim) };
  let headR = 19;
  if (c.age === 'child') { b.leg *= 0.78; b.torso *= 0.82; b.sw *= 0.9; b.hw *= 0.9; headR = 20.5; }
  const shoulderY = -(b.leg + b.torso);
  const headY = shoulderY - headR * 0.93;
  const total = -headY + headR + (c.hair === 'bun' ? 10 : c.hair === 'turban' ? 12 : c.hair === 'messy' ? 5 : 2);
  return { ...b, headR, shoulderY, headY, total, hipY: -b.leg };
}

// Pose contract: everything a scene may set.
export function pose(o = {}) {
  return { view: 'front', facing: 1, expr: 'neutral', arm: 'down', armT: 1, held: 'none', heldText: '', talk: 0,
    blink: 0, lookX: 0, lookY: 0, lean: 0, tilt: 0, breathe: 0, walk: 0, walkPhase: 0, squash: 0, t: 0, ...o };
}

function ik(sx, sy, tx, ty, l1, l2, prefer) {
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const max = (l1 + l2) * 0.995;
  if (d > max) { tx = sx + (dx / d) * max; ty = sy + (dy / d) * max; dx = tx - sx; dy = ty - sy; d = max; }
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const e1 = { x: sx + Math.cos(base + a) * l1, y: sy + Math.sin(base + a) * l1 };
  const e2 = { x: sx + Math.cos(base - a) * l1, y: sy + Math.sin(base - a) * l1 };
  const e = prefer(e1, e2);
  return { ex: e.x, ey: e.y, hx: tx, hy: ty };
}

function armTargets(P, arm, t, side) {
  // side: +1 screen-right arm, -1 screen-left arm. Returns target hand pos (units).
  const sx = side * (P.sw / 2 - 2);
  const down = { x: side * (P.hw / 2 + 4), y: P.hipY + 2 };
  const chestY = P.shoulderY + P.torso * 0.45;
  switch (arm) {
    case 'phone': return side > 0 ? { x: 15, y: P.headY + 4 + Math.sin(t * 3) * 1.5 } : down;
    case 'type': return { x: side * 3.5 + 4, y: chestY - 2 };
    case 'carry': return side > 0 ? { x: P.sw / 2 + 5, y: P.shoulderY - 3 } : down;
    case 'wave': return side > 0 ? { x: P.sw / 2 + 12 + Math.sin(t * 14) * 4, y: P.headY - 12 } : down;
    case 'point': return side > 0 ? { x: P.sw / 2 + 25, y: P.shoulderY + 5 } : { x: -(P.hw / 2 + 1), y: P.hipY - 5 };
    case 'throat': return { x: side * P.headR * 0.36, y: P.headY + P.headR * 0.98 + Math.sin(t * 9) * 1.2 };
    case 'head': return { x: side * P.headR * 0.85, y: P.headY - P.headR * 0.55 };
    case 'knock': return side > 0 ? { x: P.sw / 2 + 22 + Math.max(0, Math.sin(t * 16)) * 3, y: P.shoulderY + 1 } : down;
    case 'shrug': return { x: side * (P.sw / 2 + 15), y: chestY + 2 };
    case 'burn': return side > 0 ? { x: P.sw / 2 + 17 + Math.sin(t * 21) * 1.8, y: chestY - 4 + Math.cos(t * 17) * 1.4 } // burnt hand held out, shaking
      : { x: P.sw / 2 + 7, y: chestY + 1 };                                                                      // other hand holds the wrist                                                                      // other hand holds the wrist
    case 'chin': return side > 0 ? { x: 9, y: P.headY + P.headR * 1.5 } : { x: -(P.hw / 2 + 3), y: P.hipY - 1 };
    case 'flute': return side > 0 ? { x: 10, y: P.headY + P.headR * 0.78 + Math.sin(t * 5) * 0.5 } : { x: -3.5, y: P.headY + P.headR * 0.95 };
    case 'eat': return side > 0 ? { x: 12, y: P.headY + P.headR * 0.7 } : down;
    case 'reach': return { x: side * (P.sw / 2 + 32 + Math.sin(t * 6 + side) * 4), y: P.shoulderY - 6 + Math.sin(t * 7 + side * 2) * 8 };
    case 'abhay': return side > 0 ? { x: P.sw / 2 + 12, y: P.headY + P.headR * 0.25 + Math.sin(t * 2) * 0.8 } : down;
    case 'aim': return side > 0 ? { x: P.sw / 2 + 36, y: P.shoulderY + 3 } : { x: 7, y: P.headY + P.headR * 0.95 };
    case 'pranam': return { x: side * 2.2, y: chestY - 9 };
    case 'plant': return side > 0 ? { x: P.sw / 2 + 16, y: P.hipY + 4 } : down;
    case 'give': return side > 0 ? { x: P.sw / 2 + 19, y: chestY + 4 } : down;
    default: return down;
  }
}

function stroke2(ctx, pts, w, fill, ink, lw) {
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2; ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
}

function shade(hex, f) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v) => clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255);
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

const EXPR = {
  neutral: { brow: 0, browIn: 0, eye: 1, mouth: 'line', curve: 0.15 },
  happy: { brow: 2, browIn: 0, eye: 0.85, mouth: 'smile', curve: 1 },
  angry: { brow: -1, browIn: 3.5, eye: 0.8, mouth: 'frown', curve: -0.7 },
  shocked: { brow: 5, browIn: 0, eye: 1.45, pupil: 0.55, mouth: 'o', curve: 0 },
  sad: { brow: 1, browIn: -3, eye: 0.85, mouth: 'frown', curve: -0.8, lookY: 1.5 },
  smug: { brow: 1, browIn: 0, browOne: true, eye: 0.55, mouth: 'side', curve: 0.8 },
  scared: { brow: 4, browIn: -2.5, eye: 1.3, pupil: 0.6, mouth: 'wavy', curve: 0, sweat: true },
  thinking: { brow: 1, browOne: true, eye: 0.9, mouth: 'side', curve: -0.1, lookX: 1.5, lookY: -2 },
  laugh: { brow: 3, browIn: 0, eye: 0, mouth: 'open', curve: 1 },
  weary: { brow: 1.5, browIn: -3.5, eye: 0.6, mouth: 'frown', curve: -0.4, lookY: 1.8 },
  serene: { brow: 1.5, browIn: 0, eye: 0.3, mouth: 'smile', curve: 0.55 },
};

function drawHair(ctx, c, r, turn, back, front, ink, lw) {
  const col = c.hairColor;
  ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = lw;
  const hx = -turn * 3; // hair mass shifts to the back of the head when turned
  const path = (fn) => { ctx.beginPath(); fn(); ctx.fill(); ctx.stroke(); };
  if (c.hair === 'bald') {
    if (!front || has(c, 'monkey')) return;
    for (const s of [-1, 1]) if (!(turn > 0.6 && s > 0)) path(() => ctx.ellipse(s * r * 0.92 + hx, -2, 3, 6, 0, 0, Math.PI * 2));
    return;
  }
  if (back) {
    if (c.hair === 'long') path(() => { ctx.ellipse(0, 6, r * 1.08, r * 1.25, 0, 0, Math.PI * 2); });
    if (c.hair === 'braid') { // a long plait hanging behind one shoulder (down the middle in the back view), with a tie
      const bx = front === 'side' ? r * 0.78 - turn * 4 : 0, by0 = front === 'side' ? r * 0.35 : r * 0.5;
      for (let i = 0; i < 6; i++) path(() => ctx.ellipse(bx + (i % 2 ? 1.2 : -1.2), by0 + i * r * 0.36, r * 0.26 * (1 - i * 0.06), r * 0.22, i % 2 ? 0.4 : -0.4, 0, Math.PI * 2));
      ctx.fillStyle = c.accent; path(() => ctx.ellipse(bx, by0 + 6 * r * 0.36 - r * 0.1, r * 0.16, r * 0.1, 0, 0, Math.PI * 2)); ctx.fillStyle = col;
      if (front !== 'side') path(() => { ctx.ellipse(0, -r * 0.1, r * 1.04, r * 1.02, 0, 0, Math.PI * 2); });
    }
    return;
  }
  if (!front) return;
  switch (c.hair) {
    case 'messy':
      path(() => {
        ctx.moveTo(-r * 1.02 + hx, -r * 0.05);
        const n = 7;
        for (let i = 0; i <= n; i++) {
          const a = Math.PI + (i / n) * Math.PI;
          const rr = r * (i % 2 ? 1.32 : 1.02);
          ctx.lineTo(Math.cos(a) * rr + hx + (i % 2 ? 2 : 0), Math.sin(a) * rr - 2);
        }
        ctx.quadraticCurveTo(r * 0.4 + hx, -r * 0.45, -r * 0.2 + hx, -r * 0.55);
        ctx.quadraticCurveTo(-r * 0.7 + hx, -r * 0.45, -r * 1.02 + hx, -r * 0.05);
      });
      break;
    case 'bun':
      path(() => ctx.arc(hx * 1.5, -r * 1.12, r * 0.42, 0, Math.PI * 2));
      path(() => { ctx.ellipse(hx, -r * 0.32, r * 1.04, r * 0.78, 0, Math.PI, 0); ctx.quadraticCurveTo(r * 0.2, -r * 0.5, -r * 1.04 + hx, -r * 0.32); });
      ctx.beginPath(); ctx.moveTo(hx, -r * 1.05); ctx.quadraticCurveTo(hx - r * 0.2, -r * 0.6, hx - r * 0.1, -r * 0.4); ctx.stroke();
      break;
    case 'long':
      path(() => { ctx.ellipse(hx, -r * 0.25, r * 1.08, r * 0.9, 0, Math.PI, 0); ctx.lineTo(r * 1.08 + hx, r * 0.9); ctx.quadraticCurveTo(r * 0.8, r * 0.2, r * 0.5 + hx, -r * 0.4); ctx.quadraticCurveTo(0, -r * 0.6, -r * 0.5 + hx, -r * 0.4); ctx.quadraticCurveTo(-r * 0.8, r * 0.2, -r * 1.08 + hx, r * 0.9); ctx.closePath(); });
      break;
    case 'curly':
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.95 + i * 0.14);
        path(() => ctx.arc(Math.cos(a) * r * 0.95 + hx, Math.sin(a) * r * 0.95 - 2, r * 0.33, 0, Math.PI * 2));
      }
      break;
    case 'turban': {
      // wrapped turban (pagdi): dome, folded bands, side knot
      ctx.fillStyle = c.accent;
      path(() => { ctx.ellipse(hx * 0.5, -r * 0.55, r * 1.12, r * 0.82, 0, Math.PI * 0.98, Math.PI * 2.02); ctx.quadraticCurveTo(r * 0.2, -r * 0.2, -r * 1.1, -r * 0.42); ctx.closePath(); });
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = lw * 1.2;
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(hx * 0.5, -r * (0.5 + k * 0.22), r * (1.05 - k * 0.12), r * (0.35 - k * 0.05), -0.12, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
      ctx.strokeStyle = ink; ctx.lineWidth = lw;
      path(() => ctx.ellipse(-r * 0.95 * (turn >= 0 ? 1 : -1) + hx, -r * 0.55, r * 0.28, r * 0.36, 0.4, 0, Math.PI * 2));
      break;
    }
    case 'cap':
      ctx.fillStyle = c.accent;
      path(() => { ctx.ellipse(hx, -r * 0.35, r * 1.05, r * 0.85, 0, Math.PI, 0); ctx.closePath(); });
      path(() => { ctx.ellipse(r * 0.7 * (turn >= 0 ? 1 : -1) + hx, -r * 0.33, r * 0.75, r * 0.16, 0, 0, Math.PI * 2); });
      break;
    case 'braid': // hair pulled back flat with a centre parting (the plait itself is drawn behind the head)
      path(() => { ctx.ellipse(hx, -r * 0.28, r * 1.06, r * 0.84, 0, Math.PI * 1.0, 0); ctx.quadraticCurveTo(r * 0.5 + hx, -r * 0.5, hx, -r * 0.62); ctx.quadraticCurveTo(-r * 0.5 + hx, -r * 0.5, -r * 1.06 + hx, -r * 0.28); ctx.closePath(); });
      ctx.beginPath(); ctx.moveTo(hx, -r * 1.1); ctx.lineTo(hx, -r * 0.62); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke(); ctx.strokeStyle = ink;
      break;
    default: // short
      path(() => { ctx.ellipse(hx, -r * 0.3, r * 1.04, r * 0.8, 0, Math.PI * 1.02, -0.02); ctx.quadraticCurveTo(r * 0.3 + hx, -r * 0.62, -r * 0.4 + hx, -r * 0.45); ctx.closePath(); });
  }
}

export function drawCharacter(ctx, c, po, { x = 0, y = 0, height = 700, ink = '#1f1a2e', outline = 5, shadow = true } = {}) {
  if (c.style === 'epic' && /hanuman|vanar/.test(c.accessory || '')) return drawHanuman(ctx, c, po, { x, y, height, shadow });
  if (c.style === 'epic' && c.accessory === 'jambavan') return drawJambavan(ctx, c, po, { x, y, height, shadow });
  if (c.style === 'epic' && c.accessory === 'ganesha') return drawGanesha(ctx, c, po, { x, y, height, shadow });
  if (c.style === 'epic' && c.accessory === 'vyasa') return drawVyasa(ctx, c, po, { x, y, height, shadow });
  if (c.style === 'epic') return drawEpic(ctx, c, po, { x, y, height, shadow }); // crowned heroes of the epics, same realistic drawing
  if (c.style === 'folk') return drawFolk(ctx, c, po, { x, y, height, shadow }); // mohframe night look (folk.js)
  if (c.style === 'real') return drawHuman(ctx, c, po, { x, y, height, shadow }); // semi-realistic people, opt-in per character
  const P = proportions(c);
  const ageScale = c.age === 'child' ? 0.72 : 1;
  const u = (height * (c.height || 1) * ageScale) / 100;
  const lw = outline / u; // keep ink thickness in px
  const t = po.t;
  const view = po.view;
  const turn = view === 'three' ? 0.5 : view === 'side' ? 1 : 0;
  const back = view === 'back';
  const ex = EXPR[po.expr] || EXPR.neutral;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  if (shadow) {
    ctx.fillStyle = 'rgba(20,10,30,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 0.5, P.hw * 0.95, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.scale(po.facing || 1, 1);
  // squash & stretch keeps volume
  const sq = po.squash || 0;
  ctx.scale(1 + sq * 0.5, 1 - sq);
  // walking bob
  const wp = po.walkPhase;
  const bob = po.walk ? Math.abs(Math.sin(wp)) * -1.6 * po.walk : 0;
  ctx.translate(0, bob);
  ctx.rotate(po.lean * 0.12);

  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // ----- tail (Hanuman): a thick, gently waving curl behind the body -----
  if (has(c, 'tail')) {
    const wag = Math.sin(t * 2.1) * 3;
    const side = turn > 0.7 ? -1 : -1;
    const bx = side * (P.hw / 2 - 2) * (1 - turn * 0.2), by = P.hipY - 1;
    const tp = new Path2D();
    tp.moveTo(bx, by);
    tp.bezierCurveTo(bx + side * 20, by + 4, bx + side * 26 + wag, by - 20, bx + side * 15 + wag, by - 36);
    tp.bezierCurveTo(bx + side * 9 + wag, by - 46, bx + side * 20 + wag * 1.3, by - 54, bx + side * 27 + wag * 1.3, by - 49);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = 5.6 + lw * 2; ctx.stroke(tp);
    ctx.strokeStyle = c.skin; ctx.lineWidth = 5.6; ctx.stroke(tp);
  }
  // ----- legs -----
  const legW = c.body === 'round' ? 10 : 8.5;
  for (const s of [-1, 1]) {
    const swing = po.walk ? Math.sin(wp + (s > 0 ? 0 : Math.PI)) * 7 * po.walk : 0;
    const lift = po.walk ? Math.max(0, Math.sin(wp + (s > 0 ? 0 : Math.PI))) * 3 * po.walk : 0;
    const hipX = s * (P.hw / 2 - legW / 2 + (turn ? -turn * s * 3 : 0));
    const footX = hipX + swing + (turn ? turn * 3 : 0);
    stroke2(ctx, [{ x: hipX, y: P.hipY + 2 }, { x: footX, y: -legW / 2 - lift }], legW, c.pants, ink, lw);
    ctx.fillStyle = has(c, 'barefoot') ? shade(c.skin, -0.05) : '#2b2118';
    ctx.beginPath(); ctx.ellipse(footX + (turn ? 3 : 0), -2.2 - lift, legW * 0.7 + turn * 2, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
  }

  // ----- arms (computed contact points) -----
  const breath = Math.sin(t * 2.2) * 0.6 * (po.breathe ?? 1);
  const shoulderLift = po.arm === 'shrug' ? -3 * po.armT : 0;
  const L1 = c.age === 'child' ? 11 : 13, L2 = c.age === 'child' ? 10.5 : 12.5;
  const arms = [-1, 1].map((side) => {
    const sx = side * (P.sw / 2 - 2.5) * (1 - turn * 0.45) + turn * 2;
    const sy = P.shoulderY + 4 + shoulderLift + breath * 0.3;
    const rest = armTargets(P, 'down', t, side);
    let tgt = armTargets(P, po.arm, t, side);
    if (po.walk && po.arm === 'down') tgt = { x: rest.x + Math.sin(wp + (side > 0 ? Math.PI : 0)) * 6 * po.walk, y: rest.y };
    const k = po.armT;
    const tx = lerp(rest.x, tgt.x, k), ty = lerp(rest.y, tgt.y, k);
    const res = ik(sx, sy, tx, ty, L1, L2, (a, b) => {
      if (po.arm === 'pranam') return a.y > b.y ? a : b;   // hands joined at the chest, elbows low and out
      if (po.arm === 'head' || po.arm === 'shrug' || po.arm === 'throat' || po.arm === 'chin' || po.arm === 'flute' || po.arm === 'eat') return Math.abs(a.x) > Math.abs(b.x) ? a : b;
      return a.y > b.y ? (Math.sign(a.x - sx) === side || Math.abs(a.x - b.x) < 2 ? a : b) : (Math.sign(b.x - sx) === side ? b : a);
    });
    return { side, sx, sy, ...res };
  });
  const behind = (a) => (turn > 0.7 && a.side < 0) || (back && false);
  const drawArm = (a, withHeld) => {
    const hand = { x: a.hx, y: a.hy };
    // hand first, then sleeve over the wrist (cuff over the wrist)
    const burnt = po.arm === 'burn' && a.side > 0;
    ctx.fillStyle = burnt ? '#ff7a62' : c.skin; ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(hand.x, hand.y, burnt ? 4.8 : 4.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (burnt) { // burnt hand: red glow + steam curling up off it
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ff3b2f'; ctx.beginPath(); ctx.arc(hand.x, hand.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.9 + k / 3) % 1, x0 = hand.x + (k - 1) * 2.6;
        ctx.globalAlpha = Math.sin(ph * Math.PI);
        ctx.beginPath(); ctx.moveTo(x0, hand.y - 5 - ph * 10);
        ctx.bezierCurveTo(x0 + 2.5, hand.y - 8 - ph * 10, x0 - 2.5, hand.y - 11 - ph * 10, x0, hand.y - 14 - ph * 10); ctx.stroke();
      }
      ctx.restore(); ctx.fillStyle = c.skin; ctx.strokeStyle = ink; ctx.lineWidth = lw;
    }
    const wrist = { x: lerp(a.ex, hand.x, 0.78), y: lerp(a.ey, hand.y, 0.78) };
    stroke2(ctx, [{ x: a.sx, y: a.sy }, { x: a.ex, y: a.ey }, wrist], 7.5, c.shirt, ink, lw);
    if (has(c, 'armband') || has(c, 'bracer')) {
      if (!has(c, 'bracer')) stroke2(ctx, [{ x: lerp(a.sx, a.ex, 0.3), y: lerp(a.sy, a.ey, 0.3) }, { x: lerp(a.sx, a.ex, 0.52), y: lerp(a.sy, a.ey, 0.52) }], 7.9, '#ffc83d', ink, lw * 0.8);
      stroke2(ctx, has(c, 'bracer') ? [{ x: lerp(wrist.x, hand.x, -1.1), y: lerp(wrist.y, hand.y, -1.1) }, { x: lerp(wrist.x, hand.x, -0.35), y: lerp(wrist.y, hand.y, -0.35) }] : [{ x: lerp(wrist.x, hand.x, -0.3), y: lerp(wrist.y, hand.y, -0.3) }, { x: lerp(wrist.x, hand.x, -0.05), y: lerp(wrist.y, hand.y, -0.05) }], 7.9, '#ffc83d', ink, lw * 0.8);
    }
    if (has(c, 'bangles')) for (const f of [0.35, 0.6]) { // glass bangles on the wrist
      ctx.strokeStyle = f < 0.5 ? c.accent : '#ffd23f'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(lerp(wrist.x, hand.x, f), lerp(wrist.y, hand.y, f), 4.6, 2.2, Math.atan2(hand.y - wrist.y, hand.x - wrist.x) + Math.PI / 2, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = ink; ctx.lineWidth = lw;
    if (withHeld && po.held !== 'none') {
      ctx.save();
      // the fist grips the prop's edge, so fingers never cover the screen / text
      const size = { paper: 26, sign: 26, laptop: 26, battery: 20, sack: 24, hammer: 20, buckle: 14, lock: 14, jhara: 18, thali: 22, bucket: 22, kadhai: 22, flute: 11, gada: 24, mango: 8.5, dhanush: 20 }[po.held] || 15;
      const grip = { phone: [3.6, -1], paper: [9.5, -7], sign: [0, -14], laptop: [0, -4], cup: [5, -1], key: [4, 0], router: [5, -2],
        battery: [0, 7], sack: [3, 12], hammer: [2, -7], buckle: [4, -4], lock: [3, -2], jhara: [2, 2], thali: [6, -6], bucket: [0, 9], kadhai: [0, -2], flute: [-1, 0], gada: [0, 0], mango: [0, -3], dhanush: [0, 0] }[po.held] || [0, 0];
      ctx.translate(hand.x + grip[0] * (po.facing || 1), hand.y + grip[1]);
      ctx.scale(1 / (po.facing || 1), 1); // text stays readable when flipped
      drawProp(ctx, po.held, { size, text: po.heldText, t, ink, lw });
      ctx.restore();
      // fingers over what they hold
      ctx.fillStyle = c.skin; ctx.strokeStyle = ink; ctx.lineWidth = lw;
      for (let f = 0; f < 3; f++) { ctx.beginPath(); ctx.ellipse(hand.x - 3.4 * a.side * -1 * 0.0 - 2.6, hand.y - 3 + f * 2.6, 2.1, 1.35, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
  };
  const heldArm = arms[1];
  arms.filter(behind).forEach((a) => drawArm(a, a === heldArm));

  // ----- torso -----
  ctx.save();
  ctx.translate(0, P.hipY);
  ctx.scale(1, 1 + breath * 0.012);
  ctx.translate(0, -P.hipY);
  const tw = P.sw * (1 - turn * 0.3), hw = P.hw * (1 - turn * 0.25);
  if (has(c, 'quiver') && !back) { // quiver with arrow tails over the right shoulder, drawn behind the body
    ctx.save(); ctx.translate(tw / 2 - 4 - turn * 4, P.shoulderY + 4); ctx.rotate(0.42);
    for (const [ax, ah] of [[-2.6, 17], [0.2, 21], [2.8, 15]]) { ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ax, -8); ctx.lineTo(ax, -8 - ah); ctx.stroke(); ctx.fillStyle = '#c1121f'; ctx.beginPath(); ctx.moveTo(ax, -8 - ah); ctx.lineTo(ax - 2.6, -8 - ah - 6); ctx.lineTo(ax + 2.6, -8 - ah - 6); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-5.5, -8); ctx.lineTo(5.5, -8); ctx.lineTo(4.5, 30); ctx.lineTo(-4.5, 30); ctx.closePath(); ctx.fillStyle = '#7a4a22'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
    ctx.fillStyle = '#ffc83d'; ctx.fillRect(-5.2, -4, 10.4, 3); ctx.fillRect(-4.8, 10, 9.6, 2.5);
    ctx.restore();
  }
  const torso = new Path2D();
  if (P.belly) {
    torso.moveTo(-tw / 2, P.shoulderY + 3);
    torso.quadraticCurveTo(-hw / 2 - 6, P.hipY - P.torso * 0.3, -hw / 2, P.hipY + 3);
    torso.lineTo(hw / 2, P.hipY + 3);
    torso.quadraticCurveTo(hw / 2 + 6 + turn * 6, P.hipY - P.torso * 0.3, tw / 2, P.shoulderY + 3);
  } else {
    torso.moveTo(-tw / 2, P.shoulderY + 3);
    torso.lineTo(-hw / 2, P.hipY + 3);
    torso.lineTo(hw / 2, P.hipY + 3);
    torso.lineTo(tw / 2, P.shoulderY + 3);
  }
  torso.quadraticCurveTo(tw / 2, P.shoulderY - 1, 0, P.shoulderY - 1);
  torso.quadraticCurveTo(-tw / 2, P.shoulderY - 1, -tw / 2, P.shoulderY + 3);
  torso.closePath();
  ctx.fillStyle = c.shirt; ctx.fill(torso);
  // cel shade on the side away from the key light
  ctx.save(); ctx.clip(torso);
  ctx.fillStyle = shade(c.shirt, -0.18);
  ctx.fillRect(tw / 2 - 6 - turn * 4, P.shoulderY - 2, 20, P.torso + 8);
  if (has(c, 'sash')) { // diagonal sash over the shoulder
    ctx.strokeStyle = c.accent; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-tw / 2 + 1, P.shoulderY + 1); ctx.lineTo(hw / 2 - 1, P.hipY + 1); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(-tw / 2 - 2, P.shoulderY + 4); ctx.lineTo(hw / 2 - 4, P.hipY + 4); ctx.stroke();
  }
  if (has(c, 'jacket')) { // sleeveless Nehru jacket over the shirt: two front panels in the accent colour, buttons down the middle
    const gap = back ? 0 : 5;
    ctx.fillStyle = c.accent;
    ctx.fillRect(-tw / 2 - 2, P.shoulderY - 2, tw / 2 - gap + 2 + turn * 4, P.torso + 6);
    ctx.fillRect(gap + turn * 4, P.shoulderY - 2, tw / 2 - gap + 2, P.torso + 6);
    ctx.fillStyle = shade(c.accent, -0.2); ctx.fillRect(tw / 2 - 7 - turn * 4, P.shoulderY - 2, 9, P.torso + 6);
    if (!back) { ctx.fillStyle = '#e9c46a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(gap + turn * 4 + 1.5, P.shoulderY + 6 + i * 6.5, 1.3, 0, Math.PI * 2); ctx.fill(); } }
  }
  if (!back) { // hoodie pocket / neckline detail in accent
    ctx.strokeStyle = shade(c.shirt, -0.3); ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(-5 + turn * 4, P.shoulderY + 1); ctx.lineTo(turn * 4, P.shoulderY + 6); ctx.lineTo(5 + turn * 4, P.shoulderY + 1); ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(torso);
  if (has(c, 'dhoti')) { // wrapped waist cloth down over the thighs, a knotted band at the waist, a few folds
    const wTop = hw + 2, wBot = hw + 8;
    const dh = new Path2D();
    dh.moveTo(-wTop / 2, P.hipY - 3); dh.lineTo(wTop / 2, P.hipY - 3);
    dh.quadraticCurveTo(wBot / 2 + 2, P.hipY + P.leg * 0.35, wBot / 2, P.hipY + P.leg * 0.72);
    dh.quadraticCurveTo(0, P.hipY + P.leg * 0.8, -wBot / 2, P.hipY + P.leg * 0.72);
    dh.quadraticCurveTo(-wBot / 2 - 2, P.hipY + P.leg * 0.35, -wTop / 2, P.hipY - 3); dh.closePath();
    ctx.fillStyle = c.pants; ctx.fill(dh); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(dh);
    ctx.strokeStyle = shade(c.pants, -0.25); ctx.lineWidth = lw * 0.8;
    for (const k of [-0.28, 0.05, 0.3]) { ctx.beginPath(); ctx.moveTo(k * wTop + turn * 2, P.hipY + 1); ctx.quadraticCurveTo(k * wBot * 1.1, P.hipY + P.leg * 0.4, k * wBot * 1.2, P.hipY + P.leg * 0.7); ctx.stroke(); }
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.rect(-wTop / 2 - 0.5, P.hipY - 5, wTop + 1, 5.5); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
  }
  if (has(c, 'mala') && !back) { // flower garland on the chest
    const gx = turn * 3;
    ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-tw * 0.34 + gx, P.shoulderY + 1.5); ctx.quadraticCurveTo(gx, P.shoulderY + 17, tw * 0.34 + gx, P.shoulderY + 1.5); ctx.stroke();
    for (let i = 0; i < 7; i++) { const k = i / 6; const px = lerp(-tw * 0.34, tw * 0.34, k) + gx; const py = P.shoulderY + 1.5 + Math.sin(k * Math.PI) * 8.5 + 0.5;
      ctx.fillStyle = i % 2 ? '#fff3d6' : '#ffc83d'; ctx.beginPath(); ctx.arc(px, py, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = ink; ctx.stroke(); }
    ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.arc(gx, P.shoulderY + 10.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = ink; ctx.stroke();
  }
  if (has(c, 'scarf')) {
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.ellipse(turn * 2, P.shoulderY + 1, tw * 0.45, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(tw * 0.1 + turn * 3, P.shoulderY + 2, 4, 12); ctx.fill(); ctx.stroke();
  }
  if (has(c, 'lanyard') && !back) { // office ID card on a lanyard
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-tw * 0.22 + turn * 3, P.shoulderY); ctx.lineTo(turn * 4, P.shoulderY + 14); ctx.lineTo(tw * 0.22 + turn * 3, P.shoulderY); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.rect(turn * 4 - 4, P.shoulderY + 13, 8, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(turn * 4 - 3, P.shoulderY + 14, 6, 2.5);
  }
  if (has(c, 'headphones') && !back) { // headphones resting round the neck: band under the chin, two cups on the collarbones
    ctx.strokeStyle = '#2b2d42'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-tw * 0.34 + turn * 3, P.shoulderY + 2); ctx.quadraticCurveTo(turn * 3, P.shoulderY + 9, tw * 0.34 + turn * 3, P.shoulderY + 2); ctx.stroke();
    for (const sd of [-1, 1]) {
      if (turn > 0.6 && sd > 0) continue;
      ctx.fillStyle = c.accent; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
      ctx.beginPath(); ctx.ellipse(sd * tw * 0.36 + turn * 3, P.shoulderY + 2, 4.2, 5.2, sd * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();

  // ----- head -----
  const r = P.headR;
  ctx.save();
  ctx.translate(turn * 1.5, P.headY + breath * 0.4);
  ctx.rotate(po.tilt * 0.15 + Math.sin(t * 1.3) * 0.012);
  if (back) drawHair(ctx, c, r, 0, true, false, ink, lw);
  else if (c.hair === 'braid') drawHair(ctx, c, r, turn, true, 'side', ink, lw); // the plait, behind the head and shoulder
  // ears
  ctx.fillStyle = c.skin; ctx.strokeStyle = ink; ctx.lineWidth = lw;
  const earSides = back ? [-1, 1] : turn > 0.7 ? [-1] : turn > 0.3 ? [-1, 1] : [-1, 1];
  for (const s of earSides) {
    const exx = s * r * 0.98 - turn * (s < 0 ? 4 : 10);
    if (turn > 0.3 && s > 0) continue;
    if (has(c, 'monkey')) { // big round monkey ears with a pink inside
      ctx.beginPath(); ctx.ellipse(exx + s * 2.5, -1, 6.6, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2a1a1'; ctx.beginPath(); ctx.ellipse(exx + s * 2.7, -1, 3.4, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.skin; continue;
    }
    ctx.beginPath(); ctx.ellipse(exx, 1, 3.6, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  const head = new Path2D();
  if (c.head === 'square') {
    const w = r * 1.85, hh = r * 2.02;
    head.moveTo(-w / 2 + 6, -hh / 2); head.arcTo(w / 2, -hh / 2, w / 2, hh / 2, 8); head.arcTo(w / 2, hh / 2, -w / 2, hh / 2, 10); head.arcTo(-w / 2, hh / 2, -w / 2, -hh / 2, 10); head.arcTo(-w / 2, -hh / 2, w / 2, -hh / 2, 8);
  } else if (c.head === 'oval') head.ellipse(0, 0, r * 0.9, r * 1.08, 0, 0, Math.PI * 2);
  else head.arc(0, 0, r, 0, Math.PI * 2);
  head.closePath();
  ctx.fillStyle = c.skin; ctx.fill(head);
  ctx.save(); ctx.clip(head);
  ctx.fillStyle = shade(c.skin, -0.12); ctx.beginPath(); ctx.arc(r * 0.9, r * 0.2, r * 0.6, 0, Math.PI * 2); ctx.fill();
  { const hl = ctx.createRadialGradient(-r * 0.4, -r * 0.5, 1, -r * 0.4, -r * 0.5, r * 0.9); hl.addColorStop(0, 'rgba(255,255,255,0.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); }
  if (has(c, 'monkey') && !back) { // paler muzzle and brow patch, like a langur / vanara child
    ctx.fillStyle = '#f9e0b0'; ctx.beginPath(); ctx.ellipse(turn * 8, 9.5, r * 0.62, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-4.2 + turn * 8, -3, 7.6, 6.6, 0, 0, Math.PI * 2); ctx.ellipse(4.2 + turn * 8, -3, 7.6, 6.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (!back) { ctx.fillStyle = 'rgba(255,120,120,0.28)'; for (const s of [-1, 1]) { if (turn > 0.7 && s < 0) continue; ctx.beginPath(); ctx.ellipse(s * r * 0.55 + turn * 7, r * 0.35, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
  ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(head);
  if (turn > 0.7 && !back) { // nose bump in profile
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.ellipse(r * 0.95, 2, 4, 3.3, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.stroke();
  }

  if (back) {
    if (c.hair !== 'bald') {
      ctx.fillStyle = c.hairColor; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 1.02, r * 0.95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (c.hair === 'bun') { ctx.beginPath(); ctx.arc(0, -r * 0.55, r * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      if (c.hair === 'turban') { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.ellipse(0, -r * 0.45, r * 1.12, r * 0.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      if (c.hair === 'cap') { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.ellipse(0, -r * 0.3, r * 1.05, r * 0.85, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); }
    }
  } else {
    // ----- face -----
    const fx = turn * 8;
    const open = po.blink > 0 ? 0 : ex.eye;
    const eyeR = c.eyes === 'big' ? 5.4 : c.eyes === 'narrow' ? 4.2 : 4.6;
    const lookX = clamp(po.lookX + (ex.lookX || 0), -2, 2), lookY = clamp(po.lookY + (ex.lookY || 0), -2, 2);
    const eyes = turn > 0.7 ? [1] : [-1, 1];
    for (const s of eyes) {
      const far = turn > 0 && s < 0;
      const ecx = s * 7.5 * (1 - turn * 0.35) + fx + (turn > 0.7 ? 2 : 0), ecy = -1;
      const sc = far ? 0.8 : 1;
      ctx.save(); ctx.translate(ecx, ecy); ctx.scale(sc, sc);
      if (open <= 0.05 || po.expr === 'laugh') {
        ctx.beginPath(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.1;
        if (po.expr === 'laugh' || po.expr === 'happy') ctx.arc(0, 1.5, eyeR * 0.8, Math.PI * 1.1, Math.PI * 1.9);
        else { ctx.moveTo(-eyeR, 0); ctx.quadraticCurveTo(0, 1.6, eyeR, 0); }
        ctx.stroke();
      } else {
        const eh = eyeR * (c.eyes === 'narrow' ? 0.75 : 1.08) * open;
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, eyeR, eh, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = lw * 0.8; ctx.strokeStyle = ink; ctx.stroke();
        ctx.save(); ctx.clip();
        const pr = eyeR * 0.55 * (ex.pupil || 1);
        ctx.fillStyle = '#1b1320'; ctx.beginPath(); ctx.arc(lookX * 1.3 + turn * 1.2, lookY * 1.1, pr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lookX * 1.3 + turn * 1.2 + pr * 0.35, lookY * 1.1 - pr * 0.4, pr * 0.32, 0, Math.PI * 2); ctx.fill();
        if (open < 0.7) { ctx.fillStyle = c.skin; ctx.fillRect(-eyeR - 1, -eh - 1, eyeR * 2 + 2, eh * (1.15 - open) * 1.2); }
        ctx.restore();
      }
      // brows
      const one = ex.browOne && s < 0 ? 0 : 1;
      const by = -eyeR * 1.55 - (ex.brow * one) * 0.8 - (po.browPop || 0);
      const inner = (ex.browIn || 0) * one;
      ctx.strokeStyle = c.hairColor === '#ffffff' ? ink : shade(c.hairColor, -0.2); ctx.lineWidth = lw * 1.5;
      ctx.beginPath(); ctx.moveTo(-s * eyeR * 1.0 - 0.5 * s, by + (s > 0 ? inner * 0.3 : inner * 0.3)); ctx.lineTo(s * eyeR * 1.0, by - inner * 0.0);
      ctx.moveTo(-s * eyeR, by + inner * 0.55); ctx.lineTo(s * eyeR, by - inner * 0.15);
      ctx.stroke();
      ctx.restore();
    }
    if (has(c, 'glasses')) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9;
      for (const s of eyes) { const far = turn > 0 && s < 0; ctx.beginPath(); ctx.arc(s * 7.5 * (1 - turn * 0.35) + fx + (turn > 0.7 ? 2 : 0), -1, 6.3 * (far ? 0.8 : 1), 0, Math.PI * 2); ctx.stroke(); }
      if (eyes.length === 2) { ctx.beginPath(); ctx.moveTo(-1.8 + fx, -2); ctx.lineTo(1.8 + fx, -2); ctx.stroke(); }
    }
    // nose
    if (turn <= 0.7) {
      ctx.strokeStyle = shade(c.skin, -0.35); ctx.lineWidth = lw * 0.9;
      ctx.beginPath(); ctx.moveTo(fx * 1.25 + 0.5, 3); ctx.quadraticCurveTo(fx * 1.25 + 3, 7, fx * 1.25 - 1, 7.5); ctx.stroke();
    }
    if (has(c, 'mustache')) {
      // big curled moustache
      ctx.fillStyle = c.hairColor === '#ffffff' ? '#ddd' : c.hairColor; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(fx * 1.2, 8.6);
        ctx.quadraticCurveTo(fx * 1.2 + sd * 6, 6.5, fx * 1.2 + sd * 10, 9.5);
        ctx.quadraticCurveTo(fx * 1.2 + sd * 11.5, 7.2, fx * 1.2 + sd * 10.5, 6.2);
        ctx.quadraticCurveTo(fx * 1.2 + sd * 13, 8.5, fx * 1.2 + sd * 10, 11.6);
        ctx.quadraticCurveTo(fx * 1.2 + sd * 5, 11.8, fx * 1.2, 10.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // mouth: opens by the real loudness of the voice (po.talk 0..1)
    const mx = fx * 1.15, my = 12.5;
    const talk = clamp(po.talk, 0, 1);
    const mw = 6.5 * (1 - turn * 0.35);
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.1;
    if (talk > 0.08 || ex.mouth === 'o' || ex.mouth === 'open' || ex.mouth === 'wavy') {
      let oh = Math.max(talk * 6.5, ex.mouth === 'o' ? 5 : ex.mouth === 'open' ? 6 : ex.mouth === 'wavy' ? 2.5 : 0);
      let ow = ex.mouth === 'o' ? 3.6 : mw * (0.75 + talk * 0.2);
      ctx.fillStyle = '#5a1f2b';
      ctx.beginPath();
      if (ex.mouth === 'open' || (ex.curve > 0.5 && talk > 0.08)) { ctx.moveTo(mx - ow, my - 1); ctx.quadraticCurveTo(mx, my - 2 + ex.curve, mx + ow, my - 1); ctx.quadraticCurveTo(mx, my + oh * 1.6, mx - ow, my - 1); }
      else ctx.ellipse(mx, my + oh * 0.2, ow, oh * 0.6 + 0.6, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#e76f7a'; ctx.beginPath(); ctx.ellipse(mx, my + oh * 0.9, ow * 0.6, oh * 0.45, 0, 0, 7); ctx.fill(); ctx.restore();
    } else if (ex.mouth === 'side') {
      ctx.beginPath(); ctx.moveTo(mx - mw * 0.7, my + 0.5); ctx.quadraticCurveTo(mx + mw * 0.2, my + 1.5 * ex.curve, mx + mw * 0.9, my - 2.2 * ex.curve); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(mx - mw, my); ctx.quadraticCurveTo(mx, my + ex.curve * 5, mx + mw, my); ctx.stroke();
    }
    if (ex.sweat) {
      ctx.fillStyle = '#9ad7ff'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      const sy = -r * 0.6 + ((t * 8) % 10);
      ctx.beginPath(); ctx.moveTo(r * 0.85, sy - 4); ctx.quadraticCurveTo(r * 0.85 + 3, sy + 1, r * 0.85, sy + 2); ctx.quadraticCurveTo(r * 0.85 - 3, sy + 1, r * 0.85, sy - 4); ctx.fill(); ctx.stroke();
    }
    if (has(c, 'mask')) { // cloth over nose and mouth
      ctx.fillStyle = '#2f2a2a'; ctx.strokeStyle = ink; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-r * 0.95 + fx * 0.6, 2.5); ctx.quadraticCurveTo(fx, 0.5, r * 0.95 + fx * 0.6, 2.5);
      ctx.quadraticCurveTo(r * 0.85, r * 0.95, fx, r * 1.02); ctx.quadraticCurveTo(-r * 0.85, r * 0.95, -r * 0.95 + fx * 0.6, 2.5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.moveTo(-r * 0.6, 9); ctx.lineTo(r * 0.6, 9); ctx.stroke();
    }
    if (has(c, 'bindi')) { ctx.fillStyle = '#d62828'; ctx.beginPath(); ctx.arc(fx * 0.9, -r * 0.42, 2.1, 0, Math.PI * 2); ctx.fill(); }
    drawHair(ctx, c, r, turn, false, true, ink, lw);
  }
  if (!back) headBefore(ctx, c, r, turn, ink, lw);
  if (has(c, 'mukut')) mukut(ctx, r, turn, back, ink, lw, t);
  if (has(c, 'kirita')) mukut(ctx, r, turn, back, ink, lw, t, false);
  if (!back) headAfter(ctx, c, r, turn, ink, lw);
  ctx.restore();

  arms.filter((a) => !behind(a)).forEach((a) => drawArm(a, a === heldArm));
  ctx.restore();
  return { u, P, top: y - P.total * u, headY: y + P.headY * u, headR: P.headR * u };
}

// Hair details drawn under the crown: Krishna's side curls, Hanuman's fur tuft and cheek fur.
function headBefore(ctx, c, r, turn, ink, lw) {
  const sides = turn > 0.7 ? [-1] : [-1, 1];
  if (has(c, 'curls')) {
    ctx.fillStyle = c.hairColor; ctx.strokeStyle = ink; ctx.lineWidth = lw;
    for (const sd of sides) {
      const bx = sd * r * 0.93 - turn * (sd < 0 ? 3 : 9);
      ctx.beginPath(); ctx.moveTo(bx - sd * 2, -r * 0.55); ctx.bezierCurveTo(bx + sd * 7, -r * 0.2, bx + sd * 6, r * 0.25, bx + sd * 1, r * 0.34); ctx.bezierCurveTo(bx - sd * 5, r * 0.4, bx - sd * 7, r * 0.05, bx - sd * 3, -r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx + sd * 0.5, r * 0.38, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  if (has(c, 'furtuft')) {
    ctx.fillStyle = c.hairColor; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round';
    const tx = -turn * 3;
    ctx.beginPath(); ctx.moveTo(-r * 0.62 + tx, -r * 0.7);
    const pts = [[-0.5, -1.18], [-0.3, -0.92], [-0.12, -1.42], [0.05, -0.98], [0.26, -1.34], [0.42, -0.95], [0.6, -1.12], [0.64, -0.7]];
    for (const [px, py] of pts) ctx.lineTo(px * r + tx, py * r);
    ctx.quadraticCurveTo(0, -r * 0.58, -r * 0.62 + tx, -r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(c.hairColor, 0.25); ctx.beginPath(); ctx.moveTo(-r * 0.1 + tx, -r * 0.98); ctx.lineTo(-r * 0.12 + tx, -r * 1.3); ctx.lineTo(r * 0.12 + tx, -r * 1.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c.skin, -0.08); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    for (const sd of sides) for (let k = 0; k < 3; k++) { const bx = sd * r * (0.97 - k * 0.02) - turn * (sd < 0 ? 3 : 9); const by = r * (0.22 + k * 0.2); ctx.beginPath(); ctx.moveTo(bx - sd * 2, by - 3); ctx.lineTo(bx + sd * 5, by + 1.2); ctx.lineTo(bx - sd * 2, by + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  }
}

// Face details drawn over the crown line: tilak, earrings.
function headAfter(ctx, c, r, turn, ink, lw) {
  const fx = turn * 8;
  if (has(c, 'tilak')) {
    const krishna = has(c, 'mukut');
    ctx.save(); ctx.translate(fx * 0.9, -r * 0.5);
    ctx.fillStyle = krishna ? '#fff3d6' : '#e63946'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.moveTo(-2.4, -3.6); ctx.quadraticCurveTo(0, -5.4, 2.4, -3.6); ctx.lineTo(1.2, 4.6); ctx.quadraticCurveTo(0, 6, -1.2, 4.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (krishna) { ctx.fillStyle = '#d9480f'; ctx.beginPath(); ctx.ellipse(0, 0.4, 0.9, 2.6, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  if (has(c, 'earrings')) {
    const sides = turn > 0.7 ? [-1] : [-1, 1];
    for (const sd of sides) { const ex = sd * r * 0.99 - turn * (sd < 0 ? 4 : 10); ctx.fillStyle = '#ffc83d'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.arc(ex, 8.2, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  }
}

// Krishna's gold crown with a peacock feather (mor-pankh); sits on top of the head, feather sways a little.
function mukut(ctx, r, turn, back, ink, lw, t, feather = true) {
  const sx = -turn * 2.5 + (turn > 0.7 ? -2 : 0);
  ctx.save(); ctx.translate(sx, 0);
  const sway = Math.sin(t * 1.7) * 2.2;
  // feather: stalk + eye
  if (feather) {
  ctx.strokeStyle = '#2f6b3a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 1.05); ctx.quadraticCurveTo(r * 0.6 + sway, -r * 1.55, r * 0.5 + sway * 1.5, -r * 2.05); ctx.stroke();
  ctx.save(); ctx.translate(r * 0.5 + sway * 1.5, -r * 2.15); ctx.rotate(0.35 + sway * 0.03);
  ctx.fillStyle = '#2e8a8f'; ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = ink; ctx.stroke();
  ctx.fillStyle = '#1f5f8b'; ctx.beginPath(); ctx.ellipse(0, 0.5, 3.4, 5.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.ellipse(0, 1, 1.9, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  }
  // crown band with three points
  const b = new Path2D();
  b.moveTo(-r * 0.78, -r * 0.5); b.lineTo(-r * 0.7, -r * 0.98); b.lineTo(-r * 0.38, -r * 0.8); b.lineTo(-r * 0.18, -r * 1.2); b.lineTo(r * 0.1, -r * 0.84);
  b.lineTo(r * 0.38, -r * 1.14); b.lineTo(r * 0.56, -r * 0.8); b.lineTo(r * 0.78, -r * 0.98); b.lineTo(r * 0.8, -r * 0.5);
  b.quadraticCurveTo(0, -r * 0.62, -r * 0.78, -r * 0.5); b.closePath();
  const g = ctx.createLinearGradient(0, -r * 1.2, 0, -r * 0.5); g.addColorStop(0, '#fff0a8'); g.addColorStop(1, '#e0a010');
  ctx.fillStyle = g; ctx.fill(b); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(b);
  if (!back) { ctx.fillStyle = feather ? '#d9480f' : '#c1121f'; for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.arc(k * r, -r * 0.68, 1.9, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}

// Seeded, deterministic "life": blinks every ~2-5 s, eye darts every ~1-2 s (RULES 7.2)
export function lifeFor(c, t) {
  const seed = strSeed(c.id || c.name);
  // one blink per 3.5 s window, at a seeded moment inside it → gaps of ~0.7-6 s, average 3.5
  const win = Math.floor(t / 3.5);
  const at = win * 3.5 + 0.3 + hash(seed + win * 13.7) * 2.9;
  const blink = t >= at && t < at + 0.13 ? 1 : 0;
  const dart = Math.floor(t / (1 + hash(seed) * 1));
  const lookX = (hash(seed + dart * 7.1) - 0.5) * 2.2;
  const lookY = (hash(seed + dart * 3.7) - 0.5) * 1.2;
  return { blink, lookX, lookY, sway: noise1(t * 0.7, seed) };
}
