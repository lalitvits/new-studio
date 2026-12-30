// Timing (word clock), captions, script checks and automatic rule checks.
import { tokens, norm, contentWords, clamp } from './util.js';
import { ANGLES } from './store.js';

// ---------- words ----------
export function scriptWords(p) {
  const out = [];
  p.script.lines.forEach((ln, li) => {
    tokens(ln.text).forEach((w, wi) => out.push({ text: w, line: li, word: wi, speaker: ln.speaker, idx: out.length }));
  });
  return out;
}

export function wordIndex(p, line, word) {
  let i = 0;
  for (let l = 0; l < p.script.lines.length; l++) {
    const n = tokens(p.script.lines[l].text).length;
    if (l === line) return i + clamp(word, 0, Math.max(0, n - 1));
    i += n;
  }
  return Math.max(0, i - 1);
}

// Estimated clock when no real voice timings exist (RULES 3.7 numbers).
export function estimateClock(p) {
  const words = scriptWords(p);
  const wps = p.script.wps || 3.2;
  let t = 0.25;
  const clock = [];
  words.forEach((w, i) => {
    const len = norm(w.text).length;
    const dur = (1 / wps) * clamp(0.55 + len / 9, 0.6, 1.8);
    clock.push({ t, end: t + dur * 0.92 });
    t += dur;
    if (/[,;:—–-]$/.test(w.text)) t += 0.14;
    if (/[.!?…"”]$/.test(w.text)) t += 0.22;
    const next = words[i + 1];
    if (!next || next.line !== w.line) t += 0.25 + (p.script.lines[w.line].beatAfter || 0);
  });
  return clock;
}

export function timeline(p) {
  const words = scriptWords(p);
  let clock = null;
  const real = p.voice.source === 'whisper' && p.voice.clock.length === words.length && words.length > 0;
  clock = real ? p.voice.clock.map((c) => ({ t: c.t + (p.voice.offset || 0), end: c.end + (p.voice.offset || 0) })) : estimateClock(p);
  words.forEach((w, i) => { w.t = clock[i].t; w.end = clock[i].end; });
  const lastLine = p.script.lines[p.script.lines.length - 1];
  const lastEnd = words.length ? words[words.length - 1].end : 0;
  const duration = Math.max(3, lastEnd + 0.4 + (real ? (lastLine?.beatAfter || 0) : 0) + 0.6, real ? p.voice.audioDuration || 0 : 0, p.series?.silentFor || 0); // silentFor: length in seconds of a video without a voice

  const shots = p.shots
    .map((s, i) => ({ shot: s, i, start: words.length ? (words[wordIndex(p, s.trigger.line, s.trigger.word)]?.t || 0) + (s.offset || 0) : 0 }))
    .sort((a, b) => a.start - b.start || a.i - b.i);
  if (shots.length) shots[0].start = 0; // frame 0 is always the first shot
  shots.forEach((s, k) => { s.end = k + 1 < shots.length ? shots[k + 1].start : duration; s.dur = s.end - s.start; });

  const lines = p.script.lines.map((ln, li) => {
    const ws = words.filter((w) => w.line === li);
    return { ...ln, start: ws[0]?.t ?? 0, end: ws[ws.length - 1]?.end ?? 0, words: ws };
  });
  return { words, shots, lines, duration, real, captions: captionChunks(words) };
}

export function shotAt(tl, t) {
  let k = 0;
  for (let i = 0; i < tl.shots.length; i++) if (tl.shots[i].start <= t) k = i;
  return k;
}

export function wordAt(tl, t) {
  let cur = -1;
  for (const w of tl.words) if (w.t <= t) cur = w.idx; else break;
  return cur;
}

// RULES 11: 2-3 words, break at punctuation, pause > 0.3 s, speaker/line change.
export function captionChunks(words) {
  const chunks = [];
  let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (prev.line !== w.line || w.t - prev.end > 0.3 || cur.length >= 3)) flush();
    cur.push(w);
    if (/[.!?,:;…]["”]?$/.test(w.text)) flush();
  });
  flush();
  return chunks.map((ws) => ({ words: ws, start: ws[0].t, end: ws[ws.length - 1].end + 0.25, speaker: ws[0].speaker }));
}

// ---------- script analysis ----------
export function scriptStats(p) {
  const words = scriptWords(p);
  const scenes = Math.max(1, p.shots.length ? new Set(p.shots.map((s) => s.place)).size : 1);
  const beats = p.script.lines.reduce((a, l) => a + (l.beatAfter || 0), 0);
  const est = words.length / (p.script.wps || 3.2) + 0.9 * scenes + beats;
  const speakers = [...new Set(p.script.lines.map((l) => l.speaker.trim().toUpperCase()).filter(Boolean))];
  const lineIssues = p.script.lines.map((l) => {
    const n = tokens(l.text).length;
    const issues = [];
    if (n > 9) issues.push(`${n} words: long lines kill rhythm (keep 3-9)`);
    if (l.punch) {
      const last = tokens(l.text).slice(-1)[0] || '';
      if (/[,;]$/.test(last)) issues.push('punchline should end the sentence');
    }
    return issues.filter(Boolean);
  });
  return { words: words.length, est, scenes, beats, speakers, lineIssues };
}

// Word-for-word compare of script vs heard transcript (RULES 5.4). LCS alignment.
export function alignWords(scriptW, heardW) {
  const a = scriptW.map(norm), b = heardW.map((h) => norm(h.w));
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = a[i] && a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const map = new Array(n).fill(-1);
  const ops = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j] && a[i]) { map[i] = j; ops.push({ op: 'same', s: scriptW[i], h: heardW[j].w }); i++; j++; }
    else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) { ops.push({ op: 'extra', h: heardW[j].w }); j++; }
    else { ops.push({ op: 'dropped', s: scriptW[i] }); i++; }
  }
  // clock: matched words take real times, unmatched interpolate between neighbours
  const clock = new Array(n).fill(null);
  map.forEach((j2, k) => { if (j2 >= 0) clock[k] = { t: heardW[j2].start, end: heardW[j2].end }; });
  for (let k = 0; k < n; k++) {
    if (clock[k]) continue;
    let p0 = k - 1; while (p0 >= 0 && !clock[p0]) p0--;
    let p1 = k + 1; while (p1 < n && !clock[p1]) p1++;
    const t0 = p0 >= 0 ? clock[p0].end : 0;
    const t1 = p1 < n ? clock[p1].t : t0 + 0.4 * (p1 - p0);
    const step = (t1 - t0) / (p1 - p0);
    const t = t0 + step * (k - p0) - step;
    clock[k] = { t: Math.max(0, t), end: Math.max(0, t + step * 0.9), guessed: true };
  }
  return { ops, clock, matched: map.filter((x) => x >= 0).length };
}

