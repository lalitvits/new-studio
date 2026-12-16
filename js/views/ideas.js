import { h } from '../util.js';
import { FEELINGS, blankIdea, save } from '../store.js';
import { field, rule, btn } from '../ui.js';
import { badge } from '../util.js';

export function renderIdeas(p, root) {
  const feelings = p.ideas.map((i) => i.feeling);
  const distinct = new Set(feelings).size === p.ideas.length;
  const exp = p.ideas.some((i) => i.experiment);
  root.append(
    h('div', { class: 'head' }, h('h2', {}, '1 · Idea + share test'),
      h('p', {}, 'Three ideas that differ in feeling, structure and format; at least one deliberate experiment. Pick one.')),
    rule('3.3', 'Pain/truth · who will they send it to · ordinary hero · secret → twist at the end. A low score does not kill an idea; say it and let the creator decide.'),
    h('div', { class: 'row' }, badge(distinct, distinct ? 'feelings differ' : 'two ideas share a feeling'), badge(exp, exp ? 'has an experiment' : 'no experiment yet')),
    h('div', { class: 'grid g3' }, p.ideas.map((idea, i) => {
      const n = ['pain', 'sendTo', 'hero', 'twist'].filter((k) => idea[k]?.trim()).length;
      const chosen = p.chosenIdea === i;
      return h('section', { class: 'card idea' + (chosen ? ' chosen' : '') },
        h('div', { class: 'row between' }, h('h3', {}, `Idea ${i + 1}`), badge(n === 4 ? true : n >= 2 ? null : false, `share ${n}/4`)),
        field(idea, 'title', { label: 'One line', placeholder: 'Bunty needs the neighbour\'s Wi-Fi password' }),
        h('div', { class: 'grid g2' },
          field(idea, 'feeling', { label: 'Feeling', type: 'select', options: FEELINGS, rerender: true }),
          field(idea, 'structure', { label: 'Structure / format', placeholder: 'rule of three → twist' })),
        field(idea, 'pain', { label: '1 · Pain / truth', placeholder: 'everyone has begged for a Wi-Fi password' }),
        field(idea, 'sendTo', { label: '2 · Who will they send it to?', placeholder: 'my brother' }),
        field(idea, 'hero', { label: '3 · Ordinary hero', placeholder: 'a normal person, not a genius' }),
        field(idea, 'twist', { label: '4 · Secret → twist in the last 3 s', placeholder: 'what is held back' }),
        field(idea, 'experiment', { label: 'Deliberate experiment', type: 'checkbox', rerender: true }),
        h('div', { class: 'row' },
          btn(chosen ? '✓ Chosen' : 'Pick this idea', () => { p.chosenIdea = i; if (!p.script.title) p.script.title = idea.title; save(true); }, chosen ? 'primary' : ''),
          p.ideas.length > 3 ? btn('Remove', () => { p.ideas.splice(i, 1); if (p.chosenIdea >= p.ideas.length) p.chosenIdea = -1; save(true); }, 'ghost') : null));
    })),
    btn('+ Another idea', () => { p.ideas.push(blankIdea()); save(true); }, 'ghost'),
  );
}
