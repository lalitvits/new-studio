import { h, tokens, badge, fmt, download } from '../util.js';
import { SCORE_ITEMS, FEELINGS, save } from '../store.js';
import { field, rule, btn, toast } from '../ui.js';
import { scriptStats, timeline } from '../analysis.js';

export function scriptMarkdown(p) {
  const st = scriptStats(p);
  const prev = p.script.versions.at(-1)?.lines || null;
  const share = p.ideas[p.chosenIdea];
  const shareN = share ? ['pain', 'sendTo', 'hero', 'twist'].filter((k) => share[k]?.trim()).length : 0;
  const out = [];
  out.push(`**${p.script.title || p.name}** · ${st.words} words · ~${Math.round(timeline(p).duration)} seconds (limit ${p.script.limit})`);
  out.push(`*Frame 0: ${p.script.frame0 || '…'}*  · share test ${shareN}/4 · the feeling: ${p.script.feeling}`);
  p.script.lines.forEach((l, i) => {
    const changed = prev && (!prev[i] || prev[i].text !== l.text || prev[i].speaker !== l.speaker);
    out.push(`${i + 1} ${l.speaker}: ${l.text}${l.punch ? '   ← punchline' : ''}${l.beatAfter ? `   [hold ${l.beatAfter}s]` : ''}${changed ? ' **(new)**' : ''}`);
  });
  out.push(`Ending / loop: ${p.script.ending || '…'}`);
  out.push(`Drift: ${p.script.drift || '…'}`);
  return out.join('\n');
}

