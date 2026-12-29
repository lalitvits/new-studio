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
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    last = len(words[6]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    q = dict(l1=0, ghus=at(0, W(0, "ghus")), dekho=at(0, W(0, "Dekho")),
             l2=at(1, 0), restart=at(1, W(1, "Restart")), galat1=at(1, W(1, "Galat")), virus=at(1, W(1, "virus")), online=at(1, W(1, "online")),
             l3=at(2, 0), bank=at(2, W(2, "bank")), galat3=at(2, W(2, "Galat")), hacker=at(2, W(2, "Hacker")), pin=at(2, W(2, "PIN")),
             l4=at(3, 0), two=at(3, W(3, "2")), airplane=at(3, W(3, "Airplane")), on=at(3, W(3, "ON")), kat=at(3, W(3, "kat")),
             l5=at(4, 0), doosre=at(4, W(4, "doosre")), block=at(4, W(4, "block")), n1930=at(4, W(4, "1930")), report=at(4, W(4, "report")),
             l6=at(5, 0), reset=at(5, W(5, "reset")), apk=at(5, W(5, "APK")), mat=at(5, W(5, "mat")),
             l7=at(6, 0), shabaash=at(6, W(6, "shabaash")), follow=at(6, W(6, "follow")), papa7=at(6, W(6, "Papa")),
             card=card_at, loop=loop_at)
    p["series"]["cues"] = {k: R2(v) for k, v in q.items()}

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=6 if offset else 0, word=last if offset else 0), offset=R2(offset - at(6, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="day"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    a = q
    shout = ["SHOUTOUT!"] + WINNERS if WINNERS else ["SHABAASH!", "SAHI JAWAAB WALON KO"]
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #12 \u00b7 Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="SAHI JAWAAB KYA HAI?", **{"from": -1}),
        meter=dict(label="HACK", keys=[[0, 95], [R2(a["on"]), 95], [R2(a["on"] + 0.5), 40], [R2(a["kat"]), 30], [R2(a["block"]), 18], [R2(a["n1930"]), 10], [R2(a["reset"]), 5],
                                       [loop_at - 0.01, 5], [loop_at, 95], [loop_at + 5, 95]]),
        follow=dict(handle="@gyan.chordas", icon="bulb", **{"from": R2(a["shabaash"] + 0.3)}, to=card_at, tapAt=R2(a["follow"] + 0.1), y=1420),
        chip=dict(text="PAPA KO BHEJO!", **{"from": R2(a["papa7"] - 0.2)}, to=card_at),
        options=[dict(n=1, text="RESTART + UNINSTALL", at=R2(a["l2"]), mark=dict(at=R2(a["galat1"]), ok=False), to=R2(a["shabaash"] + 0.3)),
                 dict(n=2, text="AIRPLANE MODE + 1930 CALL", at=R2(a["l4"]), hi=[[R2(a["two"]), R2(a["two"] + 1.2)]], mark=dict(at=R2(a["two"]), ok=True), to=R2(a["shabaash"] + 0.3)),
                 dict(n=3, text="BANK APP MEIN PIN BADLO", at=R2(a["l3"]), mark=dict(at=R2(a["galat3"]), ok=False), to=R2(a["shabaash"] + 0.3))],
        cards=[dict(lines=["KISKI SALAH", "SAHI THI?"], accent="#ffd23f", **{"from": -1}, to=R2(a["l2"]), y=270, size=84),
               dict(lines=["RESTART? GALAT!"], accent="#ff4d4d", **{"from": R2(a["galat1"])}, to=R2(a["l3"]), y=340, size=92),
               dict(lines=["BANK APP? GALAT!"], accent="#ff4d4d", **{"from": R2(a["galat3"])}, to=R2(a["hacker"] - 0.1), y=340, size=88),
               dict(lines=["SAHI JAWAAB: 2"], accent="#7ee08a", **{"from": R2(a["two"])}, to=R2(a["airplane"]), y=340, size=100),
               dict(lines=["AIRPLANE MODE ON"], accent="#7ee08a", **{"from": R2(a["airplane"])}, to=R2(a["kat"]), y=300, size=84),
               dict(lines=["HACKER KA", "CONNECTION KAT!"], accent="#7ee08a", **{"from": R2(a["kat"])}, to=R2(a["l5"]), y=320, size=84),
               dict(lines=["DOOSRE PHONE SE", "BANK: ACCOUNT BLOCK"], accent="#7ee08a", **{"from": R2(a["doosre"])}, to=R2(a["n1930"]), y=320, size=76),
               dict(lines=["1930 PAR", "REPORT KARO"], accent="#ffd23f", **{"from": R2(a["n1930"])}, to=R2(a["l6"]), y=330, size=96),
               dict(lines=["BAAD MEIN:", "FACTORY RESET"], accent="#7ee08a", **{"from": R2(a["reset"] - 0.3)}, to=R2(a["apk"]), y=320, size=88),
               dict(lines=["ANJAAN APK?", "MAT KHOLO!"], accent="#ff4d4d", **{"from": R2(a["apk"])}, to=R2(a["l7"]), y=330, size=96),
               dict(lines=shout, accent="#ffd23f", **{"from": R2(a["l7"])}, to=card_at, y=480, size=80)],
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
        snd("a_buzz", "Hacked phone keeps vibrating", "ambience", 0.0, "buzz", until=a["on"], under=22),
        snd("a_drone", "Low tension drone", "ambience", 0.0, "drone", until=a["kat"], under=19),
        snd("a_out", "Camera pulls out of the screen", "cue", 0.2, "whoosh", under=16),
        snd("a_ping0", "OTP", "cue", a["dekho"], "ping", under=13),
        snd("a_sw1", "Camera swings to Rohan", "cue", a["l2"] - 0.25, "whoosh", under=17),
        snd("a_g1", "Wrong", "cue", a["galat1"], "thud", under=9),
        snd("a_n1", "OTP keeps coming", "cue", a["online"], "notif", under=14),
        snd("a_sw2", "Camera swings to Bunty", "cue", a["l3"] - 0.25, "whoosh", under=17),
        snd("a_g3", "Wrong", "cue", a["galat3"], "thud", under=9),
        snd("a_pov", "Phone camera view", "cue", a["hacker"] - 0.2, "glitch2", under=14),
        snd("a_type", "PIN typed", "cue", a["pin"] - 0.4, "dial", until=a["pin"] + 0.5, under=16),
        snd("a_ok", "Right answer ding", "cue", a["two"], "sting", under=8),
        snd("a_sw", "Airplane switch", "cue", a["on"], "click", under=8),
        snd("a_cut", "Connection cut", "cue", a["on"] + 0.05, "glitch", until=a["on"] + 0.6, under=14),
        snd("a_dial", "Dialling the bank", "cue", a["doosre"], "dial", until=a["block"], under=16),
        snd("a_dial2", "Dialling 1930", "cue", a["n1930"] - 0.1, "dial", until=a["report"], under=16),
        snd("a_reset", "Factory reset", "cue", a["reset"], "click", under=10),
        snd("a_apk", "APK crossed out", "cue", a["apk"], "thud", under=12),
        snd("a_crane", "Camera rises", "cue", a["l7"] - 0.2, "whoosh", under=18),
        snd("a_shout", "Shoutout ding", "cue", a["l7"] + 0.05, "sting", under=10),
        snd("a_ftap", "Follow button tapped", "cue", a["follow"] + 0.25, "click", under=9),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS \u00b7 Gyan #12 Part 2 \u00b7 APK Hack: Sahi Jawaab", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
