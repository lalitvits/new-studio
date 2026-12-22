#!/usr/bin/env python3
"""Gyan #7 Part 2 · Gale Mein Khana Atak Gaya: Sahi Jawaab (real look).

Answer: 3, Didi. Severe choking, person awake: up to 5 back blows leaning forward, then up to 5 abdominal thrusts, repeat;
unresponsive: call 112 and start CPR. Never abdominal thrusts under 1 year. No water, no blind finger sweep.
Sources: Resuscitation Council UK / Red Cross / NHS choking advice. Script approved by the creator.

Run:  python3 projects/gyan-07-part2/make_project.py               (Gemini voice: ONE request, cached)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-07-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Chhotu ke gale mein roti atki hai, saans band! Dekho, kiski salah use bachayegi!", "छोटू के गले में रोटी अटकी है, साँस बंद! देखो, किसकी सलाह उसे बचाएगी!"),
    ("NARRATOR", "Number 1, paani? Galat! Raasta band hai, paani andar atak kar haalat aur bigaad dega!", "नंबर एक, पानी? गलत! रास्ता बंद है, पानी अंदर अटक कर हालत और बिगाड़ देगा!"),
    ("NARRATOR", "Number 2, ungli? Galat! Tukda aur neeche khisak sakta hai!", "नंबर दो, उंगली? गलत! टुकड़ा और नीचे खिसक सकता है!"),
    ("DIDI", "Sahi jawaab, number 3! Pehle aage jhukao, aur peeth par 5 baar zor se maaro!", "सही जवाब, नंबर तीन! पहले आगे झुकाओ, और पीठ पर पाँच बार ज़ोर से मारो!"),
    ("DIDI", "Phir naabhi ke upar mutthi rakho, aur andar-upar ki taraf 5 jhatke do!", "फिर नाभि के ऊपर मुट्ठी रखो, और अंदर-ऊपर की तरफ़ पाँच झटके दो!"),
    ("CHHOTU", "Haash! Saans aa gayi!", "हाश! साँस आ गई!"),
    ("NARRATOR", "Behosh ho jaaye, toh turant 112 par call karo! Aur ek saal se chhote bachche ko pet par jhatke kabhi mat do!",
     "बेहोश हो जाए, तो तुरंत एक सौ बारह पर कॉल करो! और एक साल से छोटे बच्चे को पेट पर झटके कभी मत दो!"),
    ("NARRATOR", "Agli paheli ke liye follow karo! Aur ye video abhi family ko bhejo!", "अगली पहेली के लिए फ़ॉलो करो! और ये वीडियो अभी फ़ैमिली को भेजो!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "DIDI": ["Kore", ""], "CHHOTU": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.9}, "DIDI": {"speaker": "B", "pitch": 1.5, "tempo": 0.9}, "CHHOTU": {"speaker": "B", "pitch": 4, "tempo": 0.95}},
    "style": "Aman tells the answer like an urgent, confident quiz host. Riya's lines are a firm, calm, commanding teenage girl giving first aid orders; "
             "her line that starts with Haash is a small boy gasping with huge relief.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "DIDI": ["hi+f4", 185, 70], "CHHOTU": ["hi+f4", 185, 90]}
CAPTION = ("Gale mein khana atke toh kya karein? Sahi jawaab: 3 ✅\n\n"
           "❌ 1. Paani pilana: raasta band hai, haalat aur bigad sakti hai.\n"
           "❌ 2. Ungli daalna: tukda aur neeche khisak sakta hai.\n"
           "✅ 3. Aage jhukao, peeth par 5 baar maaro, phir naabhi ke upar 5 jhatke andar-upar. Tukda nikalne tak dohrao.\n\n"
           "⚠️ Behosh ho jaaye toh 112 par call karo aur CPR shuru karo. 1 saal se chhote bachche ko pet par jhatke kabhi nahi. "
           "Pet par jhatke diye hon toh baad mein doctor ko zaroor dikhao.")


def main():
    p = {
        "id": "p_gyan07p2", "name": "Gyan #7 Part 2 · Sahi Jawaab", "created": "2026-12-22T00:00:00Z",
        "series": dict(G3["series"], look="real", captionColors=dict(COLORS, CHHOTU="#9be7a8")),
        "ideas": [{"title": "Choking: the answer", "feeling": "relief", "structure": "wrong 1, wrong 2, right 3, warning", "pain": "every family eats together", "sendTo": "family", "hero": "Didi", "twist": "back blows come first", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #7 Part 2 · Gale Mein Khana Atak Gaya: Sahi Jawaab", "limit": 45, "wps": 3.0,
                   "frame0": "Dining table: Chhotu red-faced, hands at his throat, Didi pointing at him in shock",
                   "feeling": "panic then relief", "hookText": "", "ending": "Family happy, follow + share, end card, loop to frame 0.",
                   "drift": "Script approved by the creator. Back blows and the under-1-year warning added to the Part 1 answer.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_chhotu", "c_papa", "c_didi", "c_mummy")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Gale mein khana atke toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 3. #gyan #firstaid #shorts", "hashtags": "#gyan #firstaid #choking #survivaltips #reels",
                 "ask": "Ye video apni family aur doston ko bhejo!", "pinned": "Kya tumhe pata tha ki pehle peeth par 5 baar maarna hai? Haan ya na likho 👇", "coverTime": 0},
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

    def shot(line, word, angle, move, chars=(), offset=0, place="dining", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 o2meter=True)
        s.update(kw)
        shots.append(s)

    # real look, behind the table: adult faces at world y -646 (Didi -625, Mummy -646), Chhotu lifted by LIFT; F() puts that face in the picture
    LIFT = -130

    def F(x, face, z, screen=740, to=None, dur=2.2):
        z2 = to or z * 1.08
        return [dict(x=x, y=round(face + (960 - screen) / z), z=z), dict(at=0.05, x=x, y=round(face + (960 - screen) / z2), z=round(z2, 2), dur=dur)]

    who = lambda cid: lambda e, x, f=1, **kw: sc(cid, **dict(dict(x=x, view="three", facing=f, expr=e), **kw))  # noqa: E731
    PA, DI, MU, TU = (who(c) for c in ("c_papa", "c_didi", "c_mummy", "c_tum"))
    choking = lambda x=0.2, f=1, **kw: sc("c_chhotu", **dict(dict(x=x, y=LIFT, view="three", facing=f, expr="scream", arm="throat", armNow=True, choke=1.0), **kw))  # noqa: E731
    well = lambda x=0.2, f=1, e="happy", **kw: sc("c_chhotu", **dict(dict(x=x, y=LIFT, view="three", facing=f, expr=e), **kw))  # noqa: E731
    mac = lambda k: dict(chars=[], prop=dict(kind=k, text="", noHand=True))  # noqa: E731

    # 1 frame 0
    shot(0, 0, "closeup", "drift", [DI("shocked", -0.42, arm="point", armNow=True), choking(0.22)], spoon=[-120, -400, 0.4],
         path=[dict(x=10, y=-560, z=1.85), dict(at=0.3, x=70, y=-565, z=2.2, dur=2.6)], action="Chhotu cannot breathe", visual="chhotu gale roti atki saans band")
    # 2 the family, helpless
    shot(0, W(0, "Dekho"), "wide", "drift", [DI("scared", -0.85), PA("scared", -0.4, arm="head"), choking(0.18), MU("scared", 0.66, -1, arm="head")], path=F(-45, -640, 0.98, 800, 1.04, 3), action="whose advice saves him", visual="kiski salah")
    # 3-4 option 1
    shot(1, 0, "macro", "push-in", action="water: wrong", visual="number 1 paani galat", **mac("realdrink"))
    shot(1, W(1, "Raasta"), "low", "drift", [PA("shocked", -0.35, arm="head"), choking(0.28)], tilt=-4, path=F(-20, -646, 1.75, 760, 1.95), action="Papa sees it gets worse", visual="raasta band haalat bigaad")
    # 5-6 option 2
    shot(2, 0, "macro", "push-in", action="finger: wrong", visual="number 2 ungli galat", **mac("realfinger"))
    shot(2, W(2, "Tukda"), "closeup", "drift", [MU("shocked", 0.55, -1, arm="head"), choking(-0.1)], tilt=4, path=F(110, -646, 1.75, 760, 1.95), action="Mummy pulls back", visual="tukda neeche")
    # 7-9 the answer
    shot(3, 0, "closeup", "drift", [DI("angry", -0.3, arm="point"), choking(0.3)], path=F(-20, -625, 1.8, 760, 2.0), action="Didi takes over", visual="didi sahi jawaab 3")
    shot(3, W(3, "aage"), "macro", "drift", action="5 back blows", visual="aage jhukao peeth 5 maaro", **mac("realback"))
    shot(4, 0, "macro", "drift", action="5 thrusts above the navel", visual="naabhi mutthi andar upar jhatke", **mac("realthrust"))
    # 10-11 it flies out, he breathes
    shot(5, 0, "macro", "drift", offset=-0.35, action="the piece flies out", visual="haash saans", **mac("realpop"))
    shot(5, W(5, "aa"), "medium", "drift", [DI("happy", -0.42), well(0.22)], offset=0.1, path=F(-20, -600, 1.75, 780, 1.6), action="he breathes, Didi smiles", visual="saans aa gayi")
    # 12-13 warnings
    shot(6, 0, "closeup", "drift", [PA("scared", -0.05, arm="phone", held="phone")], tilt=-3, path=F(-10, -646, 2.0, 800, 2.25), action="call 112", visual="behosh 112 call")
    shot(6, W(6, "Aur"), "medium", "drift", [DI("angry", -0.1, arm="wave")], path=F(20, -625, 1.7, 820, 1.95, 3), action="never on a baby under 1", visual="ek saal chhote bachche pet jhatke mat")
    # 14 the family, relieved
    shot(7, 0, "wide", "drift", [DI("happy", -0.85), PA("happy", -0.4), well(0.18, arm="wave"), MU("happy", 0.66, -1)], path=F(-45, -640, 0.98, 800, 1.04, 4), action="follow, share", visual="agli paheli follow family bhejo")
    last = len(words[7]) - 1
    card_off = round(end_t - at(7, last) + 0.35, 2)
    shot(7, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=7, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(7, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    R2 = lambda x: round(x, 2)  # noqa: E731
    w1, w2, t3, pop = at(1, W(1, "Galat")), at(2, W(2, "Galat")), at(3, W(3, "number")), at(5, 0) - 0.35
    jh, th, ba = at(3, W(3, "aage")), at(4, 0), at(6, W(6, "Aur"))
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #7 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="SAHI JAWAAB KYA HAI?", **{"from": -1}),
        meter=dict(label="OXYGEN", good=True, keys=[[0, 10], [pop, 10], [pop + 1.0, 100], [loop_at - 0.01, 100], [loop_at, 10], [loop_at + 5, 10]]),
        options=[dict(n=1, text="PAANI PILAO", at=R2(at(1, 0)), mark=dict(at=R2(w1), ok=False)),
                 dict(n=2, text="UNGLI SE NIKAALO", at=R2(at(2, 0)), mark=dict(at=R2(w2), ok=False)),
                 dict(n=3, text="PEETH + PET PAR JHATKE", at=R2(at(3, 0)), hi=[[t3, t3 + 1.2]], mark=dict(at=R2(t3), ok=True))],
        cards=[dict(lines=["CHHOTU KI SAANS", "BAND HO GAYI!"], accent="#ff4d4d", **{"from": -1}, to=R2(at(1, 0)), y=340, size=84),
               dict(lines=["PAANI? GALAT!"], accent="#ff4d4d", **{"from": R2(w1)}, to=R2(at(2, 0)), y=340, size=96),
               dict(lines=["UNGLI? GALAT!"], accent="#ff4d4d", **{"from": R2(w2)}, to=R2(at(3, 0)), y=340, size=96),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": R2(t3)}, to=R2(jh), y=340, size=100),
               dict(lines=["PEETH PAR 5"], accent="#7ee08a", **{"from": R2(jh)}, to=R2(th), y=270, size=88),
               dict(lines=["PET PAR 5 JHATKE"], accent="#7ee08a", **{"from": R2(th)}, to=R2(pop), y=270, size=84),
               dict(lines=["SAANS AA GAYI!"], accent="#7ee08a", **{"from": R2(at(5, 1))}, to=R2(at(6, 0)), y=340, size=96),
               dict(lines=["BEHOSH?", "112 PAR CALL KARO"], accent="#ffd23f", **{"from": R2(at(6, 0))}, to=R2(ba), y=340, size=84),
               dict(lines=["1 SAAL SE CHHOTE KO", "PET PAR JHATKE NAHI!"], accent="#ff4d4d", **{"from": R2(ba)}, to=R2(at(7, 0)), y=340, size=80),
               dict(lines=["FAMILY KO BHEJO!"], accent="#ffd23f", **{"from": R2(at(7, W(7, "Aur")))}, to=R2(at(7, last) + card_off), y=340, size=92)],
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

    jh, th, pop = at(3, W(3, "aage")), at(4, 0), at(5, 0) - 0.35
    out = [
        snd("a_spoon", "Spoon clatters on the plate", "cue", 0.05, "lid", under=9),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=pop, under=19),
        snd("a_water", "Water poured", "cue", at(1, 0) + 0.3, "splash", under=14),
        snd("a_x1", "Wrong: thud", "cue", at(1, W(1, "Galat")), "thud", under=9),
        snd("a_whoosh", "Finger reaches in", "cue", at(2, 0) + 0.1, "whoosh", under=14),
        snd("a_x2", "Wrong: thud", "cue", at(2, W(2, "Galat")), "thud", under=9),
        snd("a_ok", "Right answer ding", "cue", at(3, W(3, "number")), "sting", under=8),
        *[snd(f"a_back{i}", f"Back blow {i + 1}", "cue", jh + 0.9 + 0.44 * i + 0.17, "thud", under=11) for i in range(5) if jh + 0.9 + 0.44 * i + 0.17 < th - 0.05],
        *[snd(f"a_thr{i}", f"Thrust {i + 1}", "cue", th + 0.75 * i + 0.19, "tap", under=11) for i in range(5) if th + 0.75 * i + 0.19 < pop - 0.05],
        snd("a_pop", "The piece flies out", "gag", pop + 0.02, "whoosh", under=11),
        snd("a_breath", "He breathes in", "cue", at(5, 0) + 0.5, "breath", until=at(6, 0) + 0.3, under=9),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #7 Part 2", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
