import { h, badge, fmt, download, hash } from '../util.js';
import { save } from '../store.js';
import { rule, btn, toast } from '../ui.js';
import { timeline, shotAt } from '../analysis.js';
import { renderFrame, cameraMoving, W, H } from '../draw/renderer.js';
import { getAudio } from '../media.js';
import { anim, state as appState } from '../runtime.js';

const opt = (p, extra = {}) => ({ env: p.voice.env, envRate: p.voice.envRate || 60, ...extra });

// Motion bar (RULES 6): render small frames at 30 fps, compare consecutive frames.
export async function measureMotion(p, onProgress) {
  const tl = timeline(p);
  const cv = document.createElement('canvas'); cv.width = 135; cv.height = 240;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const fps = 30, n = Math.ceil(tl.duration * fps);
  let prev = null, moving = 0, cam = 0, run = 0, runStart = 0;
  const still = [], person = [];
  for (let f = 0; f < n; f++) {
    const t = f / fps;
    const info = renderFrame(ctx, p, tl, t, opt(p, { captions: false }));
    if (t < 3 && f % 7 === 0) person.push({ t, ok: info.personVisible });
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    if (prev) {
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]);
      const diff = sum / (d.length / 4) / 3;
      if (diff > 0.15) { moving++; if (run > 15) still.push([runStart / fps, t]); run = 0; }
      else { if (!run) runStart = f; run++; }
    } else moving++;
    if (cameraMoving(p, tl, t)) cam++;
    prev = d;
    if (f % 30 === 0) { onProgress?.(f / n); await new Promise((r) => setTimeout(r)); }
  }
  if (run > 15) still.push([runStart / fps, n / fps]);
  return { motionPct: (moving / n) * 100, cameraPct: (cam / n) * 100, still, person, frames: n, at: Date.now() };
}

