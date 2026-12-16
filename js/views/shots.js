import { h, badge, fmt, tokens } from '../util.js';
import { ANGLES, ANGLE_NAMES, MOVES, PLACES, EXPRESSIONS, ARMS, VIEWS, PROPS, blankShot, shotChar, save } from '../store.js';
import { field, rule, btn, toast, ask } from '../ui.js';
import { scriptWords, timeline } from '../analysis.js';
import { renderFrame } from '../draw/renderer.js';
import { anim, state as appState } from '../runtime.js';

const NEXT_ANGLE = { wide: 'closeup', closeup: 'medium', medium: 'macro', macro: 'reaction', reaction: 'low', low: 'ots', ots: 'top', top: 'wide' };

function autoShots(p) {
  const shots = [];
  let angle = 'medium';
  p.script.lines.forEach((l, li) => {
    const ws = tokens(l.text);
    let start = 0;
    ws.forEach((w, wi) => {
      const end = /[.:;,!?]["”]?$/.test(w) || wi === ws.length - 1;
      if (!end) return;
      if (wi - start >= 1 || ws.length <= 2 || start === 0) {
        const s = blankShot(li, start);
        s.angle = angle;
        angle = NEXT_ANGLE[angle];
        s.move = ['push-in', 'drift', 'pan-right', 'pull-out', 'rise', 'pan-left'][shots.length % 6];
        const ch = p.characters.find((c) => c.name.toUpperCase() === l.speaker.toUpperCase()) || p.characters[0];
        if (ch && s.angle !== 'macro') s.chars.push(shotChar(ch.id, 0));
        if (s.angle === 'ots' && p.characters[1]) { s.chars.unshift({ ...shotChar(p.characters[0].id, -0.4), view: 'back' }); s.chars[1] = shotChar(p.characters[1].id, 0.2); }
        s.visual = ws.slice(start, wi + 1).join(' ');
        shots.push(s);
      }
      start = wi + 1;
    });
  });
  return shots;
}

export function renderShots(p, root) {
  const tl = timeline(p);
  const words = scriptWords(p);
  const wordOpts = words.map((w) => [`${w.line}:${w.word}`, `L${w.line + 1} · ${w.text}  (${fmt(tl.words[w.idx]?.t, 2)}s)`]);
  const byId = Object.fromEntries(tl.shots.map((s, k) => [s.shot.id, { ...s, order: k }]));
  appState.selShot = Math.min(appState.selShot ?? 0, Math.max(0, p.shots.length - 1));
  const sel = p.shots[appState.selShot];

  const preview = h('canvas', { width: 360, height: 640, class: 'phone' });
  if (sel) {
    const e = byId[sel.id];
    anim(preview, (t) => {
      const span = Math.max(0.6, e.dur);
      const tt = e.start + ((t % (span + 0.4)) / (span + 0.4)) * span;
      renderFrame(preview.getContext('2d'), p, tl, Math.min(tt, e.end - 0.01), { safe: appState.safe, env: p.voice.env, envRate: p.voice.envRate || 60 });
    });
  }

  const list = h('div', { class: 'shotlist' }, tl.shots.map((e, k) => {
    const s = e.shot;
    const i = p.shots.indexOf(s);
    const prev = tl.shots[k - 1];
    const rep = prev && prev.shot.angle === s.angle;
    return h('div', { class: 'shotrow' + (i === appState.selShot ? ' sel' : ''), onclick: () => { appState.selShot = i; save(true); } },
      h('b', {}, `#${i + 1}`), h('span', {}, fmt(e.start, 1) + 's'),
      h('span', { class: 'angle' }, s.angle), h('span', {}, s.move), h('span', {}, s.place),
      h('span', { class: 'trig' }, `“${words[tl.words.findIndex((w) => w.line === s.trigger.line && w.word === s.trigger.word)]?.text || '?'}”`),
      badge(e.dur >= 1.2 && e.dur <= 5.2 ? true : e.dur > 5.2 ? false : null, fmt(e.dur, 1) + 's'),
      rep ? badge(false, 'same angle') : null,
      !s.chars.length && s.angle !== 'macro' ? badge(null, 'no person') : null);
  }));

  root.append(
    h('div', { class: 'head' }, h('h2', {}, '5 · Shot list + camera plan'),
      h('p', {}, 'One picture per clause. Each shot starts ON its trigger word (from the word clock). Never the same angle twice in a row; 6+ kinds of angle; a new picture every 3-5 s.')),
    h('div', { class: 'row' },
      btn('+ Shot', () => { const last = p.shots.at(-1); const s = blankShot(last ? last.trigger.line : 0, last ? last.trigger.word + 1 : 0); p.shots.push(s); appState.selShot = p.shots.length - 1; save(true); }, 'primary'),
      btn('Auto shot list from script (one per clause)', async () => { if (!p.shots.length || await ask('Replace the current shot list?', { ok: 'Replace' })) { p.shots = autoShots(p); appState.selShot = 0; save(true); toast(`${p.shots.length} shots`); } }),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!appState.safe, onchange: (e) => { appState.safe = e.target.checked; } }), ' show safe area')),
    h('div', { class: 'shotgrid' },
      h('section', { class: 'card' }, h('h3', {}, 'Timeline order'), list,
        rule('4.3', 'Wide · medium in depth · face close-up · over-the-shoulder · macro insert · low angle · top-down · reaction pan. Alternate wide ↔ close.')),
      sel ? editor(p, sel, wordOpts, byId[sel.id]) : h('section', { class: 'card' }, 'No shots yet.'),
      h('section', { class: 'card sticky' }, h('h3', {}, sel ? `Shot #${appState.selShot + 1} preview` : 'Preview'), preview, h('small', {}, 'Loops this shot with the dissolves. Full player in “Preview”.'))),
  );
}

