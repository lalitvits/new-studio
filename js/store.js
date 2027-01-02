// Project state, saved in the browser (localStorage). Export/import as JSON so the cloud renderer can use it.
import { uid } from './util.js';

const KEY = 'shorts-studio-v1';
const listeners = new Set();

export const SCORE_ITEMS = [
  ['hook', 'Hook person+problem'],
  ['open', 'Open question'],
  ['escalation', 'Escalation'],
  ['specific', 'Specific details'],
  ['twist', 'Twist / punchline'],
  ['reaction', 'Reaction beat'],
  ['ending', 'Ending / loop'],
  ['length', 'Length fit'],
];

export const FEELINGS = ['laugh', 'cringe', 'awe', 'mystery', 'warmth', 'suspense', 'hope'];
export const ANGLES = ['wide', 'medium', 'closeup', 'ots', 'macro', 'low', 'top', 'reaction', 'pov'];
export const ANGLE_NAMES = {
  pov: 'Driver POV', wide: 'Wide establishing', medium: 'Medium in depth', closeup: 'Face close-up', ots: 'Over-the-shoulder',
  macro: 'Macro insert (prop)', low: 'Low angle', top: 'Top-down / high', reaction: 'Reaction pan',
};
export const MOVES = ['push-in', 'pull-out', 'pan-left', 'pan-right', 'drift', 'follow', 'rise'];
export const PLACES = ['room', 'street', 'door', 'shop', 'office', 'house', 'village', 'carside', 'underpass', 'carflood', 'kitchen', 'flat', 'lift', 'shaft', 'coolerroom', 'dining', 'bathroom', 'dash', 'mascot', 'banyan', 'storm', 'kurukshetra', 'ayodhya', 'ashram', 'sagar', 'gagan', 'himalaya', 'sindhu', 'bedroom', 'rathbhumi', 'verse'];
export const EXPRESSIONS = ['neutral', 'happy', 'angry', 'shocked', 'sad', 'smug', 'scared', 'thinking', 'laugh'];
export const ARMS = ['down', 'phone', 'wave', 'point', 'head', 'knock', 'shrug', 'type', 'carry', 'throat'];
export const VIEWS = ['front', 'three', 'side', 'back'];
export const PROPS = ['none', 'phone', 'cup', 'paper', 'key', 'laptop', 'router', 'sign', 'battery', 'sack', 'lock', 'vent', 'buckle', 'hammer'];

export function defaultSeries() {
  return {
    name: 'My series',
    outline: 5,
    ink: '#1f1a2e',
    font: 'Baloo 2, Arial Rounded MT Bold, Arial Black, sans-serif',
    palette: ['#fdf0d5', '#f6c28b', '#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#4ea8de', '#e63946', '#ffd23f', '#2b2d42'],
    captionColors: { NARRATOR: '#ffffff' },
    shake: 0.2,
  };
}

export function blankProject(name = 'New video') {
  return {
    id: uid('p'),
    name,
    created: new Date().toISOString(),
    series: defaultSeries(),
    ideas: [blankIdea(), blankIdea(), blankIdea()],
    chosenIdea: -1,
    script: { title: '', limit: 30, wps: 3.2, frame0: '', feeling: 'laugh', hookText: '', ending: '', drift: '',
      lines: [{ speaker: 'NARRATOR', text: '', punch: false, beatAfter: 0, gap: '' }], versions: [] },
    score: Object.fromEntries(SCORE_ITEMS.map(([k]) => [k, { v: 0, r: '' }])),
    characters: [],
    voice: { source: 'estimate', heard: [], clock: [], audioName: '', offset: 0 },
    shots: [],
    sounds: [],
    post: { title: '', description: '', hashtags: '', ask: '', coverTime: 0 },
    checks: {},
    approvals: { script: false, sheets: false },
  };
}

export function blankIdea() {
  return { title: '', feeling: 'laugh', structure: '', pain: '', sendTo: '', hero: '', twist: '', experiment: false };
}

export function blankCharacter(name = 'New character') {
  return {
    id: uid('c'), name, brief: '', age: 'adult', body: 'slim', height: 1, head: 'round', hair: 'short', eyes: 'round',
    skin: '#e8b88f', hairColor: '#2b2118', shirt: '#e07a5f', pants: '#3d405b', accent: '#ffd23f', accessory: 'none',
    captionColor: '#ffd23f', direction: '', locked: false,
  };
}

export function blankShot(line = 0, word = 0) {
  return {
    id: uid('s'), trigger: { line, word }, offset: 0, place: 'room', angle: 'medium', move: 'drift',
    chars: [], prop: { kind: 'none', text: '' }, sign: '', action: '', visual: '', fg: '', bg: '', light: 'day',
  };
}

export function shotChar(id, x = 0) {
  return { id, x, enterFrom: 0, view: 'front', expr: 'neutral', arm: 'down', held: 'none', look: 0 };
}

