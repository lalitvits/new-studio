#!/usr/bin/env python3
"""dharam.gita.gyan #5 voice stage: minimal project json + ONE Gemini voice request (cached). Jambavan is a second voice."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-05-hanuman-shakti"
LINES = [
 ("SUTRADHAR", "हनुमान जी चुप क्यों बैठे थे? वे अपनी ही शक्ति भूल चुके थे!"),
 ("SUTRADHAR", "सीता माता की खोज… और सामने सौ योजन का समुद्र।"),
 ("SUTRADHAR", "किसी को पार जाने का भरोसा नहीं था।"),
 ("SUTRADHAR", "तभी बूढ़े जाम्बवान बोले:"),
 ("JAMBAVAN", "चुप क्यों हो, बलवान? ऐसा कौन सा काम है, जो तुमसे न हो सके?"),
 ("SUTRADHAR", "सुनते ही हनुमान जी को अपनी शक्ति याद आ गई!"),
 ("SUTRADHAR", "शरीर पर्वत जैसा हुआ… और वे समुद्र लाँघने उड़ चले!"),
 ("SUTRADHAR", "शक्ति आपमें भी है। आज किसी अपने को याद दिलाओ: तुम कर सकते हो!"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: जय बजरंगबली!"),
]
BEAT = {4: 0.5, 6: 0.7, 7: 0.3}
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller. He opens quietly, with real curiosity and a little sadness, as if sharing a secret; heavy and hushed on 'सौ योजन का समुद्र' and 'भरोसा नहीं था'; "
 "then wonder rises on 'अपनी शक्ति याद आ गई', and full, soaring, goosebump energy on 'शरीर पर्वत जैसा हुआ' and 'समुद्र लाँघने उड़ चले'; warm, close and personal on the lesson, firm and loving on 'तुम कर सकते हो'; "
 "joyful and devoted on 'जय बजरंगबली'. Jambavan is a very old, kind and mighty elder: slow, deep, gravelly, loving, each word a challenge that lifts the listener; never comic. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk05", "name": "dharam.gita.gyan #5 · हनुमान जी की शक्ति",
 "script": {"title": "dharam.gita.gyan #5", "limit": 45, "wps": 2.4,
   "lines": [{"speaker": s, "text": t, "voiceText": t, "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "JAMBAVAN": ["Algenib", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Jambavan", "voice": "Algenib"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.12}, "JAMBAVAN": {"speaker": "B", "pitch": -1, "tempo": 1.05}},
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
