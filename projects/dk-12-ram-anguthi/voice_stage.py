#!/usr/bin/env python3
"""dharam.gita.gyan #12 voice stage: minimal project json + ONE Gemini voice request (cached). Sutradhar + Nagraj Vasuki."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-12-ram-anguthi"
LINES = [
 ("SUTRADHAR", "हनुमान जी एक अंगूठी ढूँढने पाताल गए… और वहाँ मिला हज़ारों अंगूठियों का पहाड़!"),
 ("SUTRADHAR", "और हर अंगूठी, श्रीराम की ही थी!"),
 ("SUTRADHAR", "लोककथा है कि श्रीराम के धरती से जाने का समय आ गया था।"),
 ("SUTRADHAR", "पर यमराज अयोध्या में आ ही नहीं पा रहे थे… द्वार पर हनुमान जी जो थे!"),
 ("SUTRADHAR", "तब श्रीराम ने जान-बूझकर अपनी अंगूठी एक दरार में गिरा दी।"),
 ("SUTRADHAR", "हनुमान जी नन्हा रूप लेकर, उसे लाने पाताल पहुँच गए।"),
 ("SUTRADHAR", "वहाँ नागराज वासुकी ने वह पहाड़ दिखाया:"),
 ("VASUKI", "\"अपनी अंगूठी चुन लो।\""),
 ("SUTRADHAR", "हनुमान जी चौंक गए… सब एक जैसी!"),
 ("SUTRADHAR", "राज़ अभी खुलेगा… पहले फ़ॉलो कर लो!"),
 ("VASUKI", "\"हर कल्प में श्रीराम आते हैं, अंगूठी गिरती है… और तुम उसे ढूँढने यहाँ आते हो।\""),
 ("VASUKI", "\"जब तक लौटोगे, उनकी लीला पूरी हो चुकी होगी।\""),
 ("SUTRADHAR", "समय का चक्र, कभी नहीं रुकता।"),
 ("SUTRADHAR", "जो बदल रहा है, उसे आज प्रेम से स्वीकार करो।"),
 ("SUTRADHAR", "कमेंट में लिखो: जय श्री राम!"),
]
BEAT = {11: 0.7}   # silence and flute before the teaching line
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, crisp and gripping, never slow. He opens with wonder and lands astonished on 'पहाड़'; awed on 'श्रीराम की ही थी'; "
 "tender and calm on the line about the time to leave; a smile in the voice on 'द्वार पर हनुमान जी जो थे'; secretive on 'जान-बूझकर'; quick and adventurous on the dive to पाताल; amazed on 'सब एक जैसी'; "
 "playful, leaning in, on 'राज़ अभी खुलेगा', friendly and inviting on 'फ़ॉलो कर लो'; warm, slow-burning and certain on the lesson; full of joy on 'जय श्री राम'. "
 "Vasuki is an ancient serpent king with a very deep, calm, kind voice, a knowing smile, never threatening; gentle and moved on 'लीला पूरी हो चुकी होगी'. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
CUTS = json.load(open(os.path.join(HERE, "cuts.json"))) if os.path.exists(os.path.join(HERE, "cuts.json")) else None
p = {"id": "p_dk12", "name": "dharam.gita.gyan #12 · श्रीराम की एक अंगूठी, पाताल में हज़ारों कैसे?",
 "script": {"title": "dharam.gita.gyan #12", "limit": 58, "wps": 2.5,
   "lines": [{"speaker": s, "text": t, "voiceText": t.replace('"', "").replace("जान-बूझकर", "जानबूझकर"), "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "VASUKI": ["Algenib", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Vasuki", "voice": "Algenib"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.2}, "VASUKI": {"speaker": "B", "pitch": -1, "tempo": 1.14}},
     **({"cuts": CUTS} if CUTS else {}), "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
# The creator wants follow AND comment in the middle and no end card: the recorded comment line moves behind the follow line (cut in the pauses, 8 ms fades).
import numpy as np, wave
WAV = os.path.join(HERE, NAME + ".wav"); CUT = (34.09, 49.42, 51.63)  # end of "फ़ॉलो कर लो", start and end of the comment line
with wave.open(WAV) as w: pr = w.getparams(); a = np.frombuffer(w.readframes(pr.nframes), np.int16).astype(float)
i = [int(x * pr.framerate) for x in CUT]; k = int(0.008 * pr.framerate); up = np.linspace(0, 1, k)
def faded(x): x = x.copy(); x[:k] *= up; x[-k:] *= up[::-1]; return x
b = np.concatenate([faded(a[:i[0]]), faded(a[i[1]:min(i[2], len(a))]), faded(a[i[0]:i[1]])])
with wave.open(WAV, "w") as w: w.setparams(pr); w.writeframes(b.astype(np.int16).tobytes())
q = json.load(open(tmp)); L = q["script"]["lines"]; q["script"]["lines"] = L[:10] + [L[14]] + L[10:14]; json.dump(q, open(tmp, "w"), ensure_ascii=False, indent=1); c = q["voice"]["clock"]
print("after the move:", round(len(b) / pr.framerate, 2), "s")
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
