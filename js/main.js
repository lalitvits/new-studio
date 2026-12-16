import { h, download } from './util.js';
import { state, project, save, onChange, addProject, removeProject, blankProject, demoProject, upgrade } from './store.js';
import { btn, toast, ask } from './ui.js';
import { stopAll } from './runtime.js';
import { timeline } from './analysis.js';
import { renderIdeas } from './views/ideas.js';
import { renderScript } from './views/script.js';
import { renderCharacters } from './views/characters.js';
import { renderVoice } from './views/voice.js';
import { renderShots } from './views/shots.js';
import { renderSound } from './views/sound.js';
import { renderPreview } from './views/preview.js';
import { renderChecks } from './views/checks.js';
import { renderPost } from './views/post.js';

const STEPS = [
  ['ideas', 'Idea', renderIdeas, (p) => p.chosenIdea >= 0],
  ['script', 'Script', renderScript, (p) => p.approvals.script],
  ['characters', 'Characters', renderCharacters, (p) => p.characters.length > 0 && p.characters.every((c) => c.locked)],
  ['voice', 'Voice + word clock', renderVoice, (p) => p.voice.source === 'whisper'],
  ['shots', 'Shots + camera', renderShots, (p) => p.shots.length > 0],
  ['sound', 'Sound', renderSound, (p) => p.sounds.length > 0],
  ['preview', 'Preview + sheets', renderPreview, () => false],
  ['checks', 'Checks', renderChecks, (p) => p.approvals.sheets],
  ['post', 'Render + post', renderPost, () => false],
];

const app = document.getElementById('app');

function topbar(p) {
  const fileIn = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, onchange: async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const np = upgrade(data);
      if (state.projects.some((x) => x.id === np.id)) np.id = np.id + '_' + Date.now().toString(36);
      addProject(np); toast('Imported ' + np.name);
    } catch (err) { toast('Not a project file: ' + err.message); }
  } });
  const tl = timeline(p);
  return h('header', { class: 'top' },
    h('div', { class: 'brand' }, h('span', { class: 'logo' }, '🎬'), h('b', {}, 'Shorts Studio'), h('small', {}, '2D comedy Shorts, by the rules')),
    h('div', { class: 'proj' },
      h('select', { onchange: (e) => { state.currentId = e.target.value; save(true); } },
        state.projects.map((x) => h('option', { value: x.id, selected: x.id === p.id }, x.name))),
      h('input', { class: 'pname', value: p.name, title: 'Project name', oninput: (e) => { p.name = e.target.value; save(false); } }),
      h('span', { class: 'pill' }, `${tl.duration.toFixed(1)} s · ${tl.shots.length} shots`)),
    h('div', { class: 'row' },
      btn('New', () => addProject(blankProject('New video ' + (state.projects.length + 1))), 'ghost'),
      btn('Demo', () => addProject(demoProject()), 'ghost'),
      btn('Import', () => fileIn.click(), 'ghost'), fileIn,
      btn('Export', () => download(`${p.name.replace(/[^\w-]+/g, '_')}.json`, JSON.stringify(p, null, 2)), 'ghost'),
      btn('Copy JSON', () => { navigator.clipboard?.writeText(JSON.stringify(p, null, 2)).then(() => toast('Project JSON copied'), () => toast('Copy refused by the browser')); }, 'ghost'),
      btn('Paste JSON', async () => {
        const txt = await ask('Paste a project JSON (from Copy JSON or an exported file):', { ok: 'Import', input: true });
        if (!txt) return;
        try { const np = upgrade(JSON.parse(txt)); if (state.projects.some((x) => x.id === np.id)) np.id += '_' + Date.now().toString(36); addProject(np); toast('Imported ' + np.name); }
        catch (err) { toast('Not a project: ' + err.message); }
      }, 'ghost'),
      btn('Delete', async () => { if (await ask(`Delete “${p.name}”? Export or copy it first if you want to keep it.`, { ok: 'Delete' })) removeProject(p.id); }, 'ghost danger'),
      h('a', { class: 'btn ghost', href: 'RULES.md', target: '_blank' }, 'RULES.md')));
}

function nav(p) {
  return h('nav', { class: 'steps' }, STEPS.map(([id, label, , done], i) =>
    h('button', { class: 'step' + (state.tab === id ? ' active' : '') + (done(p) ? ' done' : ''), onclick: () => { state.tab = id; save(true); window.scrollTo(0, 0); } },
      h('span', { class: 'n' }, done(p) ? '✓' : i + 1), h('span', {}, label))));
}

export function render() {
  const p = project();
  const y = window.scrollY;
  stopAll();
  const main = h('main', { class: 'view' });
  const step = STEPS.find((s) => s[0] === state.tab) || STEPS[0];
  if (['shots', 'preview', 'sound'].includes(step[0]) && !p.approvals.script)
    main.append(h('div', { class: 'warnbox' }, 'The creator has not OK’d the script, frame 0 and camera plan yet (Script tab). Build after the OK.'));
  try { step[2](p, main); } catch (e) { console.error(e); main.append(h('pre', { class: 'warnbox' }, 'This view hit an error: ' + e.message)); }
  app.replaceChildren(topbar(p), h('div', { class: 'layout' }, nav(p), main));
  window.scrollTo(0, y);
}

onChange((re) => { if (re) render(); });
render();
