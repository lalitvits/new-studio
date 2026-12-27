#!/usr/bin/env python3
"""dharam.gita.gyan #7 voice stage: minimal project json + ONE Gemini voice request (cached). Bhishma is the second voice."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "dk-07-bhishma-pratigya"
LINES = [
 ("SUTRADHAR", "श्रीकृष्ण ने शस्त्र न उठाने की कसम खाई थी… फिर खुद क्यों तोड़ दी?"),
 ("SUTRADHAR", "कथा है कि भीष्म पितामह ने भी प्रतिज्ञा ली थी—"),
 ("BHISHMA", "या तो मैं अर्जुन को हराऊँगा, या कृष्ण से शस्त्र उठवाऊँगा!"),
 ("SUTRADHAR", "अर्जुन घायल हुए, तो श्रीकृष्ण रथ से कूदे…"),
 ("SUTRADHAR", "टूटा पहिया उठाया, और भीष्म की ओर दौड़ पड़े!"),
 ("SUTRADHAR", "पर भीष्म डरे नहीं… धनुष रखकर, हाथ जोड़ मुस्कुराए।"),
 ("SUTRADHAR", "प्रभु ने अपनी नहीं, अपने भक्त की प्रतिज्ञा सच्ची की।"),
 ("SUTRADHAR", "सच्चे भक्त की लाज, भगवान हमेशा रखते हैं।"),
 ("SUTRADHAR", "किसी अपने को Share करो… और ऐसी कथाओं के लिए Follow करो!"),
]
VOICE = {7: "किसी अपने को शेयर करो… और ऐसी कथाओं के लिए फ़ॉलो करो!"}
BEAT = {5: 0.6}   # silence and flute before the teaching line
STYLE = ("Direction: Sutradhar is a deep, warm, grown-up storyteller, crisp and urgent, never slow. He opens with a sharp, gripping question; "
 "tense and fast on 'घायल हुए' and 'दौड़ पड़े'; a sudden hush of wonder on 'पर भीष्म डरे नहीं', soft and moved on 'हाथ जोड़ मुस्कुराए'; "
 "then slow, warm and full of devotion on 'भक्त की प्रतिज्ञा सच्ची की' and 'लाज, भगवान हमेशा रखते हैं'; friendly and bright on the Share and Follow line. "
 "Bhishma is a very old, mighty warrior with a deep, grave, ringing voice: a solemn vow, firm and proud, not shouting. "
 "Natural everyday Hindi, short natural pauses between lines. Say each line only once.")
p = {"id": "p_dk07", "name": "dharam.gita.gyan #7 · श्रीकृष्ण ने अपनी कसम क्यों तोड़ी",
 "script": {"title": "dharam.gita.gyan #7", "limit": 32, "wps": 2.5,
   "lines": [{"speaker": s, "text": t, "voiceText": VOICE.get(i, t), "punch": False, "beatAfter": BEAT.get(i, 0), "gap": ""} for i, (s, t) in enumerate(LINES)]},
 "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0,
   "geminiVoices": {"SUTRADHAR": ["Charon", ""], "BHISHMA": ["Algenib", ""]},
   "batch": {"speakers": {"A": {"name": "Sutradhar", "voice": "Charon"}, "B": {"name": "Pitamah", "voice": "Algenib"}},
     "cast": {"SUTRADHAR": {"speaker": "A", "pitch": 0, "tempo": 1.12}, "BHISHMA": {"speaker": "B", "pitch": -1, "tempo": 1.05}},
     "style": STYLE}}}
tmp = os.path.join(HERE, NAME + ".json"); json.dump(p, open(tmp, "w"), ensure_ascii=False)
env = dict(os.environ); env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
q = json.load(open(tmp)); c = q["voice"]["clock"]
print(len(c), "words; ends", round(c[-1]["end"], 1), "s")
