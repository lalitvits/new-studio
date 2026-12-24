#!/usr/bin/env python3
"""dharam.gita.gyan #2 voice stage: writes a minimal project json and makes the voice (ONE Gemini request, cached)."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-02-man-ruk"
LINES = [
 ("SUTRADHAR", "कुरुक्षेत्र का मैदान… दुनिया का सबसे बड़ा धनुर्धर अर्जुन, आज एक हवा से हार गया!"),
 ("SUTRADHAR", "वही अर्जुन, जो चिड़िया की आँख भेद देता था। पर अपना मन… नहीं।"),
 ("SUTRADHAR", "थककर बोला: \"हे कृष्ण, मन तो हवा जैसा चंचल है। इसे रोकना, हवा को मुट्ठी में बाँधने जैसा है!\""),
 ("SUTRADHAR", "आज हमारा भी यही हाल है: रात को सौ विचार!"),
 ("SUTRADHAR", "श्रीकृष्ण मुस्कुराए।"),
 ("KRISHNA", "सच है अर्जुन, मन चंचल है। पर वश में आता है, दो चीज़ों से।"),
 ("KRISHNA", "पहला, अभ्यास। तीर भी तो रोज़ के अभ्यास से सधा था।"),
 ("KRISHNA", "दूसरा, वैराग्य। जो बस में नहीं, उसे जाने दो।"),
 ("SUTRADHAR", "अर्जुन ने गहरी साँस ली… और तूफ़ान थम गया।"),
 ("SUTRADHAR", "आज रात मन भटके, तो डाँटना मत। रोज़ थोड़ा ध्यान, जो बस में नहीं उसे जाने दो, और मन को प्यार से लौटा लाना।"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: जय श्री कृष्ण!"),
]
BEAT = {3: 0.3, 4: 0.2, 8: 0.5}   # a breath before the story turns, before Krishna speaks, before the learning
p = {"id": "p_dk02", "name": "dharam.gita.gyan #2 · मन को कैसे रोकें",
 "script": {"title": "dharam.gita.gyan #2", "limit": 40, "wps": 2.4,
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
