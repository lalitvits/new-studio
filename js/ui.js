// Form helpers bound to project data. Every change saves and (optionally) re-renders the view.
import { h } from './util.js';
import { save } from './store.js';

export function field(obj, key, { label, type = 'text', placeholder = '', rows = 2, options, min, max, step, rerender = false, hint, oninput, cls } = {}) {
  let input;
  const set = (v) => { obj[key] = v; oninput?.(v); save(rerender); };
  if (type === 'textarea') {
    input = h('textarea', { rows, placeholder, oninput: (e) => set(e.target.value) });
    input.value = obj[key] ?? '';
  } else if (type === 'select') {
    input = h('select', { onchange: (e) => set(isNaN(+e.target.value) || typeof obj[key] !== 'number' ? e.target.value : +e.target.value) },
      options.map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o];
        return h('option', { value: v, selected: String(obj[key]) === String(v) }, l);
      }));
  } else if (type === 'checkbox') {
    input = h('input', { type: 'checkbox', checked: !!obj[key], onchange: (e) => set(e.target.checked) });
    return h('label', { class: 'check ' + (cls || '') }, input, ' ', label);
  } else if (type === 'number' || type === 'range') {
    input = h('input', { type, min, max, step, value: obj[key] ?? 0, oninput: (e) => set(+e.target.value) });
  } else if (type === 'color') {
    input = h('input', { type: 'color', value: obj[key] || '#000000', oninput: (e) => set(e.target.value) });
  } else {
    input = h('input', { type, placeholder, value: obj[key] ?? '', oninput: (e) => set(e.target.value) });
  }
  if (!label) return input;
  return h('label', { class: 'field ' + (cls || '') }, h('span', { class: 'lbl' }, label), input, hint ? h('small', {}, hint) : null);
}

export function section(title, ...kids) {
  return h('section', { class: 'card' }, h('h3', {}, title), ...kids);
}

export function rule(ref, text) {
  return h('div', { class: 'rule' }, h('b', {}, `RULES ${ref}`), ' ', text);
}

export function btn(text, onclick, cls = '') {
  return h('button', { class: 'btn ' + cls, onclick }, text);
}

export function row(...kids) { return h('div', { class: 'row' }, ...kids); }
export function grid(n, ...kids) { return h('div', { class: 'grid g' + n }, ...kids); }

export function toast(msg) {
  const t = h('div', { class: 'toast' }, msg);
  document.body.append(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
}

// In-page dialogs (window.confirm is blocked inside sandboxed frames).
export function ask(msg, { ok = 'Yes', cancel = 'Cancel', input = false, value = '' } = {}) {
  return new Promise((resolve) => {
    const ta = input ? h('textarea', { rows: 10, placeholder: 'Paste here…' }) : null;
    if (ta) ta.value = value;
    const close = (v) => { box.remove(); resolve(v); };
    const box = h('div', { class: 'modal', onclick: (e) => { if (e.target === box) close(input ? null : false); } },
      h('div', { class: 'card' }, h('p', {}, msg), ta,
        h('div', { class: 'row' },
          btn(ok, () => close(input ? ta.value : true), 'primary'),
          btn(cancel, () => close(input ? null : false), 'ghost'))));
    document.body.append(box);
    (ta || box.querySelector('.btn.primary')).focus();
  });
}