function editor(p, s, wordOpts, e) {
  const trig = h('select', { onchange: (ev) => { const [l, w] = ev.target.value.split(':').map(Number); s.trigger = { line: l, word: w }; save(true); } },
    wordOpts.map(([v, l]) => h('option', { value: v, selected: v === `${s.trigger.line}:${s.trigger.word}` }, l)));
  const i = p.shots.indexOf(s);
  return h('section', { class: 'card' },
    h('div', { class: 'row between' }, h('h3', {}, `Shot #${i + 1} · ${ANGLE_NAMES[s.angle]}`),
      h('div', { class: 'row' },
        btn('Duplicate', () => { const c = JSON.parse(JSON.stringify(s)); c.id = s.id + 'b'; p.shots.splice(i + 1, 0, c); save(true); }, 'ghost'),
        btn('Delete', () => { p.shots.splice(i, 1); save(true); }, 'ghost'))),
    h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Trigger word (the shot starts on this word)'), trig),
    h('div', { class: 'grid g3' },
      field(s, 'offset', { label: 'Offset from word (s)', type: 'number', step: 0.05, rerender: true, hint: 'e.g. +0.4 for a reaction beat' }),
      field(s, 'place', { label: 'Place', type: 'select', options: PLACES, rerender: true }),
      field(s, 'light', { label: 'Light', type: 'select', options: ['day', 'night'], rerender: true }),
      field(s, 'angle', { label: 'Angle', type: 'select', options: ANGLES.map((a) => [a, ANGLE_NAMES[a]]), rerender: true }),
      field(s, 'move', { label: 'Camera move', type: 'select', options: MOVES, rerender: true }),
      field(s, 'sign', { label: 'Sign text (door/street)', rerender: true }),
      field(s, 'signX', { label: 'Sign position x (-1…1)', type: 'number', step: 0.05, min: -1, max: 1, rerender: true })),
    h('div', { class: 'grid g2' },
      field(s.prop, 'kind', { label: 'Key prop', type: 'select', options: PROPS, rerender: true }),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Prop text (phone screen, paper…; type \\n for a new line)'),
        h('input', { value: (s.prop.text || '').replace(/\n/g, '\\n'), onchange: (ev) => { s.prop.text = ev.target.value.replace(/\\n/g, '\n'); save(true); } }))),
    field(s, 'action', { label: 'What happens (on the word)', placeholder: 'Bunty waves phone at the ceiling' }),
    field(s, 'visual', { label: 'Nouns this shot shows (for the “every noun has a visual” check)', placeholder: 'phone password door', rerender: false }),
    h('div', { class: 'grid g2' }, field(s, 'fg', { label: 'Foreground (depth)', placeholder: 'blurred plant, table edge' }), field(s, 'bg', { label: 'Background life', placeholder: 'cars, curtains, steam' })),
    h('h4', {}, 'People in the shot'),
    s.chars.map((sc, k) => h('div', { class: 'charrow' },
      field(sc, 'id', { type: 'select', options: p.characters.map((c) => [c.id, c.name]), rerender: true }),
      field(sc, 'x', { label: 'x (-1…1)', type: 'number', step: 0.05, min: -1, max: 1, rerender: true }),
      field(sc, 'enterFrom', { label: 'walk in', type: 'select', options: [[0, 'no'], [-1, 'from left'], [1, 'from right']], rerender: true }),
      field(sc, 'view', { label: 'view', type: 'select', options: VIEWS, rerender: true }),
      field(sc, 'expr', { label: 'face', type: 'select', options: EXPRESSIONS, rerender: true }),
      field(sc, 'arm', { label: 'gesture', type: 'select', options: ARMS, rerender: true }),
      field(sc, 'held', { label: 'holds', type: 'select', options: PROPS, rerender: true }),
      btn('✕', () => { s.chars.splice(k, 1); save(true); }, 'ghost xs'))),
    p.characters.length ? btn('+ Person', () => { s.chars.push(shotChar(p.characters[0].id, s.chars.length ? 0.3 : 0)); save(true); }, 'ghost') : h('small', {}, 'Design characters first (step 3).'),
    s.angle === 'ots' ? h('small', {}, 'Over-the-shoulder: the FIRST person is the blurred shoulder in front (use view “back”); the camera frames the second.') : null,
    s.angle === 'macro' ? h('small', {}, 'Macro insert: the key prop fills the frame in the first person’s hand.') : null,
    h('small', {}, `Starts ${fmt(e.start, 2)} s · lasts ${fmt(e.dur, 2)} s`),
  );
}
