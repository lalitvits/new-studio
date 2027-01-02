#!/usr/bin/env python3
"""dharam.gita.gyan #6 voice stage: minimal project json + ONE Gemini voice request (cached). Krishna is the second voice."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-06-rath-raakh"
LINES = [
 ("SUTRADHAR", "युद्ध खत्म हुआ… और अर्जुन का रथ अपने आप जल उठा!"),
 ("SUTRADHAR", "अठारह दिन जो नहीं टूटा, वो पल में राख कैसे हुआ?"),
 ("SUTRADHAR", "उस शाम श्रीकृष्ण ने कहा:"),
 ("KRISHNA", "पार्थ, गांडीव और तरकश लेकर पहले तुम उतरो।"),
 ("SUTRADHAR", "अर्जुन चकित हुए… पर आज्ञा मानकर उतर गए।"),
 ("SUTRADHAR", "फिर श्रीकृष्ण उतरे, ध्वज से हनुमान जी अंतर्धान हुए…"),
 ("SUTRADHAR", "और रथ धू-धू कर जल उठा!"),
 ("KRISHNA", "पार्थ, ये रथ तो बहुत पहले जल चुका था।"),
 ("KRISHNA", "द्रोण और कर्ण के दिव्य अस्त्रों से।"),
 ("KRISHNA", "मैं इस पर बैठा था, इसलिए ये टिका रहा।"),
 ("SUTRADHAR", "मान्यता है, ध्वज पर हनुमान जी भी रक्षक थे।"),  # replaced by fix_line11.py
 ("SUTRADHAR", "हम सोचते हैं, हम अपने दम पर बचे…"),
 ("SUTRADHAR", "पर भगवान की अनदेखी कृपा हर पल साथ है।"),
 ("SUTRADHAR", "आज बस एक बार, उन्हें दिल से धन्यवाद कहो।"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: जय श्री कृष्ण!"),
]
BEAT = {1: 0.3, 2: 0.2, 6: 0.5, 10: 0.6}   # breath before the flashback, before Krishna, after the fire, before the lesson
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller with suspense in his voice. He opens with a hushed shock, as if he saw it himself; "
 "real puzzlement on 'राख कैसे हुआ'; quiet and slow on 'उस शाम'; mysterious on 'चकित हुए' and 'अंतर्धान हुए'; a big gasp of awe on 'धू-धू कर जल उठा'; "
 "then soft, close and personal on the lesson, warm and grateful on 'धन्यवाद कहो'; reverent and warm on 'ध्वज पर हनुमान जी भी रक्षक थे'; joyful and devoted on 'जय श्री कृष्ण'. "
 "Krishna is calm, gentle and loving, a small knowing smile in his voice, never loud, never dramatic; on 'बहुत पहले जल चुका था' he is tender, as if revealing a secret to a friend. "
 "Natural everyday Hindi, not slow, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk06", "name": "dharam.gita.gyan #6 · अर्जुन का रथ राख क्यों हुआ",
 "script": {"title": "dharam.gita.gyan #6", "limit": 56, "wps": 2.5,
   "lines": [{"speaker": s, "text": t, "voiceText": t, "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "KRISHNA": ["Achird", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Kanha", "voice": "Achird"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.14}, "KRISHNA": {"speaker": "B", "pitch": -1, "tempo": 1.08}},
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
