#!/usr/bin/env python3
"""dharam.gita.gyan #9 voice stage: minimal project json + ONE Gemini voice request (cached). Sutradhar + Hanuman."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-09-hanumad-ramayan"
LINES = [
 ("SUTRADHAR", "हनुमान जी ने अपनी ही लिखी रामायण… समुद्र में क्यों फेंक दी?"),
 ("SUTRADHAR", "कथा है कि लंका युद्ध के बाद, हनुमान जी हिमालय गए।"),
 ("SUTRADHAR", "वहाँ अपने नाखूनों से, चट्टानों पर उन्होंने राम-कथा लिख दी।"),
 ("SUTRADHAR", "एक दिन महर्षि वाल्मीकि आए… पढ़ते ही उनकी आँखें भर आईं।"),
 ("SUTRADHAR", "कारण पूछा, तो वाल्मीकि जी बोले:"),
 ("SUTRADHAR", "\"इतनी सुंदर रामायण के आगे… मेरी रामायण कौन पढ़ेगा?\""),
 ("HANUMAN", "\"मेरी रामायण तो बस प्रभु राम के लिए थी। दुनिया को आपकी रामायण चाहिए।\""),
 ("SUTRADHAR", "और मुस्कुराकर, उन्होंने सारी चट्टानें समुद्र में बहा दीं!"),
 ("SUTRADHAR", "असली बड़प्पन… दूसरों का मान रखने में है।"),
 ("SUTRADHAR", "आज किसी की मेहनत की, दिल से तारीफ़ करो।"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: जय बजरंगबली!"),
]
VOICE = {2: "वहाँ अपने नाखूनों से, चट्टानों पर उन्होंने राम कथा लिख दी।",
         5: "इतनी सुंदर रामायण के आगे… मेरी रामायण कौन पढ़ेगा?",
         6: "मेरी रामायण तो बस प्रभु राम के लिए थी। दुनिया को आपकी रामायण चाहिए।"}
BEAT = {7: 0.6}   # silence and flute before the teaching line
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, crisp and gripping, never slow. He opens with a sharp, astonished question; "
 "calm wonder on 'हिमालय गए' and 'नाखूनों से'; soft and moved on 'आँखें भर आईं'; on line 6 he gently voices the old sage, quiet, humble and a little sad; "
 "warm and moved on 'सारी चट्टानें समुद्र में बहा दीं'; slow and heartfelt on 'असली बड़प्पन… दूसरों का मान रखने में है'; friendly and bright on the follow line. "
 "Hanuman is a strong, grown-up, gentle voice, smiling and full of devotion, humble, never loud, no theatrical echo. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk09", "name": "dharam.gita.gyan #9 · हनुमान जी ने अपनी रामायण समुद्र में क्यों फेंकी",
 "script": {"title": "dharam.gita.gyan #9", "limit": 56, "wps": 2.5,
   "lines": [{"speaker": s, "text": t, "voiceText": VOICE.get(i, t), "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "HANUMAN": ["Orus", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Hanuman", "voice": "Orus"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.12}, "HANUMAN": {"speaker": "B", "pitch": -1, "tempo": 1.06}},
     "cuts": [[0.02, 4.11], [4.74, 8.50], [9.16, 13.25], [13.82, 17.98], [18.53, 20.66], [21.19, 25.50],
              [26.12, 32.57], [33.22, 37.19], [37.89, 40.90], [41.70, 44.38], [45.03, 49.78]],   # hand-checked: the automatic split shifted lines 3-7
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
