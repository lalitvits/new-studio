#!/usr/bin/env python3
"""Lines 7 + 8 again, in ONE request (Sutradhar, Charon), spliced into the batch take. In the batch take Gemini skipped line 8
and read line 9 twice, and the split cut 'की' off line 7. Run after voice_stage.py:  python3 fix_lines78.py 22.16 27.98 11.7
(the speech of old line 7 + the duplicate line 9, from silencedetect)."""
import os, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "render")); import gemini_voice as gv; import gemini_voice_batch as gb
NAME = "dk-07-bhishma-pratigya"
TEXT = "प्रभु ने अपनी नहीं, अपने भक्त की प्रतिज्ञा सच्ची की। सच्चे भक्त की लाज, भगवान हमेशा रखते हैं।"
NOTE = ("Say in Hindi like a deep, warm, grown-up storyteller, slow and full of devotion, moved; "
        "a clear pause between the two sentences; natural pace, no pauses inside a sentence")
wav = os.path.join(HERE, NAME + ".wav")
a = gv.trim(gv.tts(TEXT, "Charon", NOTE, os.path.join(HERE, "voice_cache")))
SKIP = float(sys.argv[3]) if len(sys.argv) > 3 else 0   # the model read the note aloud first (11.7 s in the cached take): keep what follows
a = gv.trim(a[int(SKIP * gv.SR):])
a = gv.cap_pauses(a)
a = gb.shape(a, {"pitch": 0, "tempo": 1.12})   # same touch as the Sutradhar in the batch
with wave.open(wav) as w: sr = w.getframerate(); base = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
A, B = float(sys.argv[1]), float(sys.argv[2])
r = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)))  # noqa: E731
a = a * (r(base[int(A * sr):int(B * sr)]) / r(a))
new = np.concatenate([base[:int(A * sr)], a, base[int(B * sr):]])
gb.write_wav(wav, new); print("lines 7-8:", round(len(a) / sr, 2), "s; track", round(len(new) / sr, 2), "s")
