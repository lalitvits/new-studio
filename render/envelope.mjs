import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

// Loudness envelope from the voice (mouth opens by real loudness), if the project has none.
export function envelopeFromAudio(file, rate = 60) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const data = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const env = [];
  let peak = 1e-6;
  for (let n = 0; n * 16000 / rate < data.length; n++) { // exact window starts: a rounded step drifts 0.1 s in 40 s
    const i = Math.round(n * 16000 / rate), hop = Math.round((n + 1) * 16000 / rate) - i;
    let s = 0;
    for (let k = i; k < Math.min(i + hop, data.length); k++) s += data[k] * data[k];
    const v = Math.sqrt(s / hop); env.push(v); if (v > peak) peak = v;
  }
  return env.map((v) => Math.min(1, v / (peak * 0.7)));
}

// The voice next to a project file (same name, .mp3 / .wav / .m4a), as an envelope for window.setup(); null without one.
export function projectEnvelope(projectFile) {
  const f = ['.mp3', '.wav', '.m4a'].map((x) => projectFile.replace(/\.json$/, x)).find((x) => fs.existsSync(x));
  return f ? envelopeFromAudio(f) : null;
}
