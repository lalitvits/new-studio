// Small shared helpers: DOM builder, seeded noise, easing, text tokens.

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const fmt = (s, d = 1) => (Number.isFinite(s) ? s.toFixed(d) : '–');

// Deterministic hash noise so every render of time t is identical (needed for checks + cloud render).
export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
export function noise1(t, seed = 0) {
  const i = Math.floor(t), f = t - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
}
export function strSeed(s) {
  let x = 0;
  for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) % 100003;
  return x;
}

export const ease = {
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  // anticipation (small move back) + overshoot (go past, settle): RULES 7.1
  antic: (t) => {
    t = clamp(t, 0, 1);
    const c1 = 1.9, c3 = c1 + 1;
    if (t < 0.22) return -0.12 * Math.sin((t / 0.22) * Math.PI);
    const u = (t - 0.22) / 0.78;
    return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  },
};

const STOP = new Set(('a an the and or but so of to in on at for with by from is are was were be been am i he she it we they you ' +
  'his her its our their my your me him them us this that these those then than as if not no yes do does did has have had ' +
  'just very really can will would could should what who when where why how all one two three first second third into out ' +
  'up down over again still only also too here there now tonight today every some any more most get got go goes gone says said ' +
  'needs need wants want asks ask typed type tries try just like make makes').split(' '));

export function tokens(text) {
  return String(text || '').split(/\s+/).filter(Boolean);
}
export function norm(w) {
  return String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '').replace(/'s$/, '');
}
export function contentWords(text) {
  return tokens(text).map(norm).filter((w) => w.length > 2 && !STOP.has(w));
}

export function download(name, data, type = 'application/json') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export function badge(ok, text) {
  return h('span', { class: 'badge ' + (ok === true ? 'ok' : ok === false ? 'bad' : 'warn') }, text);
}
