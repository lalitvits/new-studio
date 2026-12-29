#!/usr/bin/env python3
"""dharam.gita.gyan #11 voice stage: minimal project json + ONE Gemini voice request (cached). Sutradhar + Ganesha."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-11-ganesh-tulsi"
LINES = [
 ("SUTRADHAR", "तुलसी सबसे पवित्र है… फिर भी गणेश जी को चढ़ाना मना है!"),
 ("SUTRADHAR", "वजह है, एक अनसुना श्राप।"),
 ("SUTRADHAR", "कथा है कि गणेश जी गंगा किनारे तपस्या कर रहे थे।"),
 ("SUTRADHAR", "देवी तुलसी मोहित हो गईं… और विवाह का प्रस्ताव रख दिया।"),
 ("GANESHA", "\"क्षमा करें देवी, मैं ब्रह्मचारी हूँ।\""),
 ("SUTRADHAR", "तुलसी जी ने क्रोध में श्राप दिया: \"तुम्हारे एक नहीं, दो विवाह होंगे!\""),
 ("SUTRADHAR", "गणेश जी ने भी श्राप दिया:"),
 ("GANESHA", "\"तुम्हारा विवाह असुर शंखचूड़ से होगा… और तुम पौधा बनोगी!\""),
 ("SUTRADHAR", "तुलसी जी ने क्षमा माँगी। गणेश जी पिघल गए:"),
 ("GANESHA", "\"तुम विष्णु जी को सबसे प्रिय होगी… पर मेरी पूजा में नहीं।\""),
 ("SUTRADHAR", "गुस्से में लिए फ़ैसले, हमेशा भारी पड़ते हैं।"),
 ("SUTRADHAR", "आज गुस्सा आए, तो पहले गहरी साँस लो।"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: गणपति बप्पा मोरया!"),
]
VOICE = {4: "क्षमा करें देवी, मैं ब्रह्मचारी हूँ।", 5: "तुलसी जी ने क्रोध में श्राप दिया: तुम्हारे एक नहीं, दो विवाह होंगे!",
         7: "तुम्हारा विवाह असुर शंखचूड़ से होगा… और तुम पौधा बनोगी!", 9: "तुम विष्णु जी को सबसे प्रिय होगी… पर मेरी पूजा में नहीं।"}
BEAT = {9: 0.6}   # silence and flute before the teaching line
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, crisp and gripping, never slow. He opens reverent on 'सबसे पवित्र', then sharp and astonished on 'मना है'; "
 "low and secretive on 'अनसुना श्राप'; calm wonder by the Ganga; tender on 'मोहित हो गईं'; on the curse line he turns intense and voices the angry goddess, hitting 'दो'; "
 "soft and moved on 'क्षमा माँगी' and 'पिघल गए'; warm and certain on the lesson; bright and inviting on the last line, full of joy on 'गणपति बप्पा मोरया'. "
 "Ganesha is a young grown-up god with a gentle, clear, dignified voice: polite and kind on 'क्षमा करें देवी'; calm and firm, never shouting, on 'असुर शंखचूड़'; full of love on 'सबसे प्रिय', soft on 'नहीं'. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
CUTS = json.load(open(os.path.join(HERE, "cuts.json"))) if os.path.exists(os.path.join(HERE, "cuts.json")) else None
p = {"id": "p_dk11", "name": "dharam.gita.gyan #11 · गणेश जी को तुलसी क्यों नहीं चढ़ती?",
 "script": {"title": "dharam.gita.gyan #11", "limit": 55, "wps": 2.5,
   "lines": [{"speaker": s, "text": t, "voiceText": VOICE.get(i, t), "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "GANESHA": ["Achird", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Ganesha", "voice": "Achird"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.14}, "GANESHA": {"speaker": "B", "pitch": 0, "tempo": 1.06}},
     **({"cuts": CUTS} if CUTS else {}), "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