// ---------- demo project (the RULES.md example) ----------
export function demoProject() {
  const p = blankProject('Bunty #1 · The Password');
  p.series.name = 'Bunty';
  p.ideas = [
    { title: 'Bunty guesses the neighbour\'s Wi-Fi password', feeling: 'laugh', structure: 'rule of three guesses → twist',
      pain: 'everyone has begged for a Wi-Fi password', sendTo: 'my brother who never pays the bill', hero: 'Bunty, 24, broke',
      twist: 'the password is a message to Bunty himself', experiment: false },
    { title: 'Bunty\'s mum finds his "study" timetable', feeling: 'cringe', structure: 'slow reveal, one long push-in',
      pain: 'pretending to study', sendTo: 'my college roommate', hero: 'Bunty', twist: 'mum wrote it', experiment: false },
    { title: 'A silent Short: the last samosa', feeling: 'suspense', structure: 'no voice, only sounds (experiment)',
      pain: 'fighting for the last piece', sendTo: 'my sister', hero: 'Bunty vs dad', twist: 'the dog ate it', experiment: true },
  ];
  p.chosenIdea = 0;
  const b = { ...blankCharacter('Bunty'), brief: '24, unemployed, cocky, wants free Wi-Fi; hook: orange hoodie + messy hair',
    body: 'slim', head: 'oval', hair: 'messy', skin: '#d9a07a', hairColor: '#1c140f', shirt: '#f08a24', pants: '#2f3e66',
    accent: '#ffd23f', captionColor: '#ffd23f', eyes: 'round', direction: 'young, cocky, cracks into panic when shocked', locked: true };
  const m = { ...blankCharacter('Mrs Sharma'), brief: '62, neighbour, sharp and dry, guards her Wi-Fi; hook: round glasses + bun',
    body: 'round', head: 'round', hair: 'bun', height: 0.92, skin: '#c98d68', hairColor: '#6b6b74', shirt: '#2a9d8f', pants: '#7b2d43',
    accent: '#e9c46a', accessory: 'glasses', captionColor: '#7ee0ff', eyes: 'narrow', direction: 'older, slow, deadpan, smug', locked: true };
  p.characters = [b, m];
  p.series.captionColors = { NARRATOR: '#ffffff', BUNTY: b.captionColor, 'MRS SHARMA': m.captionColor };
  Object.assign(p.script, {
    title: 'Bunty #1 · The Password', limit: 30, wps: 3.2,
    frame0: 'Bunty on the sofa, phone held high, hunting for a signal: "No Wi-Fi"',
    feeling: 'laugh', hookText: '',
    ending: 'Last shot is Bunty back on the same sofa, same pose as frame 0, now connected → seamless loop.',
    drift: 'Dropped the router-hacking idea (explains too much). Added the dog-name guess as step 2.',
    lines: [
      { speaker: 'NARRATOR', text: 'Bunty needs the neighbour\'s Wi-Fi password. Tonight.', punch: false, beatAfter: 0, gap: '' },
      { speaker: 'NARRATOR', text: 'First guess: the house name.', punch: false, beatAfter: 0, gap: 'sign "SHARMA VILLA" on the gate' },
      { speaker: 'NARRATOR', text: 'Wrong.', punch: false, beatAfter: 0.2, gap: 'red "Incorrect password" on the phone' },
      { speaker: 'NARRATOR', text: 'Second guess: the dog\'s name.', punch: false, beatAfter: 0, gap: 'sign "Beware of TIGER"' },
      { speaker: 'NARRATOR', text: 'Wrong again.', punch: false, beatAfter: 0.2, gap: '' },
      { speaker: 'NARRATOR', text: 'Third guess: he just asks.', punch: false, beatAfter: 0.3, gap: '' },
      { speaker: 'MRS SHARMA', text: 'It\'s "BuntyGetYourOwnWiFi".', punch: true, beatAfter: 0.9, gap: '' },
      { speaker: 'NARRATOR', text: 'He typed it. Connected. Humbled.', punch: false, beatAfter: 0.6, gap: '' },
    ],
  });
  const s = (line, word, o) => Object.assign(blankShot(line, word), o);
  const ch = (c, o) => Object.assign(shotChar(c.id), o);
  p.shots = [
    s(0, 0, { place: 'room', angle: 'medium', move: 'push-in', action: 'Bunty waves phone at the ceiling',
      chars: [ch(b, { x: 0, expr: 'angry', arm: 'phone', held: 'phone' })], prop: { kind: 'phone', text: 'No Wi-Fi' }, visual: 'Bunty phone sofa' }),
    s(0, 5, { place: 'room', angle: 'macro', move: 'drift', action: 'Wi-Fi list: Sharma_Home 🔒',
      prop: { kind: 'phone', text: 'Wi-Fi\nSharma_Home 🔒' }, visual: 'neighbour Wi-Fi password phone' }),
    s(1, 0, { place: 'door', angle: 'wide', move: 'pan-right', sign: 'SHARMA VILLA', action: 'Bunty at the gate, types',
      chars: [ch(b, { x: 0.3, enterFrom: 1, view: 'three', expr: 'thinking', arm: 'type', held: 'phone' })], visual: 'house name guess' }),
    s(2, 0, { place: 'door', angle: 'macro', move: 'push-in', prop: { kind: 'phone', text: 'Incorrect\npassword' }, visual: 'wrong' }),
    s(3, 0, { place: 'door', angle: 'low', move: 'rise', sign: 'Beware of TIGER', signX: -0.2, action: 'Bunty reads the dog sign',
      chars: [ch(b, { x: 0.42, view: 'three', expr: 'smug', arm: 'type', held: 'phone' })], visual: 'second dog name' }),
    s(4, 0, { place: 'door', angle: 'closeup', move: 'drift', chars: [ch(b, { x: 0, expr: 'sad', arm: 'head' })], visual: 'wrong again' }),
    s(5, 0, { place: 'door', angle: 'ots', move: 'push-in', action: 'Bunty knocks, Mrs Sharma opens',
      chars: [ch(b, { x: -0.45, view: 'back', arm: 'knock' }), ch(m, { x: 0.25, expr: 'neutral' })], visual: 'third asks' }),
    s(6, 0, { place: 'door', angle: 'closeup', move: 'push-in', chars: [ch(m, { x: 0, expr: 'smug', arm: 'phone', held: 'paper' })], prop: { kind: 'paper', text: 'Bunty\nGet Your\nOwn WiFi' }, visual: 'password BuntyGetYourOwnWiFi' }),
    s(7, 0, { offset: -0.6, place: 'door', angle: 'reaction', move: 'pan-left', action: 'Bunty freezes (take)',
      chars: [ch(b, { x: 0, expr: 'shocked', arm: 'down' })], visual: 'reaction' }),
    s(7, 3, { place: 'room', angle: 'medium', move: 'pull-out', action: 'back on the sofa, same pose as frame 0',
      chars: [ch(b, { x: 0, expr: 'sad', arm: 'phone', held: 'phone' })], prop: { kind: 'phone', text: 'Connected ✓' }, visual: 'typed connected humbled' }),
  ];
  p.sounds = [
    { id: uid('a'), name: 'Room tone (living room)', kind: 'ambience', shot: 0, offset: 0, source: 'freesound.org', licence: 'CC0', url: '', until: '' },
    { id: uid('a'), name: 'Phone error buzz', kind: 'cue', shot: 3, offset: 0, source: 'freesound.org', licence: 'CC0', url: '', until: '' },
    { id: uid('a'), name: 'Door knock x3', kind: 'cue', shot: 6, offset: 0.1, source: 'freesound.org', licence: 'CC0', url: '', until: '' },
    { id: uid('a'), name: 'Silence (cut ambience)', kind: 'silence', shot: 7, offset: -0.4, source: '', licence: '', url: '', until: '' },
    { id: uid('a'), name: 'Record scratch', kind: 'gag', shot: 8, offset: 0, source: 'freesound.org', licence: 'CC0', url: '', until: '' },
  ];
  const sc = (v, r) => ({ v, r });
  p.score = {
    hook: sc(2, 'Bunty + phone + "needs the Wi-Fi password" in line 1'),
    open: sc(2, 'What IS the password?'),
    escalation: sc(2, 'house name → dog name → just asks'),
    specific: sc(2, '"Sharma Villa", "Beware of TIGER" signs'),
    twist: sc(2, 'the password is a message to Bunty, last word'),
    reaction: sc(1, '0.9 s hold on Bunty; could be longer'),
    ending: sc(1, 'loops to the sofa, but the tag is soft'),
    length: sc(2, '~18 s, well under 30'),
  };
  p.post = { title: 'He guessed the neighbour\'s Wi-Fi password', description: 'Bunty tries everything. #comedy #animation #wifi #shorts',
    hashtags: '#comedy #animation #wifi #desi #shorts', ask: 'Send this to the friend who uses your Wi-Fi', coverTime: 14 };
  return p;
}

