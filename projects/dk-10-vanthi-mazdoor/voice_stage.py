#!/usr/bin/env python3
"""dharam.gita.gyan #10 voice stage: minimal project json + ONE Gemini voice request (cached). Sutradhar + the labourer."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-10-vanthi-mazdoor"
LINES = [
 ("SUTRADHAR", "राजा ने मज़दूर की पीठ पर छड़ी मारी… और चोट ख़ुद राजा को लगी!"),
 ("SUTRADHAR", "पूरी प्रजा को भी! आख़िर वो मज़दूर कौन था?"),
 ("SUTRADHAR", "मदुरै में बाढ़ आई। राजा का हुक्म था: हर घर से एक आदमी बाँध बनाए।"),
 ("SUTRADHAR", "बूढ़ी वंती अम्मा अकेली थीं। रोकर महादेव को पुकारा।"),
 ("SUTRADHAR", "तभी एक मज़दूर आया:"),
 ("SHRAMIK", "\"अम्मा, थोड़ा प्रसाद खिला दो… तुम्हारी मिट्टी मैं ढो दूँगा।\""),
 ("SUTRADHAR", "प्रसाद खाया, नाचा… और बाँध पर ही सो गया!"),
 ("SUTRADHAR", "राजा ने गुस्से में छड़ी मारी। और वही चोट, सबकी पीठ पर लगी!"),
 ("SUTRADHAR", "मज़दूर ने एक टोकरी मिट्टी डाली, बाढ़ थम गई… और वो ग़ायब!"),
 ("SUTRADHAR", "वो मज़दूर… ख़ुद महादेव थे!"),
 ("SUTRADHAR", "राजा घुटनों पर गिर पड़ा।"),
 ("SUTRADHAR", "भक्ति सच्ची हो, तो महादेव मज़दूर भी बन जाते हैं।"),
 ("SUTRADHAR", "आज किसी अकेले बुज़ुर्ग का हाथ बँटाओ।"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: हर हर महादेव!"),
]
VOICE = {5: "अम्मा, थोड़ा प्रसाद खिला दो… तुम्हारी मिट्टी मैं ढो दूँगा।"}
BEAT = {8: 0.6}   # silence before the reveal
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, crisp and gripping, never slow. He opens sharp and shocked, hitting 'मारी' and 'राजा को'; "
 "a curious, lowered voice on 'मज़दूर कौन था'; urgent on the flood; soft and moved on the lonely old woman; amused and light on 'नाचा' and 'सो गया'; hard on the king's blow; "
 "hushed amazement on 'ग़ायब'; full of awe and devotion on 'ख़ुद महादेव थे'; warm and certain on the lesson; bright and inviting on the last line. "
 "Shramik is a young, charming labourer with a gentle, smiling, playful voice, loving to the old woman, no theatrical echo. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk10", "name": "dharam.gita.gyan #10 · महादेव मज़दूर क्यों बने?",
 "script": {"title": "dharam.gita.gyan #10", "limit": 60, "wps": 2.5,
   "lines": [{"speaker": s, "text": t, "voiceText": VOICE.get(i, t), "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "SHRAMIK": ["Achird", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Shramik", "voice": "Achird"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.12}, "SHRAMIK": {"speaker": "B", "pitch": 0, "tempo": 1.06}},
     "cuts": [[0.02, 5.88], [6.42, 10.28], [10.87, 16.40], [17.10, 21.38], [22.13, 23.41], [24.14, 28.51], [29.20, 33.15],
              [33.90, 38.85], [39.39, 44.81], [45.51, 48.69], [49.28, 50.95], [51.51, 55.46], [56.28, 58.62], [59.46, 64.21]],   # hand-checked: the automatic split put "अम्मा" into line 5
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
