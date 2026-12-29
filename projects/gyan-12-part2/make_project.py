#!/usr/bin/env python3
"""Gyan #12 Part 2 · APK Hack: Sahi Jawaab (real look, the 3D New Year room of Part 1).

Answer: 2, Priya. Airplane Mode first (internet, Wi-Fi and mobile data off) cuts the attacker's remote access and stops
OTPs being forwarded; then from another phone call the bank to block the account / cards and report on 1930 (National
Cyber Crime Helpline, MHA I4C; also cybercrime.gov.in); factory-reset the phone later. Wrong 1: a restart does not
remove the malware and the phone stays online. Wrong 3: on a phone with screen-sharing / accessibility malware the
attacker sees the new PIN. Winners: from the creator's screenshot of the Part 1 comments (placeholder until then).

Run:  python3 projects/gyan-12-part2/make_project.py   (Gemini voice: ONE request, cached; words.json from the Word clock action)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-12-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = {c["id"]: c for c in json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]}
REAL = [CAST[k] for k in ("c_tum", "c_papa", "c_rohan", "c_priya", "c_bunty")]  # locked real look, copied unchanged
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Papa ke phone mein hacker ghus gaya tha! Dekho, kiski salah sahi thi!",
     "पापा के फ़ोन में हैकर घुस गया था! देखो, किसकी सलाह सही थी!"),
    ("NARRATOR", "Number 1, Restart? Galat! Restart se virus nahi jaata, aur phone online hi rehta hai!",
     "नंबर एक, रीस्टार्ट? गलत! रीस्टार्ट से वायरस नहीं जाता, और फ़ोन ऑनलाइन ही रहता है!"),
    ("NARRATOR", "Number 3, bank app kholna? Galat! Hacker screen dekh raha hai, naya PIN bhi use mil jaayega!",
     "नंबर तीन, बैंक ऐप खोलना? गलत! हैकर स्क्रीन देख रहा है, नया पिन भी उसे मिल जाएगा!"),
    ("PRIYA", "Sahi jawaab, number 2! Pehle Airplane Mode ON, internet aur Wi-Fi band. Hacker ka connection kat gaya!",
     "सही जवाब, नंबर दो! पहले एयरप्लेन मोड ऑन, इंटरनेट और वाई-फ़ाई बंद। हैकर का कनेक्शन कट गया!"),
    ("PRIYA", "Phir doosre phone se bank ko call karke account block karao, aur 1930 par report karo!",
     "फिर दूसरे फ़ोन से बैंक को कॉल करके अकाउंट ब्लॉक कराओ, और उन्नीस सौ तीस पर रिपोर्ट करो!"),
    ("NARRATOR", "Baad mein phone factory reset karo, aur kabhi bhi anjaan APK file mat kholna!",
     "बाद में फ़ोन फ़ैक्टरी रीसेट करो, और कभी भी अनजान ए-पी-के फ़ाइल मत खोलना!"),
    ("NARRATOR", "Sahi jawaab dene walon ko shabaash! Agli paheli ke liye follow karo, aur ye video Papa ko bhejo!",
     "सही जवाब देने वालों को शाबाश! अगली पहेली के लिए फ़ॉलो करो, और ये वीडियो पापा को भेजो!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PRIYA": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 1.0},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 1.0}},
    "style": "Aman tells the answer like an urgent, confident quiz host, relieved at the end. Riya is a calm, firm, quick young woman giving safety steps.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PRIYA": ["hi+f4", 185, 60]}
WINNERS = []  # @handles that answered 2 under Part 1 (from the creator's screenshot); empty = a general "shabaash" card
CAPTION = ("APK se phone hack ho jaaye toh kya karein? Sahi jawaab: 2 ✅\n\n"
           "✅ 2. Turant Airplane Mode ON (internet, Wi-Fi, data band): hacker ka connection kat jaata hai. Phir doosre phone se bank ko call karke "
           "account/card block karao aur 1930 par call karo (ya cybercrime.gov.in par report). Baad mein phone factory reset karo.\n"
           "❌ 1. Restart se virus nahi jaata, aur phone online rehta hai: hacker ko aur time mil jaata hai.\n"
           "❌ 3. Hack hue phone par bank app khologe toh hacker screen dekh raha hai, naya PIN bhi use mil jaayega.\n\n"
           "⚠️ Anjaan APK file kabhi mat kholo, chahe wish ke naam par aaye. Ye video apne Papa-Mummy ko zaroor bhejo!")


def main():
    p = {
        "id": "p_gyan12p2", "name": "Gyan #12 Part 2 · APK Hack: Sahi Jawaab", "created": "2026-12-29T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-12-part2/scene.js", captionColors=dict(COLORS, PRIYA="#7fe6dc")),
        "ideas": [{"title": "APK hack: the answer", "feeling": "tension then relief", "structure": "wrong 1, wrong 3, right 2, tip, shoutout",
                   "pain": "every family has a parent who taps WhatsApp links", "sendTo": "parents", "hero": "Priya", "twist": "cut the internet first, call from another phone", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #12 Part 2 · APK Hack: Sahi Jawaab", "limit": 45, "wps": 3.2,
                   "frame0": "3D New Year room: Tum holds the phone with ₹50,000 DEBIT loading at HACK 95%, Papa hands on head, advisers around",
                   "feeling": "tension then relief", "hookText": "", "ending": "Relieved family, SHOUTOUT, follow tapped, end card, loop to frame 0.",
                   "drift": "Creator's answer key; added: block the account, factory reset later, never open unknown APKs; share ask 'Papa ko bhejo'.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": REAL,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [], "winners": WINNERS,
        "post": {"title": "APK se phone hack ho jaaye toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 2. #scamalert #cybersecurity #gyan", "hashtags": "#scamalert #cybersecurity #1930 #gyan #hindireels",
                 "ask": "Ye video Papa ko bhejo!", "pinned": "Kal nayi paheli aayegi! Follow karo 👇 Kya tumhare ghar mein kisi ko aisa APK aaya hai?", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    if "--no-voice" in sys.argv:  # keep the voice and word clock already made
        old = json.load(open(tmp))["voice"]
        p["voice"].update({k: old[k] for k in ("source", "clock", "heard", "audioName", "offset", "engine") if k in old})
        clock_fix(p)
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
    else:
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
        voice(p, tmp)
    if "--voice-only" in sys.argv:
        return
    build(json.load(open(tmp)), tmp)


def voice(p, tmp):
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
    q = json.load(open(tmp))
    clock_fix(q)
    json.dump(q, open(tmp, "w"), ensure_ascii=False)


def clock_fix(p):
    """Real word times from Whisper (words.json from the Word clock action) replace the estimated ones, when present."""
    path = os.path.join(HERE, "words.json")
    if os.path.exists(path):
        sys.path.insert(0, os.path.join(ROOT, "render"))
        import align_words  # noqa: E402
        p["voice"]["clock"], p["voice"]["heard"] = align_words.align(p, json.load(open(path)))
        p["voice"]["source"] = "whisper"


def build(p, tmp):
    pass  # after the word clock


if __name__ == "__main__":
    main()
