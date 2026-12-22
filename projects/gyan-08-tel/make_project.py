#!/usr/bin/env python3
"""Gyan #8 · Garam Tel Se Haath Jal Gaya! (Survival Paheli) - the first video in the "real" look.

Answer (for Part 2): 1, Didi. Cool (not ice-cold) running tap water on the burn for about 20 minutes, then cover it
loosely with cling film or a clean cloth; see a doctor for a big, deep or blistering burn, or for a child.
Ice (2) can injure the burnt skin further; toothpaste / ghee (3) holds the heat in and can cause infection.
Sources: NHS "Burns and scalds", British Red Cross first aid, WHO burns fact sheet. The creator's script said 15
minutes; changed to 20 with their OK. Replaces the unposted chai version in projects/gyan-08.

Run:  python3 projects/gyan-08-tel/make_project.py               (Gemini voice: ONE request, cached)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-08-tel"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Kitchen mein achanak garam tel seedha Chhotu ke haath par gir gaya!",
     "किचन में अचानक गरम तेल सीधा छोटू के हाथ पर गिर गया!"),
    ("NARRATOR", "Skin laal pad chuki hai, jalan se bura haal hai! Abhi galat ilaaj kiya, toh zakhm gehra ho sakta hai!",
     "स्किन लाल पड़ चुकी है, जलन से बुरा हाल है! अभी गलत इलाज किया, तो ज़ख्म गहरा हो सकता है!"),
    ("DIDI", "Kuch mat lagao! Bas haath seedha nal ke thande paani ke neeche 20 minute tak rakho!",
     "कुछ मत लगाओ! बस हाथ सीधा नल के ठंडे पानी के नीचे बीस मिनट तक रखो!"),
    ("PAPA", "Arre, normal paani se kuch nahi hoga! Freezer se barf nikaalo aur jale hue hisse par ragdo, jalan turant ruk jayegi!",
     "अरे, नॉर्मल पानी से कुछ नहीं होगा! फ्रीज़र से बर्फ़ निकालो और जले हुए हिस्से पर रगड़ो, जलन तुरंत रुक जाएगी!"),
    ("DADI", "Paani mat daalo, warna chhaale pad jayenge! Turant toothpaste ya desi ghee laga do, thandak milegi!",
     "पानी मत डालो, वरना छाले पड़ जाएंगे! तुरंत टूथपेस्ट या देसी घी लगा दो, ठंडक मिलेगी!"),
    ("NARRATOR", "Har ghar mein is par alag salah milti hai! Tum kiski sunoge?",
     "हर घर में इस पर अलग सलाह मिलती है! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!",
     "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PAPA": ["Algenib", ""], "DIDI": ["Kore", ""], "DADI": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.88},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.88, "gain": 1},
             "DIDI": {"speaker": "B", "pitch": 1.5, "tempo": 0.88},
             "DADI": {"speaker": "B", "pitch": -3, "tempo": 0.88}},
    "style": "Aman narrates fast and urgent, like an emergency; his line that starts with Arre is a loud, over-confident father. "
             "Riya's line that starts with Kuch is a firm, quick teenage girl; her line that starts with Paani is a bossy, certain old grandmother.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PAPA": ["hi+m1", 165, 30], "DIDI": ["hi+f4", 185, 70], "DADI": ["hi+f3", 160, 40]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 Garam tel se haath jal gaya, tum kya karoge?\n"
           "90% Indian gharon mein log galat option chunte hain!\n\n"
           "1️⃣ Nal ka thanda paani, 20 minute\n2️⃣ Barf ragdo\n3️⃣ Toothpaste ya ghee\n\n"
           "Part 2 kal aayega, follow kar lo taaki miss na ho.")


def main():
    p = {
        "id": "p_gyan08tel", "name": "Gyan #8 · Garam Tel Se Haath Jal Gaya!", "created": "2026-12-22T00:00:00Z",
        "series": dict(G3["series"], look="real", captionColors=dict(COLORS, DADI="#ffb0a0")),
        "ideas": [{"title": "Hot oil on the hand: tap water, ice, or toothpaste / ghee?", "feeling": "panic", "structure": "situation → 3 advisers → viewer picks",
                   "pain": "every home has a different burn remedy", "sendTo": "family group", "hero": "Chhotu", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #8 · Garam Tel Se Haath Jal Gaya!", "limit": 45, "wps": 3.0,
                   "frame0": "Kitchen: the kadhai tips, hot oil pours on Chhotu's forearm, his face shocked",
                   "feeling": "panic", "hookText": "", "ending": "Family frozen, 1-2-3, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "Creator's script. 15 → 20 minute (first aid advice); narrator lines shortened to fit 45 s.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_chhotu", "c_papa", "c_didi", "c_dadi")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Garam tel se haath jala, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #firstaid #paheli #hindireels", "hashtags": "#survival #firstaid #paheli #hindireels #gyan",
                 "ask": "", "pinned": "Kal ka jawaab chahiye? Follow karo! 👇 Apna answer (1, 2 ya 3) yahan likho!", "coverTime": 0},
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

    # real look: adult faces sit at world y about -646, Chhotu's at -491, Dadi's at -600; F() puts that face in the picture
    def F(x, face, z, screen=740, to=None, dur=2.2):  # face at `screen` px from the top, slow push to zoom `to`
        z2 = to or z * 1.08
        return [dict(x=x, y=round(face + (960 - screen) / z), z=z), dict(at=0.05, x=x, y=round(face + (960 - screen) / z2), z=round(z2, 2), dur=dur)]

    who = lambda cid: lambda e, x, f=1, **kw: sc(cid, **dict(dict(x=x, view="three", facing=f, expr=e), **kw))  # noqa: E731
    CH, PA, DI, DA, TU = (who(c) for c in ("c_chhotu", "c_papa", "c_didi", "c_dadi", "c_tum"))
    burnt = lambda e="sad", x=0.1, f=1, **kw: CH(e, x, f, arm="burn", **kw)  # noqa: E731
    mac = lambda k: dict(chars=[], prop=dict(kind=k, text="", noHand=True))  # noqa: E731
    family = lambda **kw: [DI("angry", -0.66, 1, arm="shrug", **kw), PA("angry", -0.24, 1, **kw), burnt("scared", 0.08), DA("angry", 0.68, -1, arm="point", **kw)]  # noqa: E731

    # 1 frame 0: the kadhai tips onto Chhotu's forearm; the camera drops to the arm
    shot(0, 0, "closeup", "drift", [burnt("scream", 0.08, armNow=True)], oilTip=[285, -520, 142, -352, 0.5], fx={"shake": 0.0},
         path=[dict(x=150, y=-405, z=2.3), dict(at=0.6, x=130, y=-405, z=2.6, dur=3.0)], action="hot oil on the forearm", visual="kitchen garam tel chhotu haath gir")
    # 2 macro: the red, blistering forearm
    shot(1, 0, "macro", "push-in", offset=-0.2, action="skin turns red", visual="skin laal", **mac("realburn"))
    # 3 Chhotu screams, from below
    shot(1, W(1, "jalan"), "low", "drift", [burnt("scream", 0.1)], offset=0.35, tilt=-5, fx={"shake": 0.05}, path=F(75, -491, 3.0, 720, 3.4), action="Chhotu screams", visual="jalan bura haal")
    # 4 the family runs in: wide
    shot(1, W(1, "Abhi"), "wide", "drift", [DI("shocked", -0.66, 1, arm="head", enterFrom=-1), PA("scared", -0.24, 1, enterFrom=-1), burnt("sad", 0.08, armNow=True), DA("shocked", 0.68, -1, enterFrom=1)],
         path=F(14, -640, 1.1, 690, 1.18, 3), action="everyone rushes in", visual="galat ilaaj zakhm")
    # 5 Didi: nothing on it!
    shot(2, 0, "closeup", "drift", [DI("angry", -0.35, 1, arm="point"), burnt("scared", 0.32, -1)], tilt=3, path=F(-45, -625, 1.95, 690, 2.15), action="Didi: kuch mat lagao", visual="didi kuch mat lagao")
    # 6 macro: running tap, 20:00
    shot(2, W(2, "nal"), "macro", "push-in", action="option 1: tap water, 20 min", visual="haath nal thande paani 20 minute", **mac("realtap"))
    # 7 Papa from below
    shot(3, 0, "low", "drift", [PA("angry", -0.3, 1, arm="shrug"), burnt("sad", 0.36, -1)], tilt=-4, path=F(-40, -646, 1.75, 700, 1.95), action="Papa: paani se kuch nahi hoga", visual="papa normal paani")
    # 8 macro: ice
    shot(3, W(3, "barf"), "macro", "push-in", action="option 2: rub ice", visual="barf ragdo", **mac("realice"))
    # 9 Papa, smug
    shot(3, W(3, "jalan"), "closeup", "drift", [PA("smug", 0, 1, arm="point")], path=F(40, -646, 2.5, 740, 2.75), action="Papa is sure", visual="jalan ruk jayegi")
    # 10 Dadi steps in
    shot(4, 0, "medium", "drift", [burnt("shocked", -0.35, 1), DA("angry", 0.3, -1, arm="point", enterFrom=0.5)], tilt=3, path=F(20, -600, 1.8, 690, 2.0), action="Dadi: paani mat daalo", visual="dadi paani mat chhaale")
    # 11 macro: toothpaste + ghee
    shot(4, W(4, "toothpaste"), "macro", "push-in", action="option 3: toothpaste / ghee", visual="toothpaste desi ghee thandak", **mac("realpaste"))
    # 12 everyone argues, from above
    shot(5, 0, "top", "drift", family(), path=F(10, -640, 1.25, 690, 1.15, 3), action="three different answers", visual="har ghar alag salah")
    # 13 TUM
    shot(5, W(5, "Tum"), "closeup", "drift", [TU("scared", 0, 1, arm="head")], tilt=-3, path=F(0, -646, 2.3, 850, 2.7), action="TUM, panicked", visual="tum kiski sunoge")
    # 14 frozen family: 1, 2 YA 3?
    shot(6, 0, "wide", "drift", family(), path=F(14, -640, 1.08, 800, 1.18, 4), action="freeze, 1 2 3", visual="kal jawaab follow")
    # 15 the comment ask over Tum pointing at the options
    shot(6, W(6, "Aur"), "medium", "drift", [TU("scared", 0, 1, arm="head")], path=F(0, -646, 1.9, 900, 2.1), action="COMMENT KARO", visual="comment 1 2 3")
    last = len(words[6]) - 1
    card_off = round(end_t - at(6, last) + 0.6, 2)
    shot(6, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=6, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(6, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    nl, bf, tp, t1, t2 = at(2, W(2, "nal")), at(3, W(3, "barf")), at(4, W(4, "toothpaste")), at(5, 0), at(6, 0)
    tum, cm, sk = at(5, W(5, "Tum")), at(6, W(6, "Aur")), at(1, 0)
    ab = at(1, W(1, "Abhi"))
    R2 = lambda x: round(x, 2)  # noqa: E731
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #8", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="HAATH KO BACHAAO", **{"from": -1}),
        meter=dict(label="JALAN", keys=[[0, 25], [sk, 35], [at(2, 0), 45], [at(3, 0), 55], [at(4, 0), 65], [t1, 75], [tum, 82], [t2, 90], [loop_at - 0.01, 90], [loop_at, 25], [loop_at + 5, 25]]),
        options=[dict(n=1, text="NAL KA PAANI (20 MIN)", at=R2(nl), hi=[[tum, tum + 0.6], [cm + 0.8, cm + 1.2]]),
                 dict(n=2, text="BARF RAGDO", at=R2(bf), hi=[[tum + 0.6, tum + 1.2], [cm + 1.2, cm + 1.6]]),
                 dict(n=3, text="TOOTHPASTE YA GHEE", at=R2(tp), hi=[[tum + 1.2, tum + 1.8], [cm + 1.6, cm + 2.2]])],
        cards=[dict(lines=["GARAM TEL SE", "HAATH JALA!"], accent="#ff4d4d", **{"from": -1}, to=R2(sk), y=330, size=84),
               dict(lines=["90% LOG YAHAN", "GALTI KARTE HAIN!"], accent="#ff4d4d", **{"from": R2(ab)}, to=R2(at(2, 0)), y=330, size=80),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": R2(tum)}, to=R2(t2), y=320, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": R2(t2)}, to=R2(cm), y=360, size=130),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, **{"from": R2(cm)}, to=R2(at(6, last) + card_off), y=360, size=118)],
    )
    p["sounds"] = sounds(at, W, end_t, at(6, last) + card_off)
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

    out = [
        snd("a_clank", "Kadhai clanks over", "cue", 0.02, "lid", under=8),
        snd("a_spill", "Hot oil splashes on the arm", "cue", 0.15, "splash", under=12),
        snd("a_sizzle", "Oil sizzles on the skin", "cue", 0.3, "sizzle", until=at(1, W(1, "jalan")), under=13),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=card_t + 0.35, under=19),
        snd("a_tap", "Tap running", "cue", at(2, W(2, "nal")), "tap", until=at(3, 0), under=13),
        snd("a_tick", "Clock ticking, the 20 minutes", "cue", at(2, W(2, "20")), "tick", until=at(3, 0), under=11),
        snd("a_whoosh", "Ice swipe", "cue", at(3, W(3, "barf")) - 0.05, "whoosh", under=16),
        snd("a_alarm", "Distant alarm, panic rising", "ambience", at(5, 0), "alarm", until=at(6, 0), under=20),
        snd("a_tick2", "Countdown while you choose", "cue", at(6, 0), "tick", until=card_t, under=14),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #8 · Garam Tel Se Haath Jal Gaya!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
