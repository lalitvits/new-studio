import { h, badge, fmt, tokens, download } from '../util.js';
import { save } from '../store.js';
import { field, rule, btn, toast } from '../ui.js';
import { scriptWords, parseWordTimes, alignWords, timeline, speakingRate } from '../analysis.js';
import { putAudio, getAudio, delAudio, envelope } from '../media.js';

export function voicePlan(p) {
  const v = p.voice;
  v.directions ||= {};
  const speakers = [...new Set(p.script.lines.map((l) => l.speaker))];
  const out = [`# Voice plan · ${p.script.title || p.name}`, '', '## Acting direction per speaker'];
  speakers.forEach((s) => {
    const ch = p.characters.find((c) => c.name.toUpperCase() === s.toUpperCase());
    out.push(`- ${s}: ${v.directions[s] || ch?.direction || '(write one: age, speed, attitude)'}`);
  });
  out.push('', '## Lines (voiceText = how it must be SPOKEN)');
  p.script.lines.forEach((l, i) => out.push(`${i + 1} ${l.speaker}: ${l.voiceText || l.text}${l.note ? `   (${l.note})` : ''}${l.beatAfter ? `   [pause ${l.beatAfter}s]` : ''}`));
  return out.join('\n');
}

export function renderVoice(p, root) {
  const v = p.voice;
  v.directions ||= {};
  const words = scriptWords(p);
  const speakers = [...new Set(p.script.lines.map((l) => l.speaker))];
  const result = h('div');
  const status = h('div', { class: 'row' });
  const audioBox = h('div', { class: 'row' });

  const showStatus = () => {
    const tl = timeline(p);
    const wps = speakingRate(tl);
    status.replaceChildren(
      badge(tl.real, tl.real ? 'using REAL word times' : 'using an ESTIMATE (paste word times below)'),
      badge(wps >= 2.3 && wps <= 3.8 ? true : null, `${fmt(wps, 2)} words/s`),
      badge(tl.duration <= p.script.limit, `${fmt(tl.duration)} s of ${p.script.limit} s`),
      v.env ? badge(true, 'mouth follows real loudness') : badge(null, 'no audio attached: mouth flaps by syllable'));
  };
  showStatus();

  const loadAudio = async () => {
    const blob = await getAudio(p.id);
    audioBox.replaceChildren();
    if (blob) {
      const a = h('audio', { controls: true, src: URL.createObjectURL(blob) });
      audioBox.append(a, h('span', {}, v.audioName), btn('Remove audio', async () => { await delAudio(p.id); v.audioName = ''; v.env = null; save(true); }, 'ghost'));
    }
  };
  loadAudio();

  const ta = h('textarea', { rows: 6, placeholder: 'Paste Whisper JSON with word timestamps ({"segments":[{"words":[{"word":"Bunty","start":0.21,"end":0.5}…]}]}) or lines of: word start end' });
  ta.value = v.heard?.length ? JSON.stringify({ words: v.heard.map((x) => ({ word: x.w, start: x.start, end: x.end })) }) : '';

  const compare = () => {
    let heard;
    try { heard = parseWordTimes(ta.value); } catch (e) { result.replaceChildren(h('div', { class: 'warnbox' }, 'Could not read that: ' + e.message)); return null; }
    if (!heard.length) { result.replaceChildren(h('div', { class: 'warnbox' }, 'No words found.')); return null; }
    const al = alignWords(words.map((w) => w.text), heard);
    const dropped = al.ops.filter((o) => o.op === 'dropped');
    const extra = al.ops.filter((o) => o.op === 'extra');
    result.replaceChildren(
      h('div', { class: 'row' },
        badge(!dropped.length, `${dropped.length} dropped`), badge(!extra.length, `${extra.length} extra / misheard`),
        badge(al.matched === words.length, `${al.matched}/${words.length} matched`)),
      h('div', { class: 'grid g2' },
        h('div', {}, h('h4', {}, 'Script'), h('p', { class: 'diff' }, al.ops.filter((o) => o.op !== 'extra').map((o) => h('span', { class: o.op }, o.s + ' ')))),
        h('div', {}, h('h4', {}, 'Heard (show this to the creator)'), h('p', { class: 'diff' }, al.ops.filter((o) => o.op !== 'dropped').map((o) => h('span', { class: o.op }, o.h + ' '))))),
      h('small', {}, 'Red = in the script but not heard (dropped). Orange = heard but not in the script (extra / garbled). Re-record only what is wrong.'));
    return { heard, al };
  };
  if (ta.value) setTimeout(compare, 0);

  const tl = timeline(p);
  const gaps = [];
  tl.words.forEach((w, i) => { const n = tl.words[i + 1]; if (n && n.line === w.line && n.t - w.end > 0.35) gaps.push(`line ${w.line + 1}: ${fmt(n.t - w.end, 2)} s after “${w.text}”`); });

  root.append(
    h('div', { class: 'head' }, h('h2', {}, '4 · Voice + word clock'),
      h('p', {}, 'Voice first: make the voice, measure the real words, THEN animate. One voice call per language, after the script is final.')),
    h('div', { class: 'grid g2' },
      h('section', { class: 'card' }, h('h3', {}, 'Acting direction'),
        speakers.map((s) => {
          const ch = p.characters.find((c) => c.name.toUpperCase() === s.toUpperCase());
          if (!v.directions[s] && ch?.direction) v.directions[s] = ch.direction;
          return field(v.directions, s, { label: s, placeholder: 'age, speed, attitude' });
        }),
        rule('5.1', 'Max 2 voices per TTS call. A narrator quotes other people unless a character’s own words ARE the gag.')),
      h('section', { class: 'card' }, h('h3', {}, 'Spoken spelling + per-line notes'),
        p.script.lines.map((l, i) => h('div', { class: 'grid g2 tight' },
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, `${i + 1} ${l.speaker}: ${l.text}`),
            h('input', { value: l.voiceText || '', placeholder: 'voiceText (only if it must be spoken differently)', oninput: (e) => { l.voiceText = e.target.value; save(false); } })),
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'note'),
            h('input', { value: l.note || '', placeholder: 'e.g. whispering, scared', oninput: (e) => { l.note = e.target.value; save(false); } })))),
        h('div', { class: 'row' },
          btn('Copy voice plan', () => { navigator.clipboard?.writeText(voicePlan(p)); toast('Voice plan copied'); }),
          btn('Download voice plan', () => download('voice-plan.md', voicePlan(p), 'text/markdown'))))),
    h('section', { class: 'card' }, h('h3', {}, 'Voice audio'),
      h('p', {}, 'Attach the finished voice file (mp3/wav). It stays in this browser. The mouths will open by its real loudness and the preview will play it.'),
      h('input', { type: 'file', accept: 'audio/*', onchange: async (e) => {
        const f = e.target.files[0]; if (!f) return;
        await putAudio(p.id, f);
        v.audioName = f.name;
        try { const en = await envelope(f); v.env = en.env; v.envRate = en.rate; v.audioDuration = en.duration; } catch (err) { toast('Could not decode audio: ' + err.message); }
        save(true);
      } }),
      audioBox),
    h('section', { class: 'card' }, h('h3', {}, 'Word clock (real timing, RULES 5.3)'), status,
      h('p', {}, 'Run speech-to-text with word timestamps on the voice file, e.g. ', h('code', {}, 'whisper voice.mp3 --word_timestamps True --output_format json'),
        ', or use the “word-clock” GitHub Action in this repo. Paste the JSON here. Words are re-aligned to the script, so spelling stays the script’s.'),
      ta,
      h('div', { class: 'row' },
        btn('Compare with script', () => compare()),
        btn('Use these word times', () => {
          const r = compare(); if (!r) return;
          v.heard = r.heard; v.clock = r.al.clock; v.source = 'whisper'; save(true); toast('Word clock set from the voice');
        }, 'primary'),
        v.source === 'whisper' ? btn('Back to estimate', () => { v.source = 'estimate'; save(true); }, 'ghost') : null,
        field(v, 'offset', { label: 'Global audio offset (s)', type: 'number', step: 0.01, hint: 'only if every caption is early/late by the same amount' })),
      result,
      gaps.length ? h('div', { class: 'warnbox' }, 'Long silences inside a line (cap at ~0.35 s, cut them instead of speeding up): ', gaps.join(' · ')) : null),
    h('section', { class: 'card' }, h('h3', {}, 'Word clock table'),
      h('div', { class: 'clock' }, tl.words.map((w) => h('span', { class: 'cw' + (v.clock?.[w.idx]?.guessed ? ' guessed' : '') }, h('b', {}, w.text), h('i', {}, fmt(w.t, 2)))))),
  );
}
