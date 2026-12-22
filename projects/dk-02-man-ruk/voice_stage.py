#!/usr/bin/env python3
"""dharma.katha #2 voice stage: writes a minimal project json and makes the voice (ONE Gemini request, cached)."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-02-man-ruk"
LINES = [
 ("SUTRADHAR", "अर्जुन… महाभारत का सबसे बड़ा योद्धा, एक चीज़ से हार गया!"),
 ("SUTRADHAR", "\"हे कृष्ण, मन को रोकना, हवा को मुट्ठी में बंद करने जैसा है!\""),
 ("SUTRADHAR", "हमारा भी यही हाल है: overthinking!"),
 ("KRISHNA", "सच है अर्जुन, मन चंचल है। पर अभ्यास और वैराग्य से झुकता है।"),
 ("KRISHNA", "रोज़ थोड़ा ध्यान… और जो बस में नहीं, उसे छोड़ दो।"),
 ("SUTRADHAR", "रोज़ की छोटी कोशिश, मन को जीत लेती है।"),
 ("SUTRADHAR", "फ़ॉलो करो! अशांत मन? कमेंट में लिखो: जय श्री कृष्ण!"),
]
BEAT = {2: 0.45, 4: 0.35}   # a breath before Krishna answers; a breath before the closing lesson
p = {"id": "p_dk02", "name": "dharma.katha #2 · मन को कैसे रोकें",
 "script": {"title": "dharma.katha #2", "limit": 40, "wps": 2.4,
   "lines": [{"speaker": s, "text": t, "voiceText": t, "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "KRISHNA": ["Achird", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Kanha", "voice": "Achird"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.1}, "KRISHNA": {"speaker": "B", "pitch": -1, "tempo": 1.08}},
     "style": "Direction: Sutradhar is a deep, warm, grown-up storyteller, like a devotional katha narrator: calm, resonant, with real feeling. He starts dramatic and a little breathless for the storm (Arjun's defeat), quotes Arjun's words with a tired, helpless ache, says 'overthinking' with a rueful half-smile, then turns soft, hopeful and gentle for the lesson, and ends warm and inviting. Kanha is the grown-up Shri Krishna: serene, smiling, unhurried, deeply kind, his voice low and melodic, never scolding; he pauses slightly before 'अभ्यास' and 'वैराग्य' so the two words land. Natural Hindi pronunciation and rhythm, expressive intonation, short natural pauses between lines. Say each line only once."}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ)
env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