// ---------- persistence ----------
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.projects) && s.projects.length) return s;
    }
  } catch (e) { console.warn('load failed', e); }
  const demo = demoProject();
  return { projects: [demo], currentId: demo.id, log: [], tab: 'ideas' };
}

export const state = load();

export function project() {
  return state.projects.find((p) => p.id === state.currentId) || state.projects[0];
}

let saveTimer = null;
export function save(reRender = false) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); }
  }, 250);
  listeners.forEach((fn) => fn(reRender));
}
export function onChange(fn) { listeners.add(fn); }

export function addProject(p) {
  state.projects.push(p);
  state.currentId = p.id;
  save(true);
}
export function removeProject(id) {
  state.projects = state.projects.filter((p) => p.id !== id);
  if (!state.projects.length) state.projects.push(blankProject());
  state.currentId = state.projects[0].id;
  save(true);
}

// Fill in fields missing from older/imported files.
export function upgrade(p) {
  const b = blankProject(p.name);
  for (const k of Object.keys(b)) if (p[k] === undefined) p[k] = b[k];
  for (const k of Object.keys(b.script)) if (p.script[k] === undefined) p.script[k] = b.script[k];
  for (const k of Object.keys(b.series)) if (p.series[k] === undefined) p.series[k] = b.series[k];
  for (const k of Object.keys(b.voice)) if (p.voice[k] === undefined) p.voice[k] = b.voice[k];
  if (!p.id) p.id = uid('p');
  return p;
}