export function renderPreview(p, root) {
  const tl = timeline(p);
  const cv = h('canvas', { width: 540, height: 960, class: 'phone big' });
  const ctx = cv.getContext('2d');
  const st = appState.player ||= { t: 0, playing: false, captions: true, safe: false, loop: true };
  let audio = null;
  getAudio(p.id).then((b) => { if (b) { audio = new Audio(URL.createObjectURL(b)); audio.preload = 'auto'; } });

  const scrub = h('input', { type: 'range', min: 0, max: tl.duration, step: 0.01, value: st.t, class: 'scrub',
    oninput: (e) => { st.t = +e.target.value; if (audio) audio.currentTime = Math.max(0, st.t - (p.voice.offset || 0)); } });
  const time = h('span', { class: 'time' });
  const shotLbl = h('span', { class: 'time' });
  const playBtn = btn('▶ Play', () => toggle(), 'primary');
  let last = null;
  const toggle = (force) => {
    st.playing = force ?? !st.playing;
    playBtn.textContent = st.playing ? '❚❚ Pause' : '▶ Play';
    last = null;
    if (audio) {
      if (st.playing) { audio.currentTime = Math.max(0, st.t - (p.voice.offset || 0)); audio.play().catch(() => {}); } else audio.pause();
    }
  };
  anim(cv, (now) => {
    if (st.playing) {
      if (audio && !audio.paused) st.t = audio.currentTime + (p.voice.offset || 0);
      else { if (last !== null) st.t += now - last; }
      last = now;
      if (st.t >= tl.duration) {
        if (st.loop) { st.t = 0; if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); } } else { st.t = tl.duration; toggle(false); }
      }
    }
    const info = renderFrame(ctx, p, tl, st.t, opt(p, { captions: st.captions, safe: st.safe }));
    scrub.value = st.t;
    time.textContent = `${fmt(st.t, 2)} / ${fmt(tl.duration, 2)} s`;
    shotLbl.textContent = `shot #${info.shot + 1}`;
  });

  const sheets = h('div', { class: 'sheets' });
  const motionBox = h('div');
  const full = h('div', { class: 'fullsize' });
  const syncBox = h('div', { class: 'thumbs' });

  const contactSheets = async () => {
    sheets.replaceChildren(h('small', {}, 'Rendering…'));
    const small = document.createElement('canvas'); small.width = 216; small.height = 384;
    const sctx = small.getContext('2d');
    const out = [];
    const n = Math.ceil(tl.duration);
    for (let s = 0; s < n; s++) {
      renderFrame(sctx, p, tl, s, opt(p, { captions: true }));
      const url = small.toDataURL('image/jpeg', 0.8);
      out.push(h('figure', { onclick: () => { st.t = s; toggle(false); } }, h('img', { src: url }), h('figcaption', {}, `${s}s · #${shotAt(tl, s) + 1}`)));
      if (s % 4 === 3) await new Promise((r) => setTimeout(r));
    }
    const groups = [];
    for (let i = 0; i < out.length; i += 20) groups.push(h('div', { class: 'sheet' }, h('h4', {}, `Sheet ${i / 20 + 1} (${i}-${Math.min(out.length, i + 20) - 1} s)`), h('div', { class: 'thumbs' }, out.slice(i, i + 20))));
    sheets.replaceChildren(...groups, h('small', {}, 'Click a frame to jump there. Sheets hide broken hands and clipped text: check key frames at full size too.'));
  };

  const runMotion = async () => {
    motionBox.replaceChildren(h('small', {}, 'Measuring… 0%'));
    const m = await measureMotion(p, (k) => { motionBox.firstChild.textContent = `Measuring… ${Math.round(k * 100)}%`; });
    appState.motion = { ...m, projectId: p.id };
    const noPerson = m.person.filter((x) => !x.ok);
    motionBox.replaceChildren(h('div', { class: 'row' },
      badge(m.motionPct >= 96, `motion ${fmt(m.motionPct)}% (≥96)`),
      badge(m.cameraPct >= 83, `camera ${fmt(m.cameraPct)}% (≥83)`),
      badge(!m.still.length, m.still.length ? `${m.still.length} still window(s) > 0.5 s` : 'no still window > 0.5 s'),
      badge(!noPerson.length, noPerson.length ? `no person at ${noPerson.map((x) => fmt(x.t, 2)).join(', ')} s` : 'person in every checked frame of 0-3 s')),
      ...(m.still.length ? [h('small', {}, 'Still: ' + m.still.map((w) => `${fmt(w[0], 2)}-${fmt(w[1], 2)} s`).join(', ') + ' → add camera drift, a character action or background life.')] : []));
  };

  const fullSize = () => {
    const big = h('canvas', { width: W, height: H });
    renderFrame(big.getContext('2d'), p, tl, st.t, opt(p, { captions: st.captions }));
    full.replaceChildren(h('div', { class: 'row' }, h('b', {}, `Frame at ${fmt(st.t, 2)} s, 1:1 (1080×1920)`),
      btn('Download PNG', () => big.toBlob((b) => download(`frame_${fmt(st.t, 2)}s.png`, b))),
      btn('Close', () => full.replaceChildren(), 'ghost')), h('div', { class: 'scrollbox' }, big));
  };

  const syncCheck = () => {
    const picks = [];
    const n = tl.words.length;
    const seed = Math.floor(Date.now() / 1000);
    for (let k = 0; picks.length < Math.min(5, n) && k < 50; k++) { const i = Math.floor(hash(seed + k) * n); if (!picks.includes(i)) picks.push(i); }
    picks.sort((a, b) => a - b);
    const small = document.createElement('canvas'); small.width = 270; small.height = 480;
    syncBox.replaceChildren(...picks.map((i) => {
      const w = tl.words[i];
      renderFrame(small.getContext('2d'), p, tl, w.t + 0.04, opt(p));
      return h('figure', {}, h('img', { src: small.toDataURL('image/jpeg', 0.85) }), h('figcaption', {}, `“${w.text}” @ ${fmt(w.t, 2)} s: highlighted?`));
    }));
  };

  const record = async () => {
    if (!window.MediaRecorder) { toast('This browser cannot record. Use the cloud render.'); return; }
    const rc = h('canvas', { width: W, height: H });
    const rctx = rc.getContext('2d');
    const stream = rc.captureStream(30);
    let ac, src;
    const blob = await getAudio(p.id);
    let el = null;
    if (blob) {
      el = new Audio(URL.createObjectURL(blob));
      ac = new AudioContext(); src = ac.createMediaElementSource(el);
      const dest = ac.createMediaStreamDestination(); src.connect(dest); src.connect(ac.destination);
      dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
    }
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10_000_000 });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => { download(`${(p.script.title || 'short').replace(/[^\w-]+/g, '_')}.webm`, new Blob(chunks, { type: 'video/webm' })); toast('Recording saved'); ac?.close(); };
    toast('Recording in real time… keep this tab visible');
    rec.start();
    const t0 = performance.now() + 0;
    if (el) { el.currentTime = 0; await el.play().catch(() => {}); }
    await new Promise((res) => {
      const step = () => {
        const t = el && !el.paused ? el.currentTime + (p.voice.offset || 0) : (performance.now() - t0) / 1000;
        renderFrame(rctx, p, tl, Math.min(t, tl.duration), opt(p));
        if (t >= tl.duration) return res();
        requestAnimationFrame(step);
      };
      step();
    });
    el?.pause();
    rec.stop();
  };

  root.append(
    h('div', { class: 'head' }, h('h2', {}, '7 · Preview, contact sheets, motion bar'),
      h('p', {}, 'Check with your eyes AND with numbers before the creator sees anything. Show the creator the sheets first; render only after OK.')),
    h('div', { class: 'previewgrid' },
      h('section', { class: 'card sticky' }, cv,
        h('div', { class: 'row' }, playBtn, btn('⟲', () => { st.t = 0; if (audio) audio.currentTime = 0; }, 'ghost'), time, shotLbl), scrub,
        h('div', { class: 'row' },
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.captions, onchange: (e) => (st.captions = e.target.checked) }), ' captions'),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.safe, onchange: (e) => (st.safe = e.target.checked) }), ' safe area'),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.loop, onchange: (e) => (st.loop = e.target.checked) }), ' loop')),
        h('div', { class: 'row' },
          btn('1:1 frame', fullSize),
          btn('Set as cover', () => { p.post.coverTime = +st.t.toFixed(2); save(false); toast(`Cover frame = ${fmt(st.t, 2)} s`); }),
          btn('Record WebM', record))),
      h('div', {},
        h('section', { class: 'card' }, h('h3', {}, 'Motion bar + first 3 s'), h('div', { class: 'row' }, btn('Measure', runMotion, 'primary')), motionBox,
          rule('6', 'Visible motion ≥ 96% of frames, camera motion ≥ 83%, never > 0.5 s completely still.')),
        h('section', { class: 'card' }, h('h3', {}, '1 s contact sheets (20 per sheet)'), btn('Make sheets', contactSheets, 'primary'), sheets),
        h('section', { class: 'card' }, h('h3', {}, 'Sync check: 5 random words'), btn('Pick 5 words', syncCheck), syncBox),
        full)),
  );
  if (appState.motion && appState.motion.projectId === p.id) {
    const m = appState.motion;
    motionBox.append(h('small', {}, `Last measured: motion ${fmt(m.motionPct)}%, camera ${fmt(m.cameraPct)}%, ${m.still.length} still window(s).`));
  }
}
