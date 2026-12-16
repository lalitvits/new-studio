// Props that matter to the gag: drawn large and readable (RULES 9). Origin = where the hand holds it.

export function roundRect(ctx, x, y, w, hgt, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + hgt, r);
  ctx.arcTo(x + w, y + hgt, x, y + hgt, r);
  ctx.arcTo(x, y + hgt, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function inkFill(ctx, fill, ink, lw) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
}

function screenText(ctx, text, x, y, w, size, color = '#1d1b2a') {
  const lines = String(text || '').split('\n');
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    let s = size;
    ctx.font = `800 ${s}px ${FONT}`;
    while (ctx.measureText(ln).width > w * 0.9 && s > 4) { s *= 0.9; ctx.font = `800 ${s}px ${FONT}`; }
    if (/incorrect|wrong|no wi-?fi/i.test(ln)) ctx.fillStyle = '#e63946';
    else if (/connected|✓/i.test(ln)) ctx.fillStyle = '#2a9d8f';
    else ctx.fillStyle = color;
    ctx.fillText(ln, x, y + (i - (lines.length - 1) / 2) * size * 1.25);
  });
}

export let FONT = '"Baloo 2", "Arial Rounded MT Bold", "Arial Black", sans-serif';
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui']);
// "Baloo 2, Arial Black, sans-serif" → '"Baloo 2", "Arial Black", sans-serif' (unquoted names with digits are invalid CSS)
export function cssFont(f) {
  return String(f || 'sans-serif').split(',').map((x) => x.trim()).filter(Boolean)
    .map((x) => (/^["']/.test(x) || GENERIC.has(x) ? x : `"${x}"`)).join(', ');
}
export function setFont(f) { FONT = cssFont(f); }

// size: overall height in px of the prop at this zoom; t: seconds for little animations
export function drawProp(ctx, kind, { size = 60, text = '', t = 0, ink = '#1f1a2e', lw = 4, accent = '#4ea8de' } = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const s = size;
  switch (kind) {
    case 'phone': {
      const w = s * 0.52;
      roundRect(ctx, -w / 2, -s / 2, w, s, s * 0.08); inkFill(ctx, '#2b2d42', ink, lw);
      roundRect(ctx, -w / 2 + s * 0.04, -s / 2 + s * 0.08, w - s * 0.08, s * 0.8, s * 0.03);
      ctx.fillStyle = '#eaf6ff'; ctx.fill();
      if (text) screenText(ctx, text, 0, -s * 0.02, w - s * 0.08, s * 0.11);
      else {
        // wifi icon with searching bars
        const k = Math.floor(t * 3) % 4;
        ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = s * 0.03;
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = i < k ? 1 : 0.25;
          ctx.beginPath(); ctx.arc(0, s * 0.08, s * (0.06 + i * 0.06), -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'cup': {
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.35); ctx.lineTo(s * 0.3, -s * 0.35); ctx.lineTo(s * 0.24, s * 0.35); ctx.lineTo(-s * 0.24, s * 0.35); ctx.closePath();
      inkFill(ctx, '#fdf0d5', ink, lw);
      ctx.beginPath(); ctx.arc(s * 0.36, 0, s * 0.13, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = ink; ctx.stroke();
      ctx.globalAlpha = 0.55; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.05;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        const ox = (i - 0.5) * s * 0.2;
        for (let y = 0; y < s * 0.5; y += 2) ctx.lineTo(ox + Math.sin(y / (s * 0.08) + t * 4 + i) * s * 0.05, -s * 0.45 - y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'paper': {
      ctx.rotate(-0.08);
      roundRect(ctx, -s * 0.38, -s / 2, s * 0.76, s, s * 0.03); inkFill(ctx, '#ffffff', ink, lw);
      if (text) screenText(ctx, text, 0, 0, s * 0.7, s * 0.12);
      else { ctx.strokeStyle = '#b7c0cc'; ctx.lineWidth = s * 0.025; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.32 + i * s * 0.12); ctx.lineTo(s * 0.28, -s * 0.32 + i * s * 0.12); ctx.stroke(); } }
      break;
    }
    case 'key': {
      ctx.beginPath(); ctx.arc(-s * 0.2, 0, s * 0.18, 0, Math.PI * 2); inkFill(ctx, '#f2cc8f', ink, lw);
      roundRect(ctx, -s * 0.04, -s * 0.05, s * 0.5, s * 0.1, s * 0.03); inkFill(ctx, '#f2cc8f', ink, lw);
      break;
    }
    case 'laptop': {
      roundRect(ctx, -s * 0.5, -s * 0.55, s, s * 0.62, s * 0.04); inkFill(ctx, '#3d405b', ink, lw);
      roundRect(ctx, -s * 0.45, -s * 0.5, s * 0.9, s * 0.52, s * 0.02); ctx.fillStyle = '#dff1ff'; ctx.fill();
      if (text) screenText(ctx, text, 0, -s * 0.24, s * 0.85, s * 0.1);
      roundRect(ctx, -s * 0.6, s * 0.07, s * 1.2, s * 0.1, s * 0.03); inkFill(ctx, '#8d99ae', ink, lw);
      break;
    }
    case 'router': {
      roundRect(ctx, -s * 0.5, -s * 0.15, s, s * 0.3, s * 0.06); inkFill(ctx, '#f8f9fa', ink, lw);
      for (const dx of [-0.35, 0.35]) { ctx.beginPath(); ctx.moveTo(s * dx, -s * 0.15); ctx.lineTo(s * dx * 1.1, -s * 0.6); ctx.lineWidth = lw * 2; ctx.strokeStyle = ink; ctx.stroke(); }
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-s * 0.25 + i * s * 0.15, 0, s * 0.035, 0, 7); ctx.fillStyle = Math.sin(t * 9 + i * 2) > 0 ? '#2ee59d' : '#0b6e4f'; ctx.fill(); }
      break;
    }
    case 'sign': {
      const w = s * 1.6;
      ctx.fillStyle = '#6b4f3a'; ctx.fillRect(-s * 0.04, 0, s * 0.08, s * 1.6); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.strokeRect(-s * 0.04, 0, s * 0.08, s * 1.6);
      roundRect(ctx, -w / 2, -s * 0.45, w, s * 0.5, s * 0.06); inkFill(ctx, '#fdf0d5', ink, lw);
      if (text) screenText(ctx, text, 0, -s * 0.2, w * 0.95, s * 0.17, '#3d2b1f');
      break;
    }
    default: break;
  }
  ctx.restore();
}
