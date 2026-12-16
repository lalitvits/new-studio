// Voice audio kept in IndexedDB (too big for localStorage), plus loudness envelope for mouth animation.
const DB = 'shorts-studio-media';

function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function putAudio(key, blob) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction('files', 'readwrite');
    tx.objectStore('files').put(blob, key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

export async function getAudio(key) {
  try {
    const d = await db();
    return await new Promise((res) => {
      const r = d.transaction('files').objectStore('files').get(key);
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => res(null);
    });
  } catch { return null; }
}

export async function delAudio(key) {
  const d = await db();
  d.transaction('files', 'readwrite').objectStore('files').delete(key);
}

// RMS loudness per 1/rate s, normalised 0..1 (mouth opens by real loudness: RULES 7.2)
export async function envelope(blob, rate = 60) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const buf = await ac.decodeAudioData(await blob.arrayBuffer());
  const data = buf.getChannelData(0);
  const hop = Math.floor(buf.sampleRate / rate);
  const env = [];
  let peak = 1e-6;
  for (let i = 0; i < data.length; i += hop) {
    let s = 0;
    for (let k = i; k < Math.min(i + hop, data.length); k++) s += data[k] * data[k];
    const v = Math.sqrt(s / hop);
    env.push(v); if (v > peak) peak = v;
  }
  ac.close();
  return { env: env.map((v) => Math.round(Math.min(1, v / (peak * 0.7)) * 100) / 100), duration: buf.duration, rate };
}
