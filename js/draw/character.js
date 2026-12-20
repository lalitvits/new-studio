// A character is code + data (RULES 8.5): design params from the locked sheet + a pose contract per frame.
// Drawn in "units": feet at (0,0), total height ~100 units, y up = negative.
import { drawProp } from './props.js';
import { clamp, lerp, noise1, hash, strSeed } from '../util.js';

const BODY = {
  slim: { sw: 25, hw: 22, leg: 30, torso: 30 },
  round: { sw: 30, hw: 36, leg: 27, torso: 31, belly: true },
  tall: { sw: 24, hw: 21, leg: 36, torso: 31 },
  stocky: { sw: 34, hw: 28, leg: 26, torso: 30 },
};

export const has = (c, a) => String(c.accessory || '').split('+').includes(a);

export function proportions(c) {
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
};

function drawHair(ctx, c, r, turn, back, front, ink, lw) {
  const col = c.hairColor;
  ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = lw;
  const hx = -turn * 3; // hair mass shifts to the back of the head when turned
  const path = (fn) => { ctx.beginPath(); fn(); ctx.fill(); ctx.stroke(); };
  if (c.hair === 'bald') {
    if (!front) return;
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
  // ----- legs -----
  const legW = c.body === 'round' ? 10 : 8.5;
  for (const s of [-1, 1]) {
    const swing = po.walk ? Math.sin(wp + (s > 0 ? 0 : Math.PI)) * 7 * po.walk : 0;
    const lift = po.walk ? Math.max(0, Math.sin(wp + (s > 0 ? 0 : Math.PI))) * 3 * po.walk : 0;
    const hipX = s * (P.hw / 2 - legW / 2 + (turn ? -turn * s * 3 : 0));
    const footX = hipX + swing + (turn ? turn * 3 : 0);
    stroke2(ctx, [{ x: hipX, y: P.hipY + 2 }, { x: footX, y: -legW / 2 - lift }], legW, c.pants, ink, lw);
    ctx.fillStyle = '#2b2118';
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
      if (po.arm === 'head' || po.arm === 'shrug' || po.arm === 'throat') return Math.abs(a.x) > Math.abs(b.x) ? a : b;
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
    if (has(c, 'bangles')) for (const f of [0.35, 0.6]) { // glass bangles on the wrist
      ctx.strokeStyle = f < 0.5 ? c.accent : '#ffd23f'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(lerp(wrist.x, hand.x, f), lerp(wrist.y, hand.y, f), 4.6, 2.2, Math.atan2(hand.y - wrist.y, hand.x - wrist.x) + Math.PI / 2, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = ink; ctx.lineWidth = lw;
    if (withHeld && po.held !== 'none') {
      ctx.save();
      // the fist grips the prop's edge, so fingers never cover the screen / text
      const size = { paper: 26, sign: 26, laptop: 26, battery: 20, sack: 24, hammer: 20, buckle: 14, lock: 14, jhara: 18, thali: 22, bucket: 22, kadhai: 22 }[po.held] || 15;
      const grip = { phone: [3.6, -1], paper: [9.5, -7], sign: [0, -14], laptop: [0, -4], cup: [5, -1], key: [4, 0], router: [5, -2],
        battery: [0, 7], sack: [3, 12], hammer: [2, -7], buckle: [4, -4], lock: [3, -2], jhara: [2, 2], thali: [6, -6], bucket: [0, 9], kadhai: [0, -2] }[po.held] || [0, 0];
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
  ctx.restore();

  arms.filter((a) => !behind(a)).forEach((a) => drawArm(a, a === heldArm));
  ctx.restore();
  return { u, P, top: y - P.total * u, headY: y + P.headY * u, headR: P.headR * u };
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
