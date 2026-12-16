import { h, badge } from '../util.js';
import { blankCharacter, EXPRESSIONS, save } from '../store.js';
import { field, rule, btn, toast, ask } from '../ui.js';
import { drawTurnaround } from '../draw/renderer.js';
import { drawCharacter, pose, lifeFor } from '../draw/character.js';
import { anim } from '../runtime.js';

const OPTS = {
  age: ['adult', 'child'], body: ['slim', 'round', 'tall', 'stocky'], head: ['round', 'oval', 'square'],
  hair: ['short', 'messy', 'bun', 'long', 'curly', 'cap', 'turban', 'bald'], eyes: ['round', 'big', 'narrow'],
  accessory: ['none', 'glasses', 'scarf', 'mustache', 'mask', 'sash', 'bindi', 'glasses+sash+bindi', 'mustache+mask'],
};

export function renderCharacters(p, root) {
  const se = p.series;
  root.append(
    h('div', { class: 'head' }, h('h2', {}, '3 · Style guide + characters'),
      h('p', {}, 'Decide the style ONCE per series. Design each character, check the turnaround sheet, then lock it. Scenes draw only from the locked sheet.')),
    h('section', { class: 'card' }, h('h3', {}, 'Style guide (series)'),
      h('div', { class: 'grid g4' },
        field(se, 'name', { label: 'Series name' }),
        field(se, 'outline', { label: 'Outline px (on 1080 wide)', type: 'number', min: 0, max: 10, rerender: true, hint: '4-6 px' }),
        field(se, 'ink', { label: 'Ink colour', type: 'color', rerender: true }),
        field(se, 'shake', { label: 'Handheld shake (0-1)', type: 'number', step: 0.05, min: 0, max: 1, hint: '≈0.2; more only for a shock' })),
      field(se, 'font', { label: 'Text font (one bold family)' }),
      h('div', { class: 'field' }, h('span', { class: 'lbl' }, `Palette (${se.palette.length} colours, keep 8-12)`),
        h('div', { class: 'palette' }, se.palette.map((c, i) => h('span', { class: 'sw' },
          h('input', { type: 'color', value: c, oninput: (e) => { se.palette[i] = e.target.value; save(false); } }),
          h('button', { class: 'x', title: 'remove', onclick: () => { se.palette.splice(i, 1); save(true); } }, '×'))),
          btn('+', () => { se.palette.push('#888888'); save(true); }, 'ghost xs'))),
      badge(se.palette.length >= 8 && se.palette.length <= 12, se.palette.length >= 8 && se.palette.length <= 12 ? 'palette size ok' : 'palette should be 8-12 colours'),
      rule('2', 'Faces stay neutral and natural; no colour grade turns a face orange or blue. Round, bouncy shapes; big heads.')),
  );

  p.characters.forEach((c, idx) => root.append(characterCard(p, c, idx)));
  root.append(h('div', { class: 'row' },
    btn('+ New character', () => { p.characters.push(blankCharacter(`Character ${p.characters.length + 1}`)); save(true); }, 'primary'),
    rule('8', 'Brief per character: age, job, attitude, what he wants, ONE visual hook. Vary body, height, head, hair and colours so you can tell them apart in silhouette.')));
  if (p.characters.length) root.append(audit(p));
}

