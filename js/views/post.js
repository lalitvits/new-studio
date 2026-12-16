import { h, badge, fmt, download, uid } from '../util.js';
import { save } from '../store.js';
import { field, rule, btn, toast } from '../ui.js';
import { timeline } from '../analysis.js';
import { renderFrame } from '../draw/renderer.js';
import { state } from '../store.js';

export function renderPost(p, root) {
  const tl = timeline(p);
  const cover = h('canvas', { width: 360, height: 640, class: 'phone' });
  renderFrame(cover.getContext('2d'), p, tl, Math.min(p.post.coverTime || 0, tl.duration - 0.05), { captions: false, env: p.voice.env, envRate: p.voice.envRate || 60 });
  const tw = p.post.title.trim().split(/\s+/).filter(Boolean).length;
  const tags = (p.post.hashtags.match(/#\w+/g) || []).length;

  const log = state.log;
  const avg = (k) => { const v = log.map((r) => +r[k]).filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };

  root.append(
    h('div', { class: 'head' }, h('h2', {}, '9 · Render, post, read the numbers'),
      h('p', {}, 'Read every video by skip % and share % (shares ÷ views) at ~1 h, ~3 h and 24 h. Never by raw views.')),
    h('div', { class: 'grid g2' },
      h('section', { class: 'card' }, h('h3', {}, 'Cloud render (MP4, mastered audio)'),
        h('p', {}, 'The full-quality MP4 is rendered on GitHub Actions in parallel parts and joined with ffmpeg: H.264 yuv420p, AAC 48 kHz, −14 LUFS, true peak −1.5 dB, faststart.'),
        h('ol', {},
          h('li', {}, 'Export this project (button below) and commit it as ', h('code', {}, 'projects/<name>.json'), '.'),
          h('li', {}, 'Commit the voice file next to it (optional) as ', h('code', {}, 'projects/<name>.mp3'), '.'),
          h('li', {}, 'GitHub → Actions → “Render Short” → Run workflow → project = ', h('code', {}, 'projects/<name>.json'), '.'),
          h('li', {}, 'Download the MP4 + QA report from the run’s artifacts.')),
        h('div', { class: 'row' },
          btn('Export project JSON', () => download(`${slug(p)}.json`, JSON.stringify(p, null, 2))),
          p.approvals.sheets ? badge(true, 'sheets approved') : badge(null, 'sheets not approved yet (step 8)')),
        rule('13', 'QA: duration vs target, resolution/fps, loudness, silence gaps > 0.8 s, words/s, black frames, frozen frames, audio/video length match.')),
      h('section', { class: 'card' }, h('h3', {}, 'Post text + cover'),
        h('div', { class: 'grid g2 wide-left' },
          h('div', {},
            field(p.post, 'title', { label: 'Title: the situation in 4-8 words', rerender: true }),
            badge(tw >= 4 && tw <= 8, `${tw} words`),
            field(p.post, 'description', { label: 'Description: one line', type: 'textarea' }),
            field(p.post, 'hashtags', { label: 'Hashtags (3-5)', rerender: true }), badge(tags >= 3 && tags <= 5, `${tags} hashtags`),
            field(p.post, 'ask', { label: 'The ONE ask (specific to the story) or none', placeholder: 'Send this to the friend who uses your Wi-Fi' }),
            field(p.post, 'coverTime', { label: 'Cover frame time (s)', type: 'number', step: 0.05, rerender: true })),
          h('div', {}, cover, btn('Download cover PNG', () => {
            const big = h('canvas', { width: 1080, height: 1920 });
            renderFrame(big.getContext('2d'), p, tl, p.post.coverTime || 0, { captions: false, env: p.voice.env });
            big.toBlob((b) => download(`${slug(p)}_cover.png`, b));
          }), h('small', {}, 'A face with a strong expression + a prop that raises the question. Not text-heavy.'))))),
    h('section', { class: 'card' }, h('h3', {}, 'Log (all videos)'),
      h('div', { class: 'row' },
        h('div', { class: 'stat' }, h('b', {}, log.length), h('span', {}, 'videos logged')),
        h('div', { class: 'stat' }, h('b', {}, fmt(avg('skip')) + '%'), h('span', {}, 'avg skip % (gate ≤ 35-40)')),
        h('div', { class: 'stat' }, h('b', {}, fmt(avg('share'), 2) + '%'), h('span', {}, 'avg share % (engine)')),
        h('div', { class: 'stat' }, h('b', {}, fmt(avg('watch')) + '%'), h('span', {}, 'avg watch %'))),
      h('table', { class: 'log' },
        h('thead', {}, h('tr', {}, ['Date', 'Video', 'Length s', 'Hook line', 'What changed', 'Skip %', 'Share %', 'Avg watch %', 'Views', ''].map((x) => h('th', {}, x)))),
        h('tbody', {}, log.map((r, i) => h('tr', {},
          ['date', 'name', 'length', 'hook', 'changed', 'skip', 'share', 'watch', 'views'].map((k) => h('td', {}, h('input', { value: r[k] ?? '', oninput: (e) => { r[k] = e.target.value; save(false); } }))),
          h('td', {}, btn('✕', () => { log.splice(i, 1); save(true); }, 'ghost xs')))))),
      h('div', { class: 'row' },
        btn('+ Log this video', () => {
          log.push({ id: uid('l'), date: new Date().toISOString().slice(0, 10), name: p.script.title || p.name, length: fmt(tl.duration), hook: p.script.lines[0]?.text || '', changed: '', skip: '', share: '', watch: '', views: '' });
          save(true);
        }, 'primary'),
        btn('Download log CSV', () => {
          const cols = ['date', 'name', 'length', 'hook', 'changed', 'skip', 'share', 'watch', 'views'];
          download('shorts-log.csv', [cols.join(','), ...log.map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n'), 'text/csv');
        })),
      rule('14', 'Skip rate is the gate, shares are the engine. Don’t over-learn from one hit or one miss; after ~10 videos replace the starting bars with your own numbers.')),
  );
}

function slug(p) { return (p.script.title || p.name).toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'short'; }
