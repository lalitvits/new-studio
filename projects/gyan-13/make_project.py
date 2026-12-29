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


def build(p, tmp):
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return at(line, [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth])

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    last = len(words[7]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    a = dict(l1=0, sunsaan=W(0, "sunsaan"), achanak=W(0, "achanak"), kutte=W(0, "kutte"),
             l2=at(1, 0), pair=W(1, "pair"), aage=W(1, "aage"), mod=W(1, "mod"),
             l3=at(2, 0), giroge=W(2, "giroge"), kaat=W(2, "kaat"),
             l4=at(3, 0), speed=W(3, "speed"), gaadi=W(3, "gaadi"), aankhon=W(3, "aankhon"), shaant=W(3, "shaant"),
             l5=at(4, 0), ruke=W(4, "Ruke"), full=W(4, "Full"), n60=W(4, "60"),
             l6=at(5, 0), mod6=W(5, "Mod"), horn=W(5, "horn"), pair6=W(5, "pair"), bhaag=W(5, "bhaag"),
             l7=at(6, 0), galat=W(6, "galat"), tum=W(6, "Tum"), l8=at(7, 0), follow=W(7, "Follow"), aur=W(7, "Aur"), comment=W(7, "comment"),
             card=card_at, loop=loop_at)
    a = {k: R2(v) for k, v in a.items()}
    p["series"]["cues"] = a

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=7 if offset else 0, word=last if offset else 0), offset=R2(offset - at(7, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="day"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    hi = lambda i: [[R2(a["tum"] + i * 0.28), R2(a["tum"] + (i + 1) * 0.28)], [R2(a["comment"] + 0.5 + i * 0.33), R2(a["comment"] + 0.83 + i * 0.33)]]  # noqa: E731
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #13", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="BINA GIRE, BINA KATE BACHO", **{"from": -1}),
        meter=dict(label="KHATRA", keys=[[0, 25], [a["l2"], 40], [a["l4"], 50], [a["l5"], 60], [a["l6"], 70], [a["l7"], 80], [a["tum"], 85], [a["l8"], 88], [a["l8"] + 0.75, 95],
                                         [loop_at - 0.01, 95], [loop_at, 25], [loop_at + 5, 25]]),
        options=[dict(n=1, text="SPEED DHEEMI KARKE RUK JAO", at=a["speed"], hi=hi(0)), dict(n=2, text="FULL RACE DEKAR BHAAGO", at=a["full"], hi=hi(1)),
                 dict(n=3, text="TEZ HORN + PAIR SE DARAO", at=a["horn"], hi=hi(2))],
        cards=[dict(lines=["RAAT KO KUTTON", "NE GHERA!"], accent="#ff4d4d", **{"from": -1}, to=a["l2"], y=330, size=88),
               dict(lines=["90% LOG YAHAN", "GALTI KARTE HAIN!"], accent="#ff4d4d", **{"from": a["l7"] + 0.1}, to=a["tum"], y=360, size=84),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": a["tum"]}, to=a["l8"], y=330, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": R2(a["l8"] + 0.75)}, to=a["aur"], y=360, size=130),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, **{"from": a["aur"]}, to=card_at, y=360, size=118)],
    )
    p["sounds"] = sounds(a)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, voice {end_t:.1f}s, total {loop_at + 0.3:.1f}s, {len(p['sounds'])} sounds")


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

    fz = a["l8"] + 0.75  # the freeze
    out = [
        snd("a_pack", "Pack of dogs barking, chasing", "cue", 0.0, "pack", until=a["l3"], under=13),
        snd("a_scooty", "Scooty engine", "ambience", 0.0, "scooty", until=6.8, under=20),
        snd("a_crickets", "Night crickets", "ambience", 0.0, "crickets", until=a["card"], under=26),
        snd("a_bark0", "Lead dog barks", "cue", a["pair"] - 0.1, "bark", under=11),
        snd("a_skid1", "Tyre slips, scooty wobbles", "cue", a["giroge"] - 0.1, "skid", under=15),
        snd("a_snarl", "Snarl at the camera", "cue", a["kaat"] - 0.2, "angry", until=a["l4"] + 0.1, under=10),
        snd("a_drone", "Low tension drone", "ambience", a["l4"], "drone", until=a["card"] + 0.35, under=19),
        # the camera's own moves (scene.js, K): a soft whoosh on every fast flight
        snd("a_f1", "Camera dives to the foot", "cue", a["l2"], "whoosh", under=20),
        snd("a_f2", "Camera flies up over the shoulder", "cue", a["aage"] - 0.18, "whoosh", under=20),
        snd("a_f3", "Into his eyes: the brake", "cue", a["speed"] - 0.35, "whoosh", under=20),
        snd("a_f4", "Out to the dog's eyes", "cue", a["aankhon"] - 0.22, "whoosh", under=20),
        snd("a_f5", "Back to Priya", "cue", a["shaant"] - 0.12, "whoosh", under=20),
        snd("a_f6", "Into his eyes: the throttle", "cue", a["full"] - 0.2, "whoosh", under=20),
        snd("a_f7", "Out in front of the racing wheel", "cue", a["n60"] + 0.4, "whoosh", under=19),
        snd("a_f8", "Down to the horn", "cue", a["horn"] - 0.42, "whoosh", under=20),
        snd("a_f9", "Out to the kick", "cue", a["pair6"] - 0.1, "whoosh", under=20),
        snd("a_w1", "Whip to Priya", "cue", a["l4"] - 0.15, "whoosh", under=17),
        snd("a_brake", "Brakes, the scooty stops", "cue", a["speed"] + 0.3, "skid", under=17),
        snd("a_growl", "Growl, eye to eye", "cue", a["aankhon"], "angry", until=a["shaant"], under=16),
        snd("a_w2", "Whip to Rohan", "cue", a["l5"] - 0.15, "whoosh", under=17),
        snd("a_race", "Full throttle", "cue", a["full"], "scooty", until=a["l6"], under=12),
        snd("a_pack2", "Dogs left behind", "cue", a["n60"] + 0.6, "pack", until=a["l6"], under=18),
        snd("a_w3", "Whip up to Bunty", "cue", a["l6"] - 0.1, "whoosh", under=18),
        snd("a_horn", "Scooty horn", "cue", a["horn"] - 0.02, "horn", under=9),
        snd("a_bark1", "Dog snaps at the foot", "cue", a["pair6"] + 0.1, "bark", under=12),
        snd("a_crane", "Camera rises", "cue", a["l7"], "whoosh", under=19),
        snd("a_pack3", "Dogs all around", "ambience", a["l7"] + 0.2, "pack", until=a["l8"], under=19),
        snd("a_drop", "Camera drops onto Tum", "cue", a["tum"] - 0.25, "whoosh", under=16),
        snd("a_lunge", "The lead dog leaps", "cue", a["l8"], "bark", until=fz + 0.05, under=9),
        snd("a_freeze", "Freeze hit", "cue", fz, "thud", under=7),
        snd("a_tick", "Countdown while you choose", "cue", fz + 0.3, "tick", until=a["card"], under=14),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS \u00b7 Gyan #13 \u00b7 Raat Ko Kutton Ne Gher Liya!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