// Accepts Whisper verbose_json (words or segments[].words), WhisperX, or "word start end" lines.
export function parseWordTimes(text) {
  text = text.trim();
  if (!text) return [];
  if (text[0] === '{' || text[0] === '[') {
    const j = JSON.parse(text);
    let arr = [];
    if (Array.isArray(j)) arr = j;
    else if (Array.isArray(j.words)) arr = j.words;
    else if (Array.isArray(j.segments)) arr = j.segments.flatMap((s) => s.words || []);
    return arr.map((w) => ({ w: String(w.word ?? w.text ?? w.w ?? '').trim(), start: +(w.start ?? w.t ?? 0), end: +(w.end ?? w.start ?? 0) }))
      .filter((w) => w.w);
  }
  return text.split(/\n+/).map((l) => l.trim().split(/[\s,\t]+/)).filter((p) => p.length >= 2)
    .map(([w, s, e]) => ({ w, start: +s, end: e !== undefined ? +e : +s + 0.3 })).filter((w) => Number.isFinite(w.start));
}

// ---------- automatic rule checks (RULES 12 + 16) ----------
export function runChecks(p, tl, motion = null) {
  const out = [];
  const add = (group, ok, text, detail = '') => out.push({ group, ok, text, detail });
  const st = scriptStats(p);

  // Script
  const first = p.script.lines[0];
  add('Script', !!p.script.frame0.trim(), 'Frame 0 written (who, doing what, which problem)');
  add('Script', !!first && first.text.trim().length > 0 && p.characters.some((c) => first.text.toLowerCase().includes(c.name.toLowerCase().split(' ')[0])),
    'First line names the person (and his problem)', first ? `"${first.text}"` : '');
  const dur = tl.duration;
  add('Script', dur >= 15 && dur <= 35, 'Length 15-35 s', `${dur.toFixed(1)} s (${tl.real ? 'real voice' : 'estimate'})`);
  add('Script', dur <= p.script.limit + 0.01, `Within the creator's limit (${p.script.limit} s)`, `${dur.toFixed(1)} s`);
  const punchIdx = p.script.lines.findIndex((l) => l.punch);
  add('Script', punchIdx >= 0, 'Punchline line marked');
  if (punchIdx >= 0) {
    const pl = p.script.lines[punchIdx];
    add('Script', (pl.beatAfter || 0) >= 0.4 && (pl.beatAfter || 0) <= 1.2, 'Reaction beat after punchline 0.4-1.2 s', `${pl.beatAfter || 0} s`);
    add('Script', punchIdx >= p.script.lines.length - 3, 'Twist at the end (last 3 lines), not the middle', `line ${punchIdx + 1} of ${p.script.lines.length}`);
  }
  const totalScore = Object.values(p.score).reduce((a, s) => a + (+s.v || 0), 0);
  add('Script', totalScore >= 12, 'Script score ≥ 12/16', `${totalScore}/16`);
  const longLines = st.lineIssues.map((x, i) => (x.length ? i + 1 : 0)).filter(Boolean);
  add('Script', !longLines.length, 'No line longer than 9 words', longLines.length ? `check lines ${longLines.join(', ')}` : '');
  add('Script', st.speakers.length <= 2, 'Max 2 voices', st.speakers.join(', '));
  const share = p.ideas[p.chosenIdea];
  const shareN = share ? ['pain', 'sendTo', 'hero', 'twist'].filter((k) => share[k]?.trim()).length : 0;
  add('Script', shareN === 4, 'Share test written (4 lines)', `${shareN}/4`);
  const feelings = new Set(p.ideas.map((i) => i.feeling));
  add('Script', feelings.size >= 3 && p.ideas.some((i) => i.experiment), '3 ideas differ in feeling, one is an experiment');
  const gapsOpen = p.script.lines.filter((l) => l.gap && /\?$/.test(l.gap.trim())).length;
  add('Script', gapsOpen === 0, 'Gap check: no open "?" notes', gapsOpen ? `${gapsOpen} open` : '');

  // Characters
  const chars = p.characters;
  add('Characters', chars.length > 0 && chars.every((c) => c.locked), 'Characters designed and locked', chars.map((c) => c.name + (c.locked ? ' 🔒' : '')).join(', '));
  const sig = chars.map((c) => `${c.body}|${c.hair}|${c.shirt}|${c.head}`);
  add('Characters', new Set(sig).size === sig.length, 'Characters distinct in silhouette/colour');
  const kids = chars.filter((c) => c.age === 'child');
  add('Characters', kids.every((c) => c.height <= 0.8), 'Child ≈ 0.7 of an adult', kids.map((c) => `${c.name}: ${c.height}`).join(', '));
  add('Characters', chars.every((c) => !!c.brief.trim()), 'One-line brief per character');

  // Shots / camera
  const shots = tl.shots;
  add('Camera', shots.length > 0, 'Shot list exists');
  const kinds = new Set(shots.map((s) => s.shot.angle));
  add('Camera', kinds.size >= 6, '6+ kinds of angle', `${kinds.size}: ${[...kinds].join(', ')}`);
  const repeats = shots.filter((s, k) => k > 0 && shots[k - 1].shot.angle === s.shot.angle).map((s) => s.i + 1);
  add('Camera', !repeats.length, 'Never the same angle twice in a row', repeats.length ? `shots ${repeats.join(', ')}` : '');
  const tooLong = shots.filter((s) => s.dur > 5.2).map((s) => `#${s.i + 1} ${s.dur.toFixed(1)}s`);
  const tooShort = shots.filter((s) => s.dur < 1.2).map((s) => `#${s.i + 1} ${s.dur.toFixed(1)}s`);
  add('Camera', !tooLong.length, 'New picture at least every 5 s', tooLong.join(', '));
  add('Camera', !tooShort.length ? true : null, 'No shot shorter than 1.2 s (hard to read)', tooShort.join(', '));
  const first3 = shots.filter((s) => s.start < 3);
  const noPerson = first3.filter((s) => !s.shot.chars.length && s.shot.angle !== 'macro');
  const handOnly = first3.filter((s) => s.shot.angle === 'macro');
  add('Camera', shots.length > 0 && !noPerson.length ? (handOnly.length ? null : true) : false, 'A person in every frame of 0-3 s',
    [...noPerson.map((s) => `no one in shot #${s.i + 1} at ${s.start.toFixed(1)}s`), ...handOnly.map((s) => `only a hand in shot #${s.i + 1} at ${s.start.toFixed(1)}s`)].join(', '));
  const staticMoves = shots.filter((s) => !s.shot.move).length;
  add('Camera', staticMoves === 0, 'Camera moves in every shot');
  const punchShot = punchIdx >= 0 ? shots.find((s) => s.shot.trigger.line > punchIdx || (s.shot.trigger.line === punchIdx && (s.shot.offset || 0) > 0)) : null;
  add('Camera', punchIdx < 0 ? null : !!(punchShot && punchShot.shot.chars.length), 'Reaction shot on a face after the punchline');

  // Every noun has a visual (heuristic)
  const seen = new Set(p.shots.flatMap((s) => contentWords([s.visual, s.action, s.sign, s.prop.text, s.place,
    ...s.chars.map((c) => (p.characters.find((x) => x.id === c.id)?.name || '') + ' ' + c.held)].join(' '))));
  const missing = [...new Set(contentWords(p.script.lines.map((l) => l.text).join(' ')))].filter((w) => !seen.has(w) && !seen.has(w.replace(/s$/, '')));
  add('Camera', !missing.length, 'Every noun has a visual (heuristic)', missing.length ? `not shown: ${missing.slice(0, 12).join(', ')}` : '');

  // Sound
  const lic = p.sounds.filter((s) => s.kind !== 'silence' && !/cc0|cc-?by|own|recorded|generated/i.test(s.licence));
  add('Sound', p.sounds.length > 0 && !lic.length, 'Every sound has a monetisable licence', lic.map((s) => s.name).join(', '));
  add('Sound', p.sounds.some((s) => s.kind === 'ambience'), 'Room tone / ambience planned');
  add('Sound', punchIdx < 0 ? null : p.sounds.some((s) => s.kind === 'silence'), 'Silence before the punchline');
  const cueCount = p.sounds.filter((s) => s.kind === 'cue' || s.kind === 'gag').length;
  add('Sound', cueCount <= Math.max(3, shots.length) ? true : null, 'Not a sound on every move', `${cueCount} cues for ${shots.length} shots`);

  // Voice
  add('Voice', tl.real, 'Real word times (Whisper) used, not an estimate', tl.real ? 'word clock from voice' : 'still estimated');
  const wps = speakingRate(tl);
  add('Voice', wps >= 2.3 && wps <= 3.8, 'Pace 2.3-3.8 words/s', `${wps.toFixed(2)} w/s`);

  // Post
  const tw = p.post.title.trim().split(/\s+/).filter(Boolean).length;
  add('Post', tw >= 4 && tw <= 8, 'Title 4-8 words', `${tw} words`);
  const tags = (p.post.hashtags.match(/#\w+/g) || []).length;
  add('Post', tags >= 3 && tags <= 5, '3-5 hashtags', `${tags}`);

  if (motion) {
    add('Motion', motion.motionPct >= 96, 'Frames with visible motion ≥ 96%', `${motion.motionPct.toFixed(1)}%`);
    add('Motion', motion.cameraPct >= 83, 'Frames with camera motion ≥ 83%', `${motion.cameraPct.toFixed(1)}%`);
    add('Motion', !motion.still.length, 'Never > 0.5 s completely still', motion.still.map((w) => `${w[0].toFixed(2)}-${w[1].toFixed(2)}s`).join(', '));
  }
  return out;
}

// words per second of actual speech (held beats between lines don't count)
export function speakingRate(tl) {
  const spoken = tl.lines.reduce((a, l) => a + (l.words.length ? Math.max(0.2, l.end - l.start) : 0), 0);
  return tl.words.length / Math.max(0.1, spoken);
}

export const MANUAL_CHECKS = [
  ['eyes', 'Eyes check: 1 s contact sheets read without sound (story clear, camera varies, nothing flat)'],
  ['full', 'Full-size (1:1) check of every held object, hand contact, close-up face, punchline frame'],
  ['soundoff', 'Sound-off test: gag followable without captions'],
  ['loop', 'Loop test: last frame feels like the first'],
  ['sync', 'Sync check: 5 random words, caption highlight + action land on the word'],
  ['voicecheck', 'Voice checked word for word; heard transcript shown to the creator'],
  ['ducking', 'Voice ducking, hits 6-10 dB under voice, room tone 20-25 dB under'],
  ['master', 'Master audio −14 LUFS, true peak ≤ −1.5 dB (cloud render does this)'],
  ['cover', 'Cover frame: a face with a strong expression + the question prop'],
  ['logged', 'Row in the log ready for skip % and share %'],
];

export { ANGLES };