export function renderScript(p, root) {
  const s = p.script;
  const speakers = ['NARRATOR', ...p.characters.map((c) => c.name.toUpperCase())];
  const stats = h('div', { class: 'stats' });
  const refresh = () => {
    const st = scriptStats(p);
    const tl = timeline(p);
    stats.replaceChildren(
      h('div', { class: 'stat' }, h('b', {}, st.words), h('span', {}, 'words')),
      h('div', { class: 'stat ' + (st.est > s.limit ? 'bad' : '') }, h('b', {}, fmt(st.est) + ' s'), h('span', {}, `rule-of-thumb estimate (limit ${s.limit})`)),
      h('div', { class: 'stat ' + (tl.duration > s.limit ? 'bad' : '') }, h('b', {}, fmt(tl.duration) + ' s'), h('span', {}, tl.real ? 'real voice length' : 'timeline estimate')),
      h('div', { class: 'stat ' + (st.speakers.length > 2 ? 'bad' : '') }, h('b', {}, st.speakers.length), h('span', {}, 'voices (max 2)')),
      h('div', { class: 'stat' }, h('b', {}, Object.values(p.score).reduce((a, x) => a + (+x.v || 0), 0) + '/16'), h('span', {}, 'script score (aim ≥ 12)')),
    );
    if (st.est > s.limit || tl.duration > s.limit) stats.append(h('div', { class: 'warnbox' }, 'Too long: cut text, never speed the voice up (RULES 3.7).'));
  };
  refresh();

  const lineRows = s.lines.map((l, i) => {
    const n = tokens(l.text).length;
    const issues = scriptStats(p).lineIssues[i];
    const count = h('span', { class: 'wc ' + (n > 9 ? 'bad' : '') }, n + 'w');
    const last = h('span', { class: 'lastword' }, l.punch ? `last word: “${tokens(l.text).at(-1) || ''}”` : '');
    const txt = h('input', { class: 'linetext', value: l.text, placeholder: 'Line text (3-9 words)…', oninput: (e) => {
      l.text = e.target.value; save(false);
      const k = tokens(l.text).length; count.textContent = k + 'w'; count.className = 'wc ' + (k > 9 ? 'bad' : '');
      last.textContent = l.punch ? `last word: “${tokens(l.text).at(-1) || ''}”` : '';
      refresh();
    } });
    const spk = h('input', { class: 'speaker', list: 'speakers', value: l.speaker, oninput: (e) => { l.speaker = e.target.value.toUpperCase(); save(false); refresh(); } });
    return h('div', { class: 'line' + (l.punch ? ' punch' : '') },
      h('span', { class: 'num' }, i + 1), spk, txt, count,
      h('label', { class: 'check', title: 'Punchline: must land on the LAST word' }, h('input', { type: 'checkbox', checked: l.punch, onchange: (e) => { l.punch = e.target.checked; save(true); } }), ' punch'),
      h('label', { class: 'mini', title: 'Held silence after this line (reaction beat 0.4-1.2 s after the punchline)' }, 'hold ',
        h('input', { type: 'number', step: 0.1, min: 0, max: 3, value: l.beatAfter || 0, oninput: (e) => { l.beatAfter = +e.target.value; save(false); refresh(); } }), 's'),
      h('input', { class: 'gap', value: l.gap || '', placeholder: 'gap check: what shows it? (end with ? if open)', oninput: (e) => { l.gap = e.target.value; save(false); } }),
      h('span', { class: 'tools' },
        btn('↑', () => { if (i > 0) { [s.lines[i - 1], s.lines[i]] = [s.lines[i], s.lines[i - 1]]; save(true); } }, 'ghost xs'),
        btn('↓', () => { if (i < s.lines.length - 1) { [s.lines[i + 1], s.lines[i]] = [s.lines[i], s.lines[i + 1]]; save(true); } }, 'ghost xs'),
        btn('✕', () => { s.lines.splice(i, 1); if (!s.lines.length) s.lines.push({ speaker: 'NARRATOR', text: '', punch: false, beatAfter: 0, gap: '' }); save(true); }, 'ghost xs')),
      last,
      issues.length ? h('div', { class: 'issues' }, issues.join(' · ')) : null);
  });

  const md = h('pre', { class: 'md' }, scriptMarkdown(p));
  root.append(
    h('div', { class: 'head' }, h('h2', {}, '2 · Script'), h('p', {}, 'Fixed format (RULES 3.6) so versions can be compared. Count words against the limit BEFORE the voice.')),
    h('datalist', { id: 'speakers' }, speakers.map((x) => h('option', { value: x }))),
    h('div', { class: 'grid g2' },
      h('section', { class: 'card' },
        field(s, 'title', { label: 'Title (series + number)' }),
        h('div', { class: 'grid g3' },
          field(s, 'limit', { label: 'Length limit (s)', type: 'number', min: 10, max: 60, oninput: refresh }),
          field(s, 'wps', { label: 'Pace (words/s)', type: 'number', step: 0.1, min: 2, max: 4, oninput: refresh, hint: 'comedy 3-3.5' }),
          field(s, 'feeling', { label: 'Feeling', type: 'select', options: FEELINGS })),
        field(s, 'frame0', { label: 'Frame 0: who, doing what, which problem', type: 'textarea', placeholder: 'Bunty on the sofa, phone up, no Wi-Fi bars' }),
        field(s, 'hookText', { label: 'Hook text on screen (optional, readable in 1 s)', placeholder: '' })),
      h('section', { class: 'card' }, stats, rule('3.2', 'Setup → escalation (~3 steps) → punchline → held reaction → tag/loop. Punchline word LAST. Under-explain.'))),
    h('section', { class: 'card' }, h('h3', {}, 'Lines'), h('div', { class: 'lines' }, lineRows),
      h('div', { class: 'row' },
        btn('+ Line', () => { s.lines.push({ speaker: s.lines.at(-1)?.speaker || 'NARRATOR', text: '', punch: false, beatAfter: 0, gap: '' }); save(true); }),
        rule('3.5', 'Gap check: for every line ask “does the picture alone show it?” Note the prop / sign / reaction that shows it.'))),
    h('div', { class: 'grid g2' },
      h('section', { class: 'card' },
        field(s, 'ending', { label: 'Ending / loop', type: 'textarea' }),
        field(s, 'drift', { label: 'Drift (what was added, softened or dropped vs the idea)', type: 'textarea' })),
      h('section', { class: 'card' }, h('h3', {}, 'Score before any code (0-2 each, aim ≥ 12/16)'),
        h('div', { class: 'score' }, SCORE_ITEMS.map(([k, label]) => h('div', { class: 'scorerow' },
          h('span', {}, label),
          h('select', { onchange: (e) => { p.score[k].v = +e.target.value; save(false); refresh(); } }, [0, 1, 2].map((v) => h('option', { value: v, selected: p.score[k].v === v }, v))),
          h('input', { value: p.score[k].r, placeholder: 'one line of reason', oninput: (e) => { p.score[k].r = e.target.value; save(false); } })))),
        h('small', {}, 'Rewrite the lowest two items first.'))),
    h('section', { class: 'card' },
      h('div', { class: 'row between' }, h('h3', {}, 'Script in the fixed format'),
        h('div', { class: 'row' },
          btn('Copy', () => { navigator.clipboard?.writeText(scriptMarkdown(p)); toast('Copied'); }),
          btn('Download .md', () => download((s.title || 'script') + '.md', scriptMarkdown(p), 'text/markdown')),
          btn('Save version (marks changes as (new))', () => { s.versions.push({ at: new Date().toISOString(), lines: JSON.parse(JSON.stringify(s.lines)) }); save(true); toast('Version saved'); }, 'primary'))),
      md,
      s.versions.length ? h('small', {}, `${s.versions.length} saved version(s); last ${new Date(s.versions.at(-1).at).toLocaleString()}`) : null,
      h('label', { class: 'check approve' }, h('input', { type: 'checkbox', checked: p.approvals.script, onchange: (e) => { p.approvals.script = e.target.checked; save(true); } }),
        ' Creator OK’d the script, frame 0 and the camera plan (step 3 of RULES 1). Build only after this.')),
  );
  root.addEventListener('input', () => { md.textContent = scriptMarkdown(p); });
}
