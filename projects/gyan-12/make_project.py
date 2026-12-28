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
                   "feeling": "panic / suspense", "hookText": "",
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
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    last = len(words[8]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    # every moment the 3D scene reacts to: seconds of the real spoken word
    q = dict(l1=0, wish=at(0, W(0, "wish")), papa=at(0, W(0, "Papa")), apk=at(0, W(0, "APK")), click=at(0, W(0, "click")),
             l2=at(1, 0), screen=at(1, W(1, "screen")), apne=at(1, W(1, "apne")), lagataar=at(1, W(1, "lagataar")), otp=at(1, W(1, "OTP")), rahe=at(1, W(1, "rahe")),
             l3=at(2, 0), sec=at(2, W(2, "10")), khali=at(2, W(2, "khali")),
             l4=at(3, 0), sahi=at(3, W(3, "sahi")), jaanne=at(3, W(3, "Jaanne")), follow=at(3, W(3, "follow")),
             l5=at(4, 0), restart=at(4, W(4, "Restart")), jaise=at(4, W(4, "Jaise")), settings=at(4, W(4, "settings")), uninstall=at(4, W(4, "Uninstall")),
             l6=at(5, 0), airplane=at(5, W(5, "Airplane")), kaato=at(5, W(5, "kaato")), doosre=at(5, W(5, "doosre")), n1930=at(5, W(5, "1930")), call=at(5, W(5, "call")),
             l7=at(6, 0), upi=at(6, W(6, "UPI")), pin=at(6, W(6, "PIN")), paise=at(6, W(6, "paise")),
             l8=at(7, 0), galti=at(7, W(7, "galti")), hacker=at(7, W(7, "hacker")), tum=at(7, W(7, "Tum")),
             l9=at(8, 0), comment=at(8, W(8, "comment")), card=card_at, loop=loop_at)
    p["series"]["cues"] = {k: R2(v) for k, v in q.items()}

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=8 if offset else 0, word=last if offset else 0), offset=R2(offset - at(8, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="day"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    a = q
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #12", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="BANK ACCOUNT KHALI HONE SE BACHAO", **{"from": -1}),
        meter=dict(label="HACK", keys=[[0, 25], [R2(a["click"]), 30], [R2(a["otp"]), 45], [R2(a["l3"]), 50], [R2(a["l5"]), 55], [R2(a["l6"]), 65], [R2(a["l7"]), 72],
                                       [R2(a["l8"]), 80], [R2(a["hacker"]), 95], [loop_at - 0.01, 95], [loop_at, 25], [loop_at + 5, 25]]),
        follow=dict(handle="@gyan.chordas", icon="bulb", **{"from": R2(a["l4"] + 0.2)}, to=R2(a["l5"] + 0.3), tapAt=R2(a["follow"]), y=1420),
        chip=dict(text="SAHI JAWAAB? FOLLOW KARO", **{"from": R2(a["l5"] + 0.3)}, to=card_at),
        options=[dict(n=1, text="RESTART + UNINSTALL", at=R2(a["restart"]), hi=[[R2(a["tum"]), R2(a["tum"] + 0.5)], [R2(a["comment"] + 0.5), R2(a["comment"] + 0.9)]]),
                 dict(n=2, text="AIRPLANE MODE + 1930 CALL", at=R2(a["airplane"]), hi=[[R2(a["tum"] + 0.5), R2(a["tum"] + 1)], [R2(a["comment"] + 0.9), R2(a["comment"] + 1.3)]]),
                 dict(n=3, text="BANK APP MEIN PIN BADLO", at=R2(a["upi"]), hi=[[R2(a["tum"] + 1), R2(a["tum"] + 1.6)], [R2(a["comment"] + 1.3), R2(a["comment"] + 1.8)]])],
        cards=[dict(lines=["90% LOG YAHAN", "GALTI KARTE HAIN!"], accent="#ff4d4d", **{"from": -1}, to=R2(a["click"]), y=300, size=84),
               dict(lines=["PHONE HACK", "HO GAYA!"], accent="#ff4d4d", **{"from": R2(a["click"] + 0.25)}, to=R2(a["l3"]), y=360, size=104),
               dict(lines=["10 SECOND", "BAAKI!"], accent="#ffd23f", **{"from": R2(a["sec"])}, to=R2(a["l4"]), y=360, size=100),
               dict(lines=["\u20b950,000 DEBIT..."], accent="#ff4d4d", bar=[R2(a["hacker"]), R2(a["card"])], **{"from": R2(a["hacker"])}, to=R2(a["tum"]), y=360, size=92),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": R2(a["tum"])}, to=R2(a["l9"]), y=330, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": R2(a["l9"])}, to=R2(a["comment"]), y=360, size=130),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, **{"from": R2(a["comment"])}, to=card_at, y=360, size=118)],
    )
    p["sounds"] = sounds(a)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, voice {end_t:.1f}s, total {loop_at + 0.3:.1f}s, {len(p['sounds'])} sounds")
    print(json.dumps(p["series"]["cues"]))


