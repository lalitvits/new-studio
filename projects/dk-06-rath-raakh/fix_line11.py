#!/usr/bin/env python3
"""Line 11 again, alone (Sutradhar, Charon), spliced into the batch take: in the batch take 'भी' was heard as 'ही'
(which would say ONLY Hanuman ji guarded the chariot). Run after voice_stage.py."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "render")); import gemini_voice as gv; import gemini_voice_batch as gb
NAME = "dk-06-rath-raakh"; TEXT = "मान्यता है, ध्वज पर विराजे हनुमान जी इसके रक्षक थे।"
NOTE = "Say in Hindi in one smooth breath, like a warm storyteller telling a family story, brisk natural pace, no pauses inside the sentence"
wav = os.path.join(HERE, NAME + ".wav")
a = gv.trim(gv.tts(TEXT, "Charon", NOTE, os.path.join(HERE, "voice_cache")))
segs = gv.segments(a, min_gap=0.3)   # the model read the note aloud first: keep what follows the last long pause
cut = [s1[0] for s0, s1 in zip(segs, segs[1:]) if s1[0] - s0[1] > 0.8]
if cut: a = gv.trim(a[int((cut[-1] - 0.05) * gv.SR):])
print("kept", round(len(a) / gv.SR, 2), "s; heard:", gv.transcribe_array(a) if hasattr(gv, "transcribe_array") else "")
a = gb.shape(a, {"pitch": 0, "tempo": 1.02})   # read brisker than the batch take already
import wave
with wave.open(wav) as w: sr = w.getframerate(); base = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
A, B = float(sys.argv[1]), float(sys.argv[2])   # the old line's speech, from silencedetect
r = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)))
a = a * (r(base[int(A * sr):int(B * sr)]) / r(a))   # same loudness as the batch take
new = np.concatenate([base[:int(A * sr)], a, base[int(B * sr):]])
gb.write_wav(wav, new); print("line 11:", round(len(a) / sr, 2), "s; track", round(len(new) / sr, 2), "s")
p = json.load(open(os.path.join(HERE, NAME + ".json"))); p["script"]["lines"][10].update(text=TEXT, voiceText=TEXT)
json.dump(p, open(os.path.join(HERE, NAME + ".json"), "w"), ensure_ascii=False)
