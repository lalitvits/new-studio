#!/usr/bin/env python3
"""dharam.gita.gyan #1 voice stage: writes a minimal project json and makes the voice (ONE Gemini request, cached)."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-01-karm-phal"
LINES = [
 ("HANUMAN", "कान्हा! इतनी मेहनत की… फल कुछ नहीं मिला!"),
 ("KRISHNA", "हनुमान, बीज बोकर क्या उसी दिन आम खाते हैं?"),
 ("HANUMAN", "नहीं कान्हा!"),
 ("KRISHNA", "काम है बीज बोना, और प्यार से सींचना।"),
 ("KRISHNA", "गीता कहती है: कर्म पर अधिकार है, फल पर नहीं।"),
 ("KRISHNA", "सच्चे मन से करो, मीठा फल ज़रूर आएगा।"),
 ("SUTRADHAR", "रोज़ ऐसी कथा? फ़ॉलो करो!"),
 ("KRISHNA", "कमेंट में लिखो: जय श्री कृष्ण!"),
]
BEAT = {3: 0.3, 5: 0.8}   # silence before the teaching line; reaction beat after the last word of the lesson
p = {"id": "p_dk01", "name": "dharam.gita.gyan #1 · कर्म का फल",
 "script": {"title": "dharam.gita.gyan #1", "limit": 40, "wps": 2.4,
   "lines": [{"speaker": s, "text": t, "voiceText": t, "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"HANUMAN": ["Puck", ""], "KRISHNA": ["Achird", ""]},
   "batch": {"speakers": {"A": {"name": "Hanu", "voice": "Puck"}, "B": {"name": "Kanha", "voice": "Achird"}},
     "cast": {"HANUMAN": {"speaker": "A", "pitch": 2, "tempo": 1.1}, "KRISHNA": {"speaker": "B", "pitch": 0, "tempo": 1.07}, "SUTRADHAR": {"speaker": "A", "pitch": -5, "tempo": 0.98}},
     "style": "Hanu is a small, earnest, sad-then-hopeful child. Kanha is a gentle, smiling, warm, calm child teacher who speaks slowly and kindly. Slow, soft, devotional storytelling pace with short pauses between lines. The line \"रोज़ ऐसी कथा? फ़ॉलो करो!\" is said by Hanu but as a deep, warm, grown-up storyteller (a Sutradhar narrator), not a child. Say each line only once."}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ)
env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
