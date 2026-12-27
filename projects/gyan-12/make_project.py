#!/usr/bin/env python3
"""Gyan #12 · WhatsApp Par "Happy New Year.apk"! (Hard Survival Paheli, real look, 3D New Year drawing room).

Answer (for Part 2): 2, Priya. Airplane Mode (internet + Wi-Fi off) cuts the attacker's remote control and stops
OTP SMS being forwarded; then call the bank and the cyber-crime helpline 1930 from ANOTHER phone to freeze the
account; factory-reset the infected phone later. Wrong 1: a restart does not remove the malware and the phone stays
online while you hunt for a hidden app. Wrong 3: opening the bank / UPI app on a phone with screen-sharing or
keylogger malware shows the new PIN straight to the attacker.
Sources: National Cyber Crime Reporting Portal / helpline 1930 (cybercrime.gov.in, MHA I4C); RBI and banks' advisories
on APK / remote-access fraud. "90% log" is the creator's line; there is no source for the number.

Run:  python3 projects/gyan-12/make_project.py   (Gemini voice: ONE request, cached; words.json from the Word clock action)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-12"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = {c["id"]: c for c in json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]}
REAL = [CAST[k] for k in ("c_tum", "c_papa", "c_rohan", "c_priya", "c_bunty")]  # locked real look, copied unchanged
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "New Year ki wish samajh kar Papa ne WhatsApp par aayi ek APK file par click kar diya!",
     "न्यू ईयर की विश समझ कर पापा ने व्हाट्सऐप पर आई एक ए-पी-के फ़ाइल पर क्लिक कर दिया!"),
    ("NARRATOR", "Achanak phone ki screen apne aap chalne lagi, aur lagataar bank ke OTP aa rahe hain!",
     "अचानक फ़ोन की स्क्रीन अपने आप चलने लगी, और लगातार बैंक के ओ-टी-पी आ रहे हैं!"),
    ("NARRATOR", "Agle 10 second mein poora account khali ho sakta hai!",
     "अगले दस सेकंड में पूरा अकाउंट ख़ाली हो सकता है!"),
    ("NARRATOR", "Teen salah, sirf ek sahi. Jaanne ke liye abhi follow karo!",
     "तीन सलाह, सिर्फ़ एक सही। जानने के लिए अभी फ़ॉलो करो!"),
    ("ROHAN", "Arre jaldi phone ko Restart karo! Jaise hi on hoga, settings mein jaakar us fake app ko turant Uninstall kar dena!",
     "अरे जल्दी फ़ोन को रीस्टार्ट करो! जैसे ही ऑन होगा, सेटिंग्स में जाकर उस फ़ेक ऐप को तुरंत अनइंस्टॉल कर देना!"),
    ("PRIYA", "Kuch mat kholo! Turant Airplane Mode ON karke internet aur Wi-Fi kaato, aur kisi doosre phone se bank aur 1930 par call karo!",
     "कुछ मत खोलो! तुरंत एयरप्लेन मोड ऑन करके इंटरनेट और वाई-फ़ाई काटो, और किसी दूसरे फ़ोन से बैंक और उन्नीस सौ तीस पर कॉल करो!"),
    ("BUNTY", "Nahi! Pehle jaldi se apna UPI aur Banking app kholo, aur apna PIN aur password change kar do taaki paise na kat sakein!",
     "नहीं! पहले जल्दी से अपना यू-पी-आई और बैंकिंग ऐप खोलो, और अपना पिन और पासवर्ड चेंज कर दो ताकि पैसे ना कट सकें!"),
    ("NARRATOR", "90% log ghabrahat mein yahan wahi galti karte hain jisse hacker ko aur fayda hota hai! Tum kiski sunoge?",
     "नब्बे परसेंट लोग घबराहट में यहाँ वही गलती करते हैं जिससे हैकर को और फ़ायदा होता है! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Jaldi comment karo, 1, 2 ya 3!", "जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "ROHAN": ["Puck", ""], "PRIYA": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.86},
             "ROHAN": {"speaker": "A", "pitch": 1.5, "tempo": 0.86},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 0.86},
             "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.86}},
    "style": "Aman narrates fast and panicked, like a live emergency; his line that starts with Arre is a hurried young man, "
             "sure of himself; his line that starts with Nahi is a shouting, over-confident boy. Riya is a calm, firm, quick young woman giving orders.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "ROHAN": ["hi+m1", 170, 40], "PRIYA": ["hi+f4", 185, 60], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 WhatsApp par \"Happy New Year.apk\" aaya, phone hack ho gaya! Tum kya karoge?\n\n"
           "1️⃣ Restart karke app uninstall karo\n2️⃣ Airplane Mode ON + doosre phone se bank aur 1930 par call\n3️⃣ Bank app kholkar PIN badlo\n\n"
           "New Year par yeh WhatsApp scam bahut tezi se phail raha hai, apne parents aur doston ko zaroor bhejo! "
           "Part 2 kal aayega, follow kar lo taaki miss na ho.")


def main():
    p = {
        "id": "p_gyan12", "name": "Gyan #12 · WhatsApp Par \"Happy New Year.apk\"!", "created": "2026-12-27T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-12/scene.js",
                       captionColors=dict(COLORS, ROHAN="#ffb37a", PRIYA="#7fe6dc", BUNTY="#d9e86a")),
        "ideas": [{"title": "New Year APK on WhatsApp: restart, airplane mode + call 1930, or change the PIN?", "feeling": "panic / suspense",
                   "structure": "situation → follow ask → 3 advisers → viewer picks", "pain": "every family has a parent who taps WhatsApp links",
                   "sendTo": "parents, family group", "hero": "Tum", "twist": "answer in Part 2", "experiment": True}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #12 · WhatsApp Par \"Happy New Year.apk\"!", "limit": 45, "wps": 3.2,
                   "frame0": "New Year night, 3D drawing room: Papa's thumb taps the APK, his face lit by the phone, phone big in the front",
                   "feeling": "panic / suspense", "hookText": "PHONE HACK HO GAYA!",
                   "ending": "₹50,000 DEBIT loading, freeze on Tum, COMMENT KARO 1, 2 YA 3, end card, loop to the phone in front.",
                   "drift": "Creator's script. Papa hands the phone to Tum; the follow ask moved before the options (line 4); line 9 only the comment ask.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": REAL,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "WhatsApp par Happy New Year.apk! Phone hack, tum kya karoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #scamalert #paheli #hindireels",
                 "hashtags": "#newyear2027 #cybersecurity #scamalert #paheli #hindireels",
                 "ask": "", "pinned": "Kal ka jawaab chahiye? Follow karo! 👇 Apna answer (1, 2 ya 3) yahan likho!", "coverTime": 0},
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
    pass  # filled in after the voice


if __name__ == "__main__":
    main()
