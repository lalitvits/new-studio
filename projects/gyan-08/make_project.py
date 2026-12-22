#!/usr/bin/env python3
"""Gyan #8 · Garam chai se haath jal gaya! (Survival Paheli).

Answer (for Part 2): 2, Papa. Cool (not ice-cold) running tap water on the burn for about 20 minutes, rings and
bangles off, then cover it loosely with cling film or a clean cloth; see a doctor for a big, deep or blistering burn,
or for a child. Toothpaste (1) traps the heat in the skin and can cause infection; ice (3) on a burn damages the skin
further (cold injury). Sources: NHS "Burns and scalds", British Red Cross first aid, WHO burns fact sheet.

Experiment against Gyan #2-#7 (all answered 3): the right answer is 2 this time, and Didi, the topper, is the one who is wrong.

Run:  python3 projects/gyan-08/make_project.py               (Gemini voice: ONE request, cached)
      python3 projects/gyan-08/make_project.py --voice espeak (offline PLACEHOLDER voice, not for posting)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-08"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))  # Tum, Chhotu, Papa, Mummy, Didi (all locked, from Gyan #7)

LINES = [
    ("NARRATOR", "Chai banaate waqt Chhotu ke haath par ubalti chai gir gayi!",
     "चाय बनाते वक़्त छोटू के हाथ पर उबलती चाय गिर गई!"),
    ("NARRATOR", "Haath laal ho gaya, aur jalan har second badh rahi hai!",
     "हाथ लाल हो गया, और जलन हर सेकंड बढ़ रही है!"),
    ("MUMMY", "Jaldi toothpaste laga do! Thandak milegi, chhala nahi padega!",
     "जल्दी टूथपेस्ट लगा दो! ठंडक मिलेगी, छाला नहीं पड़ेगा!"),
    ("PAPA", "Kuch mat lagao! Haath ko nal ke thande paani mein 20 minute rakho!",
     "कुछ मत लगाओ! हाथ को नल के ठंडे पानी में बीस मिनट रखो!"),
    ("DIDI", "Itni der kaun rukega? Barf ragdo, jalan turant gayab!",
     "इतनी देर कौन रुकेगा? बर्फ़ रगड़ दो, जलन तुरंत गायब!"),
    ("NARRATOR", "Zyaadatar ghar mein yahin galti hoti hai! Tum kiski sunoge?",
     "ज़्यादातर घरों में यहीं गलती होती है! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur comment karo, 1, 2 ya 3!",
     "कल का जवाब चाहिए? फ़ॉलो करो! और कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PAPA": ["Algenib", ""], "MUMMY": ["Kore", ""], "DIDI": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.95},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.95, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": -1, "tempo": 0.95},
             "DIDI": {"speaker": "B", "pitch": 2, "tempo": 1.0}},
    "style": "Aman narrates fast and urgent; his line that starts with Kuch is a firm, calm father. "
             "Riya's line that starts with Jaldi is a hurried, caring mother; her line that starts with Itni is a smug, know-it-all teenage girl.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PAPA": ["hi+m1", 165, 30], "MUMMY": ["hi+f3", 172, 62], "DIDI": ["hi+f4", 185, 70]}
CAPTION = ("Comment karo 1, 2 ya 3 👇\n"
           "Garam chai se haath jal gaya! Toothpaste, nal ka paani ya barf? Dekhte hain kitne log sahi first aid jaante hain!\n\n"
           "1️⃣ Toothpaste laga do\n2️⃣ Nal ke thande paani mein 20 minute\n3️⃣ Barf ragdo\n\n"
           "Part 2 kal aayega, follow kar lo taaki miss na ho.")


def main():
    p = {
        "id": "p_gyan08", "name": "Gyan #8 · Garam chai se haath jal gaya!", "created": "2026-12-21T00:00:00Z",
        "series": dict(G3["series"], captionColors=CAST["series"]["captionColors"]),
        "ideas": [
            {"title": "Burn from hot chai: toothpaste, tap water, or ice?", "feeling": "cringe + panic",
             "structure": "situation → 3 advisers → viewer picks (answer 2, not 3)", "pain": "every Indian home puts toothpaste on burns",
             "sendTo": "mummy", "hero": "Chhotu at the stove", "twist": "answer in Part 2; the topper is wrong", "experiment": True},
            {"title": "Nosebleed: head back or lean forward?", "feeling": "warmth", "structure": "situation → 3 advisers",
             "pain": "everyone was told to tilt the head back", "sendTo": "school friends", "hero": "Chhotu after cricket", "twist": "answer in Part 2", "experiment": False},
            {"title": "Earthquake at night: run, doorway, or under the table?", "feeling": "suspense", "structure": "situation → 3 advisers",
             "pain": "everyone has felt a tremor", "sendTo": "family group", "hero": "the family at dinner", "twist": "answer in Part 2", "experiment": False},
        ],
        "chosenIdea": 0,
        "script": {"title": "Gyan #8 · Garam chai se haath jal gaya!", "limit": 45, "wps": 3.0,
                   "frame0": "Kitchen: Chhotu by the stove, hot chai just spilled on his hand, shaking it, steam rising, face shocked",
                   "feeling": "cringe + panic", "hookText": "", "ending": "Freeze on the family, 1-2-3, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "New idea picked by Claude (creator asked for any new idea). Right answer moved from 3 to 2 on purpose.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {"hook": {"v": 2, "r": "Chhotu + burnt hand on frame 0, line 1 names it"},
                  "open": {"v": 2, "r": "which of the 3 is right"},
                  "escalation": {"v": 1, "r": "burn meter rises with each wrong idea"},
                  "specific": {"v": 2, "r": "toothpaste, 20 minute tap, ice"},
                  "twist": {"v": 1, "r": "answer held for Part 2; topper is the wrong one"},
                  "reaction": {"v": 1, "r": "Tum's face before the ask"},
                  "ending": {"v": 2, "r": "loops to frame 0"},
                  "length": {"v": 2, "r": "about 25 s"}},
        "characters": CAST["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Garam chai se haath jala, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #firstaid #paheli #hindireels", "hashtags": "#firstaid #paheli #hindireels #burn #gyan",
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
        d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="kitchen", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 noKadhai=True)
        s.update(kw)
        shots.append(s)

    CH = lambda **kw: sc("c_chhotu", **dict(dict(x=0.1, view="three", facing=1, expr="shocked", arm="burn"), **kw))  # noqa: E731
    PA = lambda e="scared", **kw: sc("c_papa", **dict(dict(x=-0.8, view="three", facing=1, expr=e), **kw))  # noqa: E731
    MU = lambda e="scared", **kw: sc("c_mummy", **dict(dict(x=0.95, view="three", facing=-1, expr=e), **kw))  # noqa: E731
    DI = lambda e="scared", **kw: sc("c_didi", **dict(dict(x=-1.5, view="three", facing=1, expr=e), **kw))  # noqa: E731
    family = lambda: [DI(), PA(), CH(), MU()]  # noqa: E731

    # 1 frame 0: Chhotu at the stove, burnt hand up and shaking, steam rising
    shot(0, 0, "closeup", "dolly-in", [CH()], focus="c_chhotu", camX=0, zoom=1.0, fx={"shake": 0.05},
         action="Chhotu shakes his burnt hand", visual="chai chhotu haath")
    # 2 macro: the steel glass tips, boiling chai on the palm
    shot(0, W(0, "ubalti"), "macro", "push-in", [], prop=dict(kind="chaispill", text="", noHand=True), action="boiling chai on the hand", visual="ubalti chai gir")
    # 3 Chhotu from below, hand red, face crumpling
    shot(1, 0, "low", "crane", [CH(expr="sad")], focus="c_chhotu", tilt=-4, zoom=1.35, action="the hand goes red", visual="haath laal")
    # 4 the family turns: wide
    shot(1, W(1, "jalan"), "wide", "drift", family(), camX=-150, zoom=0.7, fx={"punch": 0.1}, action="everyone rushes in", visual="jalan second badh")
    # 5 Mummy: toothpaste! (close, two-shot)
    shot(2, 0, "closeup", "push-in", [CH(x=-0.1), MU("angry", x=0.8, arm="point", enterFrom=0.6)], focus="c_mummy", tilt=-3,
         action="Mummy: toothpaste!", visual="mummy jaldi")
    # 6 macro: toothpaste on the burn
    shot(2, W(2, "thandak"), "macro", "push-in", [], prop=dict(kind="toothpaste", text="", noHand=True), action="option 1: toothpaste", visual="toothpaste thandak chhala")
    # 7 Papa: nothing on it! (low angle, firm)
    shot(3, 0, "low", "drift", [PA("angry", x=-0.6, arm="point", enterFrom=-0.5), CH(x=0.35)], focus="c_papa", tilt=4, zoom=1.15,
         action="Papa: put nothing on it", visual="papa kuch mat lagao")
    # 8 macro: the hand under the running tap, 20 minute timer
    shot(3, W(3, "nal"), "macro", "push-in", [], prop=dict(kind="tapwater", text="", noHand=True), tap=True, action="option 2: tap water 20 min", visual="haath nal thande paani 20 minute")
    # 9 Didi steps in, smug (medium two-shot)
    shot(4, 0, "medium", "orbit", [DI("smug", x=-0.55, arm="shrug", enterFrom=-0.7), CH(x=0.3)], focus="c_didi", zoom=1.0,
         action="Didi: who waits that long?", visual="didi itni der")
    # 10 macro: ice rubbed on the burn
    shot(4, W(4, "barf"), "macro", "push-in", [], prop=dict(kind="icerub", text="", noHand=True), action="option 3: rub ice", visual="barf ragdo jalan gayab")
    # 11 Tum's face: who do you listen to?
    shot(5, 0, "closeup", "dolly-in", [sc("c_tum", x=-0.3, view="three", facing=1, expr="scared", arm="head")], focus="c_tum", tilt=5,
         fx={"punch": rel(5, W(5, "kiski"), 5, 0)}, action="Tum panics", visual="zyaadatar ghar galti tum kiski")
    # 12 the kitchen frozen from above: 1, 2 YA 3? then the comment card
    shot(6, 0, "top", "orbit", family(), camX=-150, zoom=0.72, action="family frozen, 1 2 3", visual="kal jawaab follow comment")
    last = len(words[6]) - 1
    card_off = round(end_t - at(6, last) + 0.6, 2)
    shot(6, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=6, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(6, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    tp, nl, bf = at(2, W(2, "toothpaste")), at(3, W(3, "nal")), at(4, W(4, "barf"))
    t1, t2 = at(5, 0), at(6, 0)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #8", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="CHHOTU KA HAATH BACHAO", **{"from": 0.0}),
        meter=dict(label="JALAN", keys=[[0, 30], [at(0, W(0, "ubalti")), 45], [at(1, 0), 60], [at(2, 0), 68], [at(3, 0), 74], [at(4, 0), 80], [t1, 90], [end_t + 3, 90]]),
        options=[dict(n=1, text="TOOTHPASTE LAGAO", at=round(tp, 2), hi=[[t1 + 1.0, t1 + 1.8]]),
                 dict(n=2, text="NAL KA PAANI, 20 MIN", at=round(nl, 2), hi=[[t1 + 1.8, t1 + 2.6]]),
                 dict(n=3, text="BARF RAGDO", at=round(bf, 2), hi=[[t1 + 2.6, t1 + 3.4]])],
        cards=[dict(lines=["UBALTI CHAI", "HAATH PAR!"], accent="#ff4d4d", **{"from": 0.2}, to=round(at(1, 0), 2), y=380, size=84),
               dict(lines=["JALAN BADH", "RAHI HAI!"], accent="#ff4d4d", **{"from": round(at(1, W(1, "jalan")), 2)}, to=round(at(2, 0), 2), y=380, size=88),
               dict(lines=["TUM KISKI SUNOGE?"], accent="#ffd23f", **{"from": round(at(5, W(5, "kiski")), 2)}, to=round(t2, 2), y=380, size=80),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(t2, 2)}, to=round(at(6, W(6, "comment")) - 0.1, 2), y=380, size=110),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", **{"from": round(at(6, W(6, "comment")) - 0.1, 2)}, to=round(at(6, last) + card_off, 2), y=380, size=96)],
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

    spill = at(0, W(0, "ubalti"))
    out = [
        snd("a_clank", "Steel glass clanks on the counter", "cue", 0.05, "lid", under=9),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=card_t + 0.35, under=19),
        snd("a_spill", "Chai splashes on the hand", "cue", spill + 0.3, "splash", under=13),
        snd("a_tap", "Tap running", "cue", at(3, W(3, "nal")), "tap", until=at(4, 0), under=14),
        snd("a_tick", "Clock ticking, the 20 minutes", "cue", at(3, W(3, "20")), "tick", until=at(4, 0), under=11),
        snd("a_whoosh", "Ice swipe", "cue", at(4, W(4, "barf")) - 0.05, "whoosh", under=16),
        snd("a_alarm", "Distant alarm, panic rising", "ambience", at(5, 0), "alarm", until=at(6, 0), under=20),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #8 · Garam chai se haath jal gaya!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
