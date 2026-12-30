"""Music bed for "Mummy Papa, Har Subah": a real dholak loop (CC0, 85 bpm) at 120 bpm, cut on the beats of scene.js, and the sound list of the project."""
import json, os, subprocess
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); R = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/sfx/dholak.mp3', '-af', f'atempo={120/85:.5f}', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32); on = int(np.argmax(np.abs(a) > 0.05 * np.abs(a).max())); a = a[on:]; bar = np.zeros(4 * R, np.float32); n = min(len(a), 4 * R); bar[:n] = a[:n]
out = np.zeros(15 * R, np.float32)
def play(t0, t1, g, fade=0.03):
    i0, i1 = int(t0 * R), int(t1 * R); idx = (np.arange(i0, i1) - int(round(t0 * 2) / 2 * R)) % len(bar); env = np.minimum(1, np.minimum(np.arange(i1 - i0), np.arange(i1 - i0)[::-1]) / (fade * R)); out[i0:i1] += bar[idx] * g * env
play(0, 4.98, 1.0, 0.004); play(6.0, 7.5, 0.4); play(9.0, 11.4, 1.25, 0.004); play(12.5, 13.05, 0.9, 0.004); play(14.0, 15.0, 0.8, 0.004)  # silence after the third slap, before the hip hit, and when he sees the shirt
out /= np.abs(out).max() * 1.05
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '192k', f'{H}/sfx/music.mp3'], input=out.tobytes(), check=True)
src = json.load(open(f'{H}/sfx/sources.json'))
def s(name, f, at, gain, until=None, start=0, key=None):
    q = src.get(key or f, {}); d = dict(id=f'{f}_{at}', name=name, kind='cue', shot=0, offset=at, file=f'sfx/{f}.mp3', gain=gain, source=f"Freesound: {q.get('name')} by {q.get('username')}", licence='CC0', url=q.get('url', ''))
    if until: d['until'] = until
    if start: d['start'] = start
    return d
L = [s('Dholak bed', 'music', 0, -7, key='dholak'), s('Cloth rustle', 'cloth', 0, 18, 4.9), s('Slap 1', 'slap', 2.97, -6), s('Swat bangles', 'bangle', 3.2, 0), s('Slap 2', 'slap', 3.97, -5), s('Swat bangles', 'bangle', 4.2, 0), s('Slap 3', 'slap2', 4.98, -3), s('Slap 3 body', 'slap', 4.98, -3),
     s('Bangles, getting up', 'bangle', 6.1, 0), s('Cloth, pallu', 'cloth', 7.0, 18, 7.5, 2), s('Wind up', 'whoosh', 7.72, -10, 8.3), s('Hip hit', 'thud', 8.0, -8), s('Boing', 'boing', 8.02, -9, 8.75), s('Crash', 'thud', 8.7, -6), s('Things fall', 'fall', 8.72, 0), s('Water', 'splash', 8.75, -10, 10.2),
     s('Door squeak', 'squeak', 11.4, 0, 12.4), s('Thumbs up', 'sting', 12.62, -12), s('Bangles, pointing', 'bangle', 13.18, 0), s('Shirt over the head', 'cloth', 14.05, 18, 15, 1)]
p = f'{H}/gyan-mm-01.json'; d = json.load(open(p)); d['sounds'] = L; json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1)
open(f'{H}/CREDITS.md', 'w').write('# CREDITS · Mummy Papa, Har Subah\n\nSound effects (all CC0 1.0, public domain), from Freesound:\n\n' + ''.join(f"- {k}: {v['name']} by {v['username']}: {v['url']}\n" for k, v in src.items()))
