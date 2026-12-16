import { h, badge, fmt, uid, download } from '../util.js';
import { save } from '../store.js';
import { field, rule, btn, toast } from '../ui.js';
import { timeline } from '../analysis.js';

const KINDS = [['ambience', 'Ambience / room tone'], ['cue', 'Action cue'], ['gag', 'Gag sound'], ['silence', 'Planned silence'], ['music', 'Music (low, ducked)']];
const LICENCES = ['CC0', 'CC-BY (credit)', 'own recording', 'generated', 'unknown'];

export function soundTimes(p, tl) {
  return p.sounds.map((s) => {
    const e = tl.shots.find((x) => x.i === +s.shot) || tl.shots[0];
    const at = e ? e.start + (+s.offset || 0) : 0;
    return { ...s, at, end: s.until !== '' && s.until !== undefined ? +s.until : null };
  });
}

export function creditsText(p) {
  const rows = p.sounds.filter((s) => s.kind !== 'silence');
  return ['# CREDITS · ' + (p.script.title || p.name), '', ...rows.map((s) => `- ${s.name}: ${s.source || '?'} ${s.url || ''} · licence ${s.licence || '?'}`)].join('\n');
}

export function renderSound(p, root) {
  const tl = timeline(p);
  const times = soundTimes(p, tl);
  const shotOpts = tl.shots.map((e) => [e.i, `#${e.i + 1} at ${fmt(e.start, 1)}s · ${e.shot.angle}`]);
  root.append(
    h('div', { class: 'head' }, h('h2', {}, '6 · Sound list'),
      h('p', {}, 'Ambience per place, one cue per action, gag sounds only if deliberate. Real recordings with a licence that allows monetised video (CC0 from Freesound). Placed on the beat: each sound is pinned to a shot, so it moves with its word.')),
    rule('10', 'Voice loudest · hits 6-10 dB under voice · room tone 20-25 dB under · duck under the voice · silence 0.3-0.6 s before the punchline. No whoosh on every cut.'),
    h('section', { class: 'card' },
      h('div', { class: 'soundhead' }, ['Sound', 'Kind', 'Shot (beat)', 'Offset s', 'At', 'Until s', 'Source', 'Licence', 'URL', '']),
      p.sounds.map((s, i) => h('div', { class: 'soundrow' },
        field(s, 'name', {}),
        field(s, 'kind', { type: 'select', options: KINDS, rerender: true }),
        field(s, 'shot', { type: 'select', options: shotOpts, rerender: true }),
        field(s, 'offset', { type: 'number', step: 0.05, rerender: true }),
        h('span', { class: 'at' }, fmt(times[i].at, 2) + 's'),
        field(s, 'until', { type: 'text', placeholder: s.kind === 'ambience' ? 'end' : '' }),
        field(s, 'source', { placeholder: 'freesound.org' }),
        field(s, 'licence', { type: 'select', options: LICENCES, rerender: true }),
        field(s, 'url', { placeholder: 'https://…' }),
        btn('✕', () => { p.sounds.splice(i, 1); save(true); }, 'ghost xs'))),
      h('div', { class: 'row' },
        btn('+ Sound', () => { p.sounds.push({ id: uid('a'), name: 'New sound', kind: 'cue', shot: tl.shots[0]?.i || 0, offset: 0, source: 'freesound.org', licence: 'CC0', url: '', until: '' }); save(true); }, 'primary'),
        btn('Download CREDITS.md', () => download('CREDITS.md', creditsText(p), 'text/markdown')),
        btn('Copy credits', () => { navigator.clipboard?.writeText(creditsText(p)); toast('Copied'); }))),
    h('section', { class: 'card' }, h('h3', {}, 'Checks'),
      h('div', { class: 'row' },
        badge(p.sounds.some((s) => s.kind === 'ambience'), 'room tone'),
        badge(p.sounds.some((s) => s.kind === 'silence'), 'silence before punchline'),
        badge(p.sounds.every((s) => s.kind === 'silence' || !/unknown/.test(s.licence)), 'every licence known'),
        badge(p.sounds.filter((s) => s.kind === 'cue' || s.kind === 'gag').length <= tl.shots.length ? true : null, 'not a sound on every move'))),
  );
}