def sounds(a):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-stream_loop", "5", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr  # looped: short cues are too short to measure once
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        kw.setdefault("gain", round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    out = [
        snd("a_fw", "Fireworks outside", "ambience", 0.0, "fireworks", until=a["click"], under=20),
        snd("a_msg", "WhatsApp message arrives", "cue", 0.15, "notif", under=10),
        snd("a_tap", "Papa taps the file", "cue", a["click"] - 0.02, "tap", until=a["click"] + 0.25, under=10),
        snd("a_glitch", "Screen glitches", "cue", a["click"] + 0.3, "glitch", until=a["otp"] + 0.4, under=15),
        snd("a_dive", "Camera dives into the screen", "cue", a["screen"] - 0.3, "whoosh", under=14),
        snd("a_ping", "OTP messages", "cue", a["lagataar"], "ping", under=11),
        snd("a_ping2", "More OTP messages", "cue", a["otp"], "ping", under=11),
        snd("a_out", "Camera pulls out of the screen", "cue", a["rahe"] - 0.15, "whoosh", under=15),
        snd("a_buzz", "Phone keeps vibrating", "ambience", a["rahe"], "buzz", until=a["l8"], under=22),
        snd("a_drone", "Low tension drone", "ambience", a["l3"], "drone", until=a["card"] + 0.35, under=19),
        snd("a_run", "Everyone rushes in", "cue", a["l4"], "run", until=a["l5"] + 0.4, under=17),
        snd("a_ftap", "Follow button tapped", "cue", a["follow"] + 0.15, "click", under=9),
        snd("a_pov1", "Phone camera view", "cue", a["restart"] - 0.2, "glitch2", under=14),
        snd("a_n1", "OTP", "cue", a["settings"], "notif", under=14),
        snd("a_pov2", "Phone camera view", "cue", a["airplane"] - 0.2, "glitch2", under=14),
        snd("a_n2", "OTP", "cue", a["doosre"], "notif", under=14),
        snd("a_pov3", "Phone camera view", "cue", a["pin"] - 0.2, "glitch2", under=14),
        snd("a_n3", "OTP", "cue", a["paise"], "ping", under=13),
        snd("a_crane", "Camera rises", "cue", a["l8"] - 0.1, "whoosh", under=18),
        snd("a_alarm", "Alarm: 95%", "ambience", a["hacker"], "alarm", until=a["l9"], under=21),
        snd("a_drop", "Camera drops onto Tum", "cue", a["tum"] - 0.25, "whoosh", under=14),
        snd("a_tick", "Countdown while you choose", "cue", a["l9"] - 0.3, "tick", until=a["card"], under=14),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS \u00b7 Gyan #12 \u00b7 WhatsApp Par \"Happy New Year.apk\"!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