function characterCard(p, c, idx) {
  const lock = c.locked;
  const cv = h('canvas', { width: 960, height: 420, class: 'turn' });
  const ex = h('canvas', { width: 960, height: 170, class: 'turn' });
  let expr = 'neutral';
  anim(cv, (t) => {
    drawTurnaround(cv.getContext('2d'), c, p.series.ink, p.series.outline, t, expr);
    const x = ex.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fbf4e8'; x.fillRect(0, 0, 960, 170);
    EXPRESSIONS.forEach((e, i) => {
      const cx = 960 / EXPRESSIONS.length * (i + 0.5);
      x.save(); x.beginPath(); x.rect(cx - 53, 0, 106, 150); x.clip();
      const life = lifeFor(c, t + i);
      drawCharacter(x, c, pose({ expr: e, t, blink: life.blink, talk: e === 'laugh' ? 0.5 + 0.4 * Math.sin(t * 12) : 0 }), { x: cx, y: 320, height: 300, ink: p.series.ink, outline: 2.5 });
      x.restore();
      x.fillStyle = '#333'; x.font = '700 12px sans-serif'; x.textAlign = 'center'; x.fillText(e, cx, 164);
    });
  });
  const f = (key, o) => { const el = field(c, key, o); if (lock) el.querySelectorAll('input,select,textarea').forEach((i) => (i.disabled = true)); return el; };
  return h('section', { class: 'card char' + (lock ? ' locked' : '') },
    h('div', { class: 'row between' }, h('h3', {}, `${c.name} ${lock ? '🔒 locked' : ''}`),
      h('div', { class: 'row' },
        btn(lock ? 'Unlock to edit' : 'Lock (turnaround OK)', () => { c.locked = !c.locked; save(true); toast(c.locked ? `${c.name} locked` : 'Unlocked'); }, lock ? 'ghost' : 'primary'),
        btn('Delete', async () => { if (await ask(`Delete ${c.name}?`, { ok: 'Delete' })) { p.characters.splice(idx, 1); save(true); } }, 'ghost'))),
    h('div', { class: 'grid g2 wide-left' },
      h('div', {}, cv, ex, h('small', {}, 'Turnaround: front · 3/4 · side · back, same proportions (red guide lines). Expression set below.')),
      h('div', {},
        h('div', { class: 'grid g2' }, f('name', { label: 'Name', rerender: false }), f('age', { label: 'Age', type: 'select', options: OPTS.age, rerender: true })),
        f('brief', { label: 'One-line brief', placeholder: '24, unemployed, cocky, wants free Wi-Fi; hook: orange hoodie' }),
        h('div', { class: 'grid g3' },
          f('body', { label: 'Body', type: 'select', options: OPTS.body }),
          f('head', { label: 'Head', type: 'select', options: OPTS.head }),
          f('hair', { label: 'Hair / headwear', type: 'select', options: OPTS.hair }),
          f('eyes', { label: 'Eyes', type: 'select', options: OPTS.eyes }),
          f('accessory', { label: 'Visual hook', type: 'select', options: OPTS.accessory }),
          f('height', { label: 'Height ×', type: 'number', step: 0.02, min: 0.6, max: 1.2, hint: c.age === 'child' ? 'child ≈ 0.7 of adult (auto)' : '' })),
        h('div', { class: 'grid g6 colors' },
          f('skin', { label: 'Skin', type: 'color' }), f('hairColor', { label: 'Hair', type: 'color' }), f('shirt', { label: 'Top', type: 'color' }),
          f('pants', { label: 'Bottom', type: 'color' }), f('accent', { label: 'Accent', type: 'color' }), f('captionColor', { label: 'Caption', type: 'color' })),
        f('direction', { label: 'Voice acting direction', placeholder: 'young, cocky, cracks into panic when shocked' }))));
}

function audit(p) {
  const cv = h('canvas', { width: 1100, height: 380, class: 'turn' });
  anim(cv, (t) => {
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#efe6d6'; ctx.fillRect(0, 0, cv.width, cv.height);
    const n = p.characters.length;
    p.characters.forEach((c, i) => {
      ['front', 'side'].forEach((v, k) => {
        const x = (cv.width / (n * 2)) * (i * 2 + k + 0.5);
        drawCharacter(ctx, c, pose({ view: v, t, blink: lifeFor(c, t).blink }), { x, y: 360, height: 330, ink: p.series.ink, outline: 2.5 });
      });
      ctx.fillStyle = '#222'; ctx.font = '700 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(c.name, (cv.width / n) * (i + 0.5), 20);
    });
    // silhouette strip
  });
  const sig = p.characters.map((c) => `${c.body}|${c.hair}|${c.shirt}|${c.head}`);
  const distinct = new Set(sig).size === sig.length;
  return h('section', { class: 'card' }, h('h3', {}, 'Audit: everyone side by side (front + side)'), cv,
    h('div', { class: 'row' },
      badge(distinct, distinct ? 'distinct designs' : 'two characters share body+hair+top+head'),
      badge(p.characters.every((c) => c.locked), p.characters.every((c) => c.locked) ? 'all locked' : 'lock every character before building scenes'),
      badge(p.characters.every((c) => c.brief.trim()), 'brief per character')),
    rule('8.9', 'Same style? Distinct? Right sizes? Fix before scenes.'));
}
