#!/usr/bin/env python3
"""dharam.gita.gyan #4 voice stage: minimal project json + ONE Gemini voice request (cached). Vyasa shares speaker A with the narrator (lower, slower)."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-04-ganesh-dant"
LINES = [
 ("SUTRADHAR", "गणेश जी का एक दाँत टूटा क्यों है? कथा कहती है: उन्होंने ख़ुद तोड़ा था!"),
 ("SUTRADHAR", "महर्षि व्यास को महाभारत लिखवानी थी।"),
 ("GANESHA", "लिखूँगा। पर आप एक पल भी रुके, तो मेरी कलम रुक जाएगी!"),
 ("VYASA", "मंज़ूर! पर हर श्लोक समझकर ही लिखना।"),
 ("SUTRADHAR", "व्यास जी बोलते गए, गणेश जी लिखते गए… और तभी, कलम टूट गई!"),
 ("SUTRADHAR", "न रुके, न घबराए। अपना ही दाँत तोड़ा, स्याही में डुबोया… और लिखते रहे।"),
 ("SUTRADHAR", "महाभारत पूरी हुई।"),
 ("SUTRADHAR", "लक्ष्य बड़ा हो, तो बहाना नहीं, रास्ता ढूँढो।"),
 ("SUTRADHAR", "ऐसी कथा रोज़? फ़ॉलो करो! कमेंट में लिखो: गणपति बप्पा मोरया!"),
]
BEAT = {4: 0.3, 5: 0.3, 6: 0.6, 7: 0.3, 8: 0.3}
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller with energy and wonder: he opens with real curiosity, almost whispering the secret 'उन्होंने ख़ुद तोड़ा था', "
 "speeds up with excitement while the writing goes on, a sharp surprised stop on 'कलम टूट गई', then slow, strong and full of awe on 'अपना ही दाँत तोड़ा'; calm and clear on the lesson, "
 "joyful and inviting at the end, with devotion on 'गणपति बप्पा मोरया'. Vyasa, read by the same voice, is an old sage: slower, deeper, smiling. "
 "Ganesha is wise, sweet, warm and confident, a friendly smile in the voice, never comic or childish. Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk04", "name": "dharam.gita.gyan #4 · गणेश जी का दाँत",
 "script": {"title": "dharam.gita.gyan #4", "limit": 45, "wps": 2.4,
   "lines": [{"speaker": s, "text": t, "voiceText": t, "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "VYASA": ["Charon", ""], "GANESHA": ["Achird", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Ganesha", "voice": "Achird"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.2}, "VYASA": {"speaker": "A", "pitch": -2, "tempo": 1.12}, "GANESHA": {"speaker": "B", "pitch": 0, "tempo": 1.12}},
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
