#!/usr/bin/env python3
"""dharam.gita.gyan #8 voice stage: minimal project json + ONE Gemini voice request (cached). Sutradhar only."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-08-ram-naam"
LINES = [
 ("SUTRADHAR", "अपने ही प्रभु श्रीराम के सामने… हनुमान जी क्यों खड़े हो गए?"),
 ("SUTRADHAR", "कथा है कि राजा ययाति से ऋषि विश्वामित्र का अपमान हो गया।"),
 ("SUTRADHAR", "विश्वामित्र ने श्रीराम से राजा को दंड देने को कहा।"),
 ("SUTRADHAR", "राजा हनुमान जी की शरण में पहुँचे… और उन्होंने रक्षा का वचन दे दिया!"),
 ("SUTRADHAR", "श्रीराम ने बाण चलाए… पर हनुमान जी बस \"राम-राम\" जपते रहे।"),
 ("SUTRADHAR", "हर बाण, उनके पास पहुँचते ही, फूल बन गया!"),
 ("SUTRADHAR", "श्रीराम मुस्कुराए… श्रीराम से भी बड़ा है, श्रीराम का नाम!"),
 ("SUTRADHAR", "सच्चे राम भक्त को Share करो… ऐसी कथाओं के लिए Follow करो!"),
]
VOICE = {4: "श्रीराम ने बाण चलाए… पर हनुमान जी बस राम… राम… जपते रहे।", 7: "सच्चे राम भक्त को शेयर करो… ऐसी कथाओं के लिए फ़ॉलो करो!"}
BEAT = {5: 0.6}   # silence and flute before the teaching line
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, crisp and urgent, never slow. He opens with a sharp, gripping question; "
 "tense on 'अपमान हो गया' and 'दंड देने को कहा'; firm and proud on 'रक्षा का वचन दे दिया'; urgent on 'बाण चलाए', then soft and devoted on 'राम… राम…'; "
 "a sudden hush of wonder on 'फूल बन गया'; then slow, warm and full of devotion on 'श्रीराम से भी बड़ा है, श्रीराम का नाम'; friendly and bright on the Share and Follow line. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk08", "name": "dharam.gita.gyan #8 · हनुमान जी श्रीराम के सामने क्यों खड़े हुए",
 "script": {"title": "dharam.gita.gyan #8", "limit": 32, "wps": 2.7,
   "lines": [{"speaker": s, "text": t, "voiceText": VOICE.get(i, t), "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Shrota", "voice": "Algenib"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.12}},
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
