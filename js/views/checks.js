import { h, badge, fmt, download } from '../util.js';
import { save } from '../store.js';
import { rule, btn, toast } from '../ui.js';
import { timeline, runChecks, MANUAL_CHECKS } from '../analysis.js';
import { state as appState } from '../runtime.js';

export function findingsText(p) {
  const tl = timeline(p);
  const motion = appState.motion?.projectId === p.id ? appState.motion : null;
  const res = runChecks(p, tl, motion);
  const fails = res.filter((r) => r.ok === false);
  const warns = res.filter((r) => r.ok === null);
  const manual = MANUAL_CHECKS.filter(([k]) => !p.checks[k]);
  const lines = [`Checks · ${p.script.title || p.name} · ${fmt(tl.duration)} s · ${tl.shots.length} shots`,
    `Passed ${res.filter((r) => r.ok === true).length}/${res.length} automatic checks${motion ? '' : ' (motion bar not measured yet)'}.`];
  if (fails.length) lines.push('Still weak: ' + fails.map((f) => f.text + (f.detail ? ` (${f.detail})` : '')).join('; ') + '.');
  if (warns.length) lines.push('Look at: ' + warns.map((f) => f.text + (f.detail ? ` (${f.detail})` : '')).join('; ') + '.');
  if (manual.length) lines.push('Not yet checked by eye: ' + manual.map(([, t]) => t.split(':')[0]).join('; ') + '.');
  return lines.join('\n');
}

export function renderChecks(p, root) {
  const tl = timeline(p);
  const motion = appState.motion?.projectId === p.id ? appState.motion : null;
  const res = runChecks(p, tl, motion);
  const groups = [...new Set(res.map((r) => r.group))];
  const pass = res.filter((r) => r.ok === true).length;
  root.append(
    h('div', { class: 'head' }, h('h2', {}, '8 · Checks before the creator sees anything'),
      h('p', {}, `${pass}/${res.length} automatic checks pass. Never say “perfect”: show the sheets and a short list of what you fixed and what is still weak.`)),
    !motion ? h('div', { class: 'warnbox' }, 'Motion bar not measured yet: Preview → Measure.') : null,
    h('div', { class: 'grid g2' },
      groups.map((g) => h('section', { class: 'card' }, h('h3', {}, g),
        res.filter((r) => r.group === g).map((r) => h('div', { class: 'checkrow' },
          badge(r.ok, r.ok === true ? 'ok' : r.ok === false ? 'fix' : 'look'),
          h('span', {}, r.text), r.detail ? h('small', {}, r.detail) : null))))),
    h('section', { class: 'card' }, h('h3', {}, 'By eye (tick only after you looked)'),
      MANUAL_CHECKS.map(([k, text]) => h('label', { class: 'check block' },
        h('input', { type: 'checkbox', checked: !!p.checks[k], onchange: (e) => { p.checks[k] = e.target.checked; save(false); } }), ' ', text)),
      rule('12.3', 'Full-size (1:1) check of every held object, every hand contact, every close-up face, the punchline frame (Preview → 1:1 frame).')),
    h('section', { class: 'card' }, h('h3', {}, 'Findings summary (for the creator)'),
      h('pre', { class: 'md' }, findingsText(p)),
      h('div', { class: 'row' },
        btn('Copy', () => { navigator.clipboard?.writeText(findingsText(p)); toast('Copied'); }),
        h('label', { class: 'check approve' }, h('input', { type: 'checkbox', checked: p.approvals.sheets, onchange: (e) => { p.approvals.sheets = e.target.checked; save(true); } }),
          ' Creator OK’d the contact sheets: render now (step 11).'))),
  );
}
