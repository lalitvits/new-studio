#!/usr/bin/env python3
"""dharam.gita.gyan #3 voice stage: minimal project json + ONE Gemini voice request (cached). Neha and Maa share speaker B (different pitch/tempo)."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-03-main-peeche"
LINES = [
 ("SUTRADHAR", "रात के दो बजे। नेहा की नींद गायब।"),
 ("SUTRADHAR", "फ़ोन में सबकी तरक्की… नौकरी, शादी, फ़ोटो।"),
 ("SUTRADHAR", "और उसे लगा: बस मैं ही पीछे हूँ।"),
 ("SUTRADHAR", "तभी माँ आईं।"),
 ("MAA", "अभी तक जाग रही है? सो जा, बेटा।"),
 ("NEHA", "माँ, मैं किसी लायक नहीं।"),
 ("MAA", "अगर यही बात तेरी सहेली कहती, तो?"),
 ("MAA", "तू उसे डाँटती? या गले लगाती?"),
 ("SUTRADHAR", "नेहा चुप हो गई… फिर मुस्कुराई।"),
 ("SUTRADHAR", "गीता कहती है: खुद को खुद ही ऊपर उठाओ, गिराओ मत।"),
 ("SUTRADHAR", "आज रात खुद से वैसे बात करो, जैसे अपने दोस्त से करते हो।"),
 ("SUTRADHAR", "ऐसी कहानियाँ रोज़? फ़ॉलो करो! कमेंट में लिखो: जय श्री कृष्ण!"),
]
BEAT = {3: 0.25, 8: 0.5, 9: 0.5, 11: 0.3}
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, calm and intimate, like telling a true story to a friend at night: quiet and heavy at the start "
 "(it is 2 a.m., Neha is low), then gentle and hopeful for the turn, warm and clear for the Gita line and the lesson, and friendly and inviting at the end. "
 "Neha is a tired young woman, small and honest, nearly in tears. Maa is a loving mother in her fifties: soft, a little teasing, very kind, never scolding; "
 "she pauses a beat before 'तो?' and before 'या गले लगाती?'. Natural everyday Hindi, expressive intonation, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk03", "name": "dharam.gita.gyan #3 · मैं ही पीछे हूँ?",
 "script": {"title": "dharam.gita.gyan #3", "limit": 62, "wps": 2.4,
   "lines": [{"speaker": s, "text": t, "voiceText": t, "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "NEHA": ["Sulafat", ""], "MAA": ["Sulafat", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Women", "voice": "Sulafat"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.1}, "NEHA": {"speaker": "B", "pitch": 2, "tempo": 1.05}, "MAA": {"speaker": "B", "pitch": -1, "tempo": 1.06}},
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
