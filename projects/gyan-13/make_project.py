#!/usr/bin/env python3
"""Gyan #13 · Raat Ko Kutton Ne Gher Liya! (Hard Survival Paheli, real look, 3D night gali, scooty).

Answer (for Part 2): 1, Priya. Slow down, stop, no staring, stay calm: running or speeding sets off the chase instinct, and a
stopped scooty is no longer something to chase. Wrong 2: speeding keeps the chase going and there is a sharp bend ahead (crash).
Wrong 3: kicking puts the foot next to the teeth, unbalances the scooty, and horn + kicks provoke the dogs.
Sources: Kannan Animal Welfare "Why street dogs bark, chase" (slow the vehicle, wait for the dog to move on, do not run suddenly).
If bitten: wash with soap and running water for 15 minutes and see a doctor at once for the rabies vaccine (WHO).
"90% log" is the creator's line; there is no source for the number. Script approved 2026-12-28.

Run:  python3 projects/gyan-13/make_project.py   (Gemini voice: ONE request, cached; words.json from the Word clock action)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-13"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = {c["id"]: c for c in json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]}
REAL = [CAST[k] for k in ("c_tum", "c_priya", "c_rohan", "c_bunty")]  # locked real look, copied unchanged
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Raat ke 11:30, sunsaan gali, aur achanak 5 kutte tumhari scooty ke peeche!",
     "रात के साढ़े ग्यारह, सुनसान गली, और अचानक पाँच कुत्ते तुम्हारी स्कूटी के पीछे!"),
    ("NARRATOR", "Woh tumhare pair tak aa chuke hain, aur aage mod hai!", "वो तुम्हारे पैर तक आ चुके हैं, और आगे मोड़ है!"),
    ("NARRATOR", "Ek galat kadam, toh ya giroge, ya kutte kaat lenge!", "एक गलत कदम, तो या गिरोगे, या कुत्ते काट लेंगे!"),
    ("PRIYA", "Bhaago mat! Aaram se speed dheemi karo, gaadi rok do, aankhon mein mat dekho, shaant raho, woh khud hat jayenge!",
     "भागो मत! आराम से स्पीड धीमी करो, गाड़ी रोक दो, आँखों में मत देखो, शांत रहो, वो खुद हट जाएँगे!"),
    ("ROHAN", "Paagal ho kya? Ruke toh kaat lenge! Full race do, 60 par nikal jao, kutte peeche chhoot jayenge!",
     "पागल हो क्या? रुके तो काट लेंगे! फ़ुल रेस दो, साठ पर निकल जाओ, कुत्ते पीछे छूट जाएँगे!"),
    ("BUNTY", "Nahi! Mod par tez chalaoge toh giroge! Lagataar horn bajao aur pair chala kar darao, woh bhaag jayenge!",
     "नहीं! मोड़ पर तेज़ चलाओगे तो गिरोगे! लगातार हॉर्न बजाओ और पैर चला कर डराओ, वो भाग जाएँगे!"),
    ("NARRATOR", "90% log yahan galat option chunte hain! Tum kiski sunoge?", "नब्बे परसेंट लोग यहाँ गलत ऑप्शन चुनते हैं! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!",
     "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "ROHAN": ["Puck", ""], "PRIYA": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.88}, "ROHAN": {"speaker": "A", "pitch": 1.5, "tempo": 0.88},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 0.88}, "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.88}},
    "style": "Aman narrates fast and urgent, like a live emergency at night; his line that starts with Paagal is a hurried young man, "
             "sure of himself; his line that starts with Nahi is a shouting, over-confident boy. Riya is a calm, firm, quick young woman giving orders.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "ROHAN": ["hi+m1", 170, 40], "PRIYA": ["hi+f4", 185, 60], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 Raat ko kutton ne gaadi gher li, tum kya karoge?\n\n"
           "1️⃣ Speed dheemi karke ruk jao\n2️⃣ Full race dekar bhaago\n3️⃣ Tez horn + pair se darao\n\n"
           "Sahi jawaab Part 2 mein. Follow kar lo taaki miss na ho.\n"
           "⚠️ Kutta kaat le toh zakhm ko 15 minute sabun aur paani se dhoyein, aur turant doctor se rabies ka teeka lagwayein.")


def main():
    p = {
        "id": "p_gyan13", "name": "Gyan #13 · Raat Ko Kutton Ne Gher Liya!", "created": "2026-12-28T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-13/scene.js",
                       captionColors=dict(COLORS, ROHAN="#ffb37a", PRIYA="#7fe6dc", BUNTY="#d9e86a")),
        "ideas": [{"title": "Street dogs chase your scooty: stop, race, or horn and kick?", "feeling": "panic",
                   "structure": "situation → 3 advisers → viewer picks", "pain": "everyone has been chased by street dogs at night",
                   "sendTo": "the friend who rides home late", "hero": "Tum", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #13 · Raat Ko Kutton Ne Gher Liya!", "limit": 45, "wps": 3.2,
                   "frame0": "Tum on a scooty in a dark gali, looking back in terror, five barking dogs at the feet",
                   "feeling": "panic", "hookText": "",
                   "ending": "The lead dog lunges, freeze on Tum, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "Creator's script, 144 to 113 words. Dropped: Yeh haadsa har kisi ke saath hota hai.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": REAL,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Raat ko kutton ne gher liya! Tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #streetdogs #paheli #hindireels", "hashtags": "#streetdogs #scooty #survival #paheli #hindireels",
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


#BUILD#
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
