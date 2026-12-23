#!/usr/bin/env python3
"""Gyan #8 Part 2 · Garam Tel Se Haath Jala: Sahi Jawaab (real look).

Answer: 1, Didi. Cool running tap water for 20 minutes; take off watch / rings, never pull stuck cloth; cover loosely with
cling film; doctor for burns on hand / face, big or deep burns, and for children. No ice, no toothpaste, no ghee.
Sources: NHS "Burns and scalds", British Red Cross. Script approved by the creator.

Run:  python3 projects/gyan-08-part2/make_project.py               (Gemini voice: ONE request, cached)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-08-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Chhotu ka haath garam tel se jal gaya! Dekho, kiski salah use bachayegi!", "छोटू का हाथ गरम तेल से जल गया! देखो, किसकी सलाह उसे बचाएगी!"),
    ("NARRATOR", "Number 2, barf? Galat! Barf jali hui skin ko aur nuksaan pahuncha sakti hai!", "नंबर दो, बर्फ़? गलत! बर्फ़ जली हुई स्किन को और नुकसान पहुँचा सकती है!"),
    ("NARRATOR", "Number 3, toothpaste ya ghee? Galat! Garmi andar band ho jaati hai, aur infection ka khatra badhta hai!",
     "नंबर तीन, टूथपेस्ट या घी? गलत! गर्मी अंदर बंद हो जाती है, और इन्फेक्शन का ख़तरा बढ़ता है!"),
    ("DIDI", "Sahi jawaab, number 1! Haath nal ke bahte paani ke neeche rakho, poore 20 minute!", "सही जवाब, नंबर एक! हाथ नल के बहते पानी के नीचे रखो, पूरे बीस मिनट!"),
    ("DIDI", "Ghadi aur angoothi turant utaaro, par chipka hua kapda mat kheencho! Phir cling film se halka dhako!",
     "घड़ी और अंगूठी तुरंत उतारो, पर चिपका हुआ कपड़ा मत खींचो! फिर क्लिंग फ़िल्म से हल्का ढको!"),
    ("CHHOTU", "Aah! Ab jalan kam hai!", "आह! अब जलन कम है!"),
    ("NARRATOR", "Haath ya chehra jala ho, ya bachcha jala ho, toh doctor ko zaroor dikhao!", "हाथ या चेहरा जला हो, या बच्चा जला हो, तो डॉक्टर को ज़रूर दिखाओ!"),
    ("NARRATOR", "Agli paheli ke liye follow karo! Aur ye video abhi family ko bhejo!", "अगली पहेली के लिए फ़ॉलो करो! और ये वीडियो अभी फ़ैमिली को भेजो!"),
]
WINNERS = ["@riiu__x3", "@veenabhairwani", "@gaurav_core.exe"]  # answered 1 under Part 1 (creator's screenshot)
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "DIDI": ["Kore", ""], "CHHOTU": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.9}, "DIDI": {"speaker": "B", "pitch": 1.5, "tempo": 0.9}, "CHHOTU": {"speaker": "B", "pitch": 4, "tempo": 0.95}},
    "style": "Aman tells the answer like an urgent, confident quiz host. Riya's lines are a firm, calm, commanding teenage girl giving first aid orders; "
             "her line that starts with Aah is a small boy sighing with huge relief.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "DIDI": ["hi+f4", 185, 70], "CHHOTU": ["hi+f4", 185, 90]}
CAPTION = ("Garam tel se haath jale toh kya karein? Sahi jawaab: 1 ✅\n\n"
           "✅ 1. Haath nal ke bahte thande paani ke neeche rakho, poore 20 minute. Ghadi aur angoothi utaaro, phir cling film se halka dhako.\n"
           "❌ 2. Barf: jali hui skin ko aur nuksaan pahuncha sakti hai.\n"
           "❌ 3. Toothpaste ya ghee: garmi andar band, infection ka khatra.\n\n"
           "⚠️ Haath ya chehra jala ho, zakhm bada ya gehra ho, ya bachcha jala ho toh doctor ko zaroor dikhao.")


def main():
    p = {
        "id": "p_gyan08p2", "name": "Gyan #8 Part 2 · Sahi Jawaab", "created": "2026-12-23T00:00:00Z",
        "series": dict(G3["series"], look="real", captionColors=dict(COLORS, CHHOTU="#9be7a8")),
        "ideas": [{"title": "Hot oil burn: the answer", "feeling": "relief", "structure": "wrong 1, wrong 2, right 3, warning", "pain": "every home has a burn remedy", "sendTo": "family", "hero": "Didi", "twist": "plain tap water beats every home remedy", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #8 Part 2 · Garam Tel Se Haath Jala: Sahi Jawaab", "limit": 45, "wps": 3.0,
                   "frame0": "Kitchen: Chhotu screams over his burnt arm, Didi points at it in shock",
                   "feeling": "panic then relief", "hookText": "", "ending": "Family happy, follow + share, end card, loop to frame 0.",
                   "drift": "Script approved by the creator. Watch / ring, stuck cloth, cling film and the doctor warning added to the Part 1 answer.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_chhotu", "c_papa", "c_didi", "c_dadi")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Garam tel se haath jale toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 1. #gyan #firstaid #shorts", "hashtags": "#gyan #firstaid #burns #survivaltips #reels",
                 "ask": "Ye video apni family aur doston ko bhejo!", "pinned": "Tumhare ghar mein jalne par kya lagate hain? Sach batao 👇", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    json.dump(p, open(tmp, "w"), ensure_ascii=False)
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
    p = json.load(open(tmp))
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="kitchen", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 noKadhai=True)
        s.update(kw)
        shots.append(s)

    # real look: adult faces at world y -646 (Didi -625, Dadi -600, Chhotu -491), F() puts that face in the picture
    def F(x, face, z, screen=740, to=None, dur=2.2):
        z2 = to or z * 1.08
        return [dict(x=x, y=round(face + (960 - screen) / z), z=z), dict(at=0.05, x=x, y=round(face + (960 - screen) / z2), z=round(z2, 2), dur=dur)]

    who = lambda cid: lambda e, x, f=1, **kw: sc(cid, **dict(dict(x=x, view="three", facing=f, expr=e), **kw))  # noqa: E731
    CH, PA, DI, DA = (who(c) for c in ("c_chhotu", "c_papa", "c_didi", "c_dadi"))
    burnt = lambda e="scream", x=0.2, f=1, **kw: CH(e, x, f, arm="burn", armNow=True, **kw)  # noqa: E731
    mac = lambda k: dict(chars=[], prop=dict(kind=k, text="", noHand=True))  # noqa: E731

    # 1 frame 0: Didi points at the burnt arm; the camera drops to it
    shot(0, 0, "closeup", "drift", [DI("shocked", -0.45, arm="point", armNow=True), burnt("scream", 0.27)],
         path=[dict(x=0, y=-485, z=1.7), dict(at=0.3, x=120, y=-425, z=2.3, dur=2.4)], action="Chhotu's arm is burnt", visual="chhotu haath garam tel jal")
    # 2 the family, three different answers
    shot(0, W(0, "Dekho"), "wide", "drift", [DI("scared", -0.66), PA("angry", -0.24, arm="point"), burnt("scared", 0.08), DA("angry", 0.68, -1, arm="point")], path=F(14, -640, 1.1, 760, 1.18, 3), action="whose advice saves him", visual="kiski salah")
    # 3-4 ice: wrong
    shot(1, 0, "macro", "push-in", action="ice: wrong", visual="number 2 barf galat", **mac("realice"))
    shot(1, W(1, "Barf", 1), "low", "drift", [PA("shocked", -0.3, arm="head"), burnt("scream", 0.34, -1)], tilt=-4, path=F(-30, -646, 1.75, 780, 1.95), action="Papa sees it gets worse", visual="skin nuksaan")
    # 5-6 toothpaste / ghee: wrong
    shot(2, 0, "macro", "push-in", action="toothpaste / ghee: wrong", visual="number 3 toothpaste ghee galat", **mac("realpaste"))
    shot(2, W(2, "Garmi"), "closeup", "drift", [burnt("sad", -0.3), DA("shocked", 0.28, -1, arm="head")], tilt=4, path=F(70, -600, 1.85, 780, 2.05), action="Dadi is shocked", visual="garmi band")
    shot(2, W(2, "infection"), "macro", "drift", action="the burn gets angrier", visual="infection khatra", **mac("realburn"))
    # 7-8 the answer
    shot(3, 0, "closeup", "drift", [DI("happy", -0.36, arm="point"), burnt("sad", 0.34, -1)], path=F(-30, -625, 1.9, 780, 2.15), action="Didi takes over", visual="didi sahi jawaab 1")
    shot(3, W(3, "Haath"), "macro", "push-in", action="running tap water, 20 min", visual="haath nal bahte paani 20 minute", **mac("realtap"))
    # 9-11 watch, stuck cloth, cling film
    shot(4, 0, "macro", "drift", action="watch and ring off", visual="ghadi angoothi utaaro", **mac("realwatch"))
    shot(4, W(4, "chipka"), "macro", "push-in", action="do not pull stuck cloth", visual="chipka kapda mat kheencho", **mac("realcloth"))
    shot(4, W(4, "Phir"), "macro", "drift", action="cover loosely with cling film", visual="cling film halka dhako", **mac("realwrap"))
    # 12 relief
    shot(5, 0, "medium", "drift", [DI("happy", -0.36), CH("happy", 0.2, 1, arm="burn", armNow=True, cool=True)], offset=-0.1, path=F(20, -560, 1.75, 800, 1.95), action="Chhotu relaxes", visual="jalan kam")
    # 13-14 warning
    shot(6, 0, "closeup", "drift", [PA("scared", -0.05, arm="phone", held="phone")], tilt=-3, path=F(-10, -646, 2.0, 820, 2.25), action="Papa calls the doctor", visual="haath chehra bachcha jala doctor")
    shot(6, W(6, "toh"), "medium", "drift", [PA("scared", -0.3, arm="phone", held="phone", armNow=True), CH("neutral", 0.26, -1, arm="burn", armNow=True, cool=True)], path=F(0, -590, 1.7, 820, 1.85), action="Chhotu goes to the doctor too", visual="doctor zaroor dikhao")
    # 15 the family, relieved
    shot(7, 0, "wide", "drift", [DI("happy", -0.66), PA("happy", -0.24), CH("happy", 0.12, arm="wave"), DA("happy", 0.68, -1)], path=F(14, -640, 1.1, 880, 1.18, 4), action="follow, share", visual="agli paheli follow family bhejo")
    last = len(words[7]) - 1
    card_off = round(end_t - at(7, last) + 0.35, 2)
    shot(7, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=7, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(7, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    R2 = lambda x: round(x, 2)  # noqa: E731
    w2, w3, t1, tap = at(1, W(1, "Galat")), at(2, W(2, "Galat")), at(3, W(3, "number")), at(3, W(3, "Haath"))
    gh, cl, wr, aah = at(4, 0), at(4, W(4, "chipka")), at(4, W(4, "Phir")), at(5, 0)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #8 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="SAHI JAWAAB KYA HAI?", **{"from": -1}),
        meter=dict(label="JALAN", keys=[[0, 90], [tap, 90], [gh, 45], [wr, 30], [aah + 0.6, 10], [loop_at - 0.01, 10], [loop_at, 90], [loop_at + 5, 90]]),
        options=[dict(n=1, text="NAL KA PAANI (20 MIN)", at=R2(at(3, 0)), hi=[[t1, t1 + 1.2]], mark=dict(at=R2(t1), ok=True)),
                 dict(n=2, text="BARF RAGDO", at=R2(at(1, 0)), mark=dict(at=R2(w2), ok=False)),
                 dict(n=3, text="TOOTHPASTE YA GHEE", at=R2(at(2, 0)), mark=dict(at=R2(w3), ok=False))],
        cards=[dict(lines=["GARAM TEL SE", "HAATH JALA!"], accent="#ff4d4d", **{"from": -1}, to=R2(at(1, 0)), y=330, size=84),
               dict(lines=["BARF? GALAT!"], accent="#ff4d4d", **{"from": R2(w2)}, to=R2(at(2, 0)), y=340, size=96),
               dict(lines=["TOOTHPASTE,", "GHEE? GALAT!"], accent="#ff4d4d", **{"from": R2(w3)}, to=R2(at(3, 0)), y=330, size=84),
               dict(lines=["SAHI JAWAAB: 1"], accent="#7ee08a", **{"from": R2(t1)}, to=R2(tap), y=340, size=100),
               dict(lines=["BEHTA PAANI, 20 MINUTE"], accent="#7ee08a", **{"from": R2(tap)}, to=R2(gh), y=290, size=76),
               dict(lines=["GHADI, ANGOOTHI UTAARO"], accent="#7ee08a", **{"from": R2(gh)}, to=R2(cl), y=300, size=74),
               dict(lines=["CHIPKA KAPDA", "MAT KHEENCHO!"], accent="#ff4d4d", **{"from": R2(cl)}, to=R2(wr), y=330, size=80),
               dict(lines=["CLING FILM SE DHAKO"], accent="#7ee08a", **{"from": R2(wr)}, to=R2(aah), y=300, size=80),
               dict(lines=["JALAN KAM!"], accent="#7ee08a", **{"from": R2(aah)}, to=R2(at(6, 0)), y=340, size=100),
               dict(lines=["DOCTOR KO", "ZAROOR DIKHAO!"], accent="#ffd23f", **{"from": R2(at(6, 0))}, to=R2(at(7, 0)), y=340, size=84),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": R2(at(7, 0))}, to=R2(at(7, last) + card_off), y=480, size=108)],
    )
    p["sounds"] = sounds(at, W, end_t, at(7, last) + card_off)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t, card_t):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        kw.setdefault("gain", round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    tap, gh, cl, wr, aah = at(3, W(3, "Haath")), at(4, 0), at(4, W(4, "chipka")), at(4, W(4, "Phir")), at(5, 0)
    out = [
        snd("a_sizzle", "Skin still sizzling", "cue", 0.05, "sizzle", until=at(0, W(0, "Dekho")), under=13),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=at(3, 0), under=19),
        snd("a_whoosh", "Ice swipe", "cue", at(1, 0) + 0.1, "whoosh", under=15),
        snd("a_x1", "Wrong: thud", "cue", at(1, W(1, "Galat")), "thud", under=9),
        snd("a_whoosh2", "Toothpaste swipe", "cue", at(2, 0) + 0.1, "whoosh", under=15),
        snd("a_x2", "Wrong: thud", "cue", at(2, W(2, "Galat")), "thud", under=9),
        snd("a_ok", "Right answer ding", "cue", at(3, W(3, "number")), "sting", under=8),
        snd("a_tap", "Tap running", "cue", tap, "tap", until=gh, under=13),
        snd("a_tick", "The 20 minutes", "cue", at(3, W(3, "20")), "tick", until=gh, under=11),
        snd("a_watch", "Watch comes off", "cue", gh + 0.7, "click", under=12),
        snd("a_x3", "Do not pull: thud", "cue", cl + 0.05, "thud", under=10),
        snd("a_film", "Film rolls over the arm", "cue", wr + 0.2, "whoosh", under=14),
        snd("a_breath", "Relief", "cue", aah - 0.25, "breath", until=at(6, 0), under=13),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #8 Part 2", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
