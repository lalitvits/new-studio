"""Gyan #13 Part 2: word cues for scene.js, HUD and sounds (called by make_project.py). The video ends right before the picture of frame 0."""
import json
import os
import re
import subprocess
import sys

# start and end of each line in gyan-13-part2.wav (measured silences)
CLIPS = [(0.27, 3.33), (3.70, 8.83), (9.19, 13.67), (14.08, 19.23), (19.55, 23.24), (23.59, 27.43), (28.21, 29.58), (30.20, 33.77), (34.15, 38.55)]
HEARD = {}  # filled from words3.json: Whisper skipped half of line 3 in the full take, so that line was heard on its own


def build(p, tmp, HERE, NAME):
    sys.path.insert(0, os.path.join(HERE, "..", "..", "render"))
    import align_words
    W3 = os.path.join(HERE, "words3.json")
    heard = json.load(open(os.path.join(HERE, "words.json")))
    if os.path.exists(W3):
        a3, b3 = CLIPS[2]
        w3 = json.load(open(W3))["words"]
        # the line's clip has its own pauses: map it to its place in the track, end to end
        s0, s1 = w3[0]["start"], w3[-1]["end"]
        f = lambda x: round(a3 + (x - s0) * (b3 - a3) / (s1 - s0), 3)  # noqa: E731
        mid = [dict(w, start=f(w["start"]), end=f(w["end"])) for w in w3]
        heard["words"] = [w for w in heard["words"] if w["start"] < a3 - 0.1] + mid + [w for w in heard["words"] if w["start"] > b3]
    p["voice"]["clock"], p["voice"]["heard"] = align_words.align(p, heard)
    p["voice"]["source"] = "whisper"
    i = 0  # Whisper pulls a line's first word into the pause before it: hold every line inside its own clip
    for l, (x, y) in zip(p["script"]["lines"], CLIPS):
        n = len(l["text"].split()); q = p["voice"]["clock"][i:i + n]; q[0]["t"] = x; i += n
        for k in range(1, n):
            q[k]["t"] = round(min(max(q[k]["t"], q[k - 1]["t"] + 0.09), y - 0.09 * (n - k)), 3)
        for k in range(n):
            q[k]["end"] = round(q[k + 1]["t"] - 0.01 if k + 1 < n else y, 3)
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda li, wi: clock[tokens.index((li, wi))]["t"]  # noqa: E731

    def W(li, w, nth=0):
        return at(li, [i for i, x in enumerate(words[li]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth])

    end = clock[-1]["end"] + 0.05
    a = dict(scooty=W(0, "scooty"), pad=W(0, "pad"), dekho=W(0, "Dekho"),
             l2=at(1, 0), full=W(1, "full"), galat2=W(1, "Galat"), jitna=W(1, "Jitna"), utna=W(1, "utna"), aur2=W(1, "aur"), mod=W(1, "mod"), seedha=W(1, "seedha"), deewar=W(1, "deewar"),
             l3=at(2, 0), horn=W(2, "horn"), laat=W(2, "laat"), galat3=W(2, "Galat"), bhadk=W(2, "bhadk"), aur3=W(2, "aur", 2), pair=W(2, "pair"), daant=W(2, "daant"),
             l4=at(3, 0), number4=W(3, "number"), race4=W(3, "Race"), speed=W(3, "speed"), gaadi=W(3, "gaadi"), rok=W(3, "rok"),
             l5=at(4, 0), bhaagti=W(4, "bhaagti"), gaadi5=W(4, "Gaadi"), ruki=W(4, "ruki"), khel=W(4, "khel"), khatam=W(4, "khatam"),
             l6=at(5, 0), mat=W(5, "mat"), ghooro=W(5, "ghooro"), shaant=W(5, "shaant"), hatne=W(5, "hatne"), intezaar=W(5, "intezaar"),
             l7=at(6, 0), sach=W(6, "sach"), gaye=W(6, "gaye"),
             l8=at(7, 0), min15=W(7, "15"), sabun=W(7, "sabun"), se=W(7, "se"), turant=W(7, "turant"), rabies=W(7, "rabies"), teeka=W(7, "teeka"),
             l9=at(8, 0), follow=W(8, "follow"), aur9=W(8, "Aur"), video=W(8, "video"), dost=W(8, "dost"), bhejo=W(8, "bhejo"), jo=W(8, "jo"), nikla=W(8, "nikla"), aur10=W(8, "aur", 1), end=end)
    c = {k: round(v, 2) for k, v in a.items()}
    p["series"]["cues"] = c
    p["shots"] = [dict(id="s1", trigger=dict(line=0, word=0), offset=0, place="world3d", angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""),
                       sign="", signX=-0.48, action="one unbroken flight, see scene.js", visual="", fg="", bg="", light="day")]
    p["voice"]["audioDuration"] = c["end"]
    T = lambda t, to: dict(at=round(t, 2), to=to)  # noqa: E731
    card = lambda lines, f, to, **k: dict(lines=lines, **{"from": round(f, 2)}, to=round(to, 2), **k)  # noqa: E731
    red, green, yel = "#ff4d4d", "#7ee08a", "#ffd23f"
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #13 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", ask="", seamless=True, loopAt=round(c["end"] - 0.3, 2),
        phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": c["dekho"]}), dict(phase="REVEAL_CORRECT", **{"from": c["l4"]}),
                dict(phase="EXTRA_TIP", **{"from": c["l5"]}), dict(phase="CTA", **{"from": c["l9"]}), dict(phase="HOOK", **{"from": c["aur9"]})],
        objective=dict(text="SAHI JAWAAB KYA HAI?"),
        meter=dict(label="KHATRA", targets=[T(0, 80), T(c["galat2"], 90), T(c["galat3"], 99), T(c["speed"], 70), T(c["rok"], 45), T(c["khatam"], 25), T(c["hatne"], 12), T(c["l7"], 5)]),
        options=[dict(n=1, text="SPEED DHEEMI KARKE RUK JAO", hi=[], mark=dict(at=c["number4"], ok=True)),
                 dict(n=2, text="FULL RACE DEKAR BHAAGO", hi=[[c["l2"], c["galat2"]]], mark=dict(at=c["galat2"], ok=False)),
                 dict(n=3, text="TEZ HORN + PAIR SE DARAO", hi=[[c["l3"], c["galat3"]]], mark=dict(at=c["galat3"], ok=False))],
        cards=[card(["5 KUTTE", "PEECHE PAD GAYE!"], -1, c["l2"], accent=red, y=385, size=88),
               card(["FULL RACE? GALAT!"], c["galat2"], c["l3"] - 0.1, accent=red, y=365, size=92),
               card(["HORN + LAAT? GALAT!"], c["galat3"], c["l4"] - 0.05, accent=red, y=365, size=88),
               card(["SAHI JAWAAB: 1"], c["number4"], c["race4"] - 0.1, accent=green, y=365, size=104),
               card(["SPEED DHEEMI, RUK JAO"], c["race4"], c["l5"], accent=green, y=365, size=80),
               card(["RUKI GAADI, KHEL KHATAM"], c["ruki"], c["l6"], accent=green, y=345, size=72),
               card(["AANKHON MEIN MAT DEKHO"], c["l6"], c["shaant"], accent=red, y=365, size=76),
               card(["SHAANT RAHO"], c["shaant"], c["hatne"], accent=green, y=365, size=104),
               card(["CHALE GAYE!"], c["gaye"], c["l8"] - 0.1, accent=green, y=365, size=112),
               card(["KAAT LE TOH?"], c["l8"], c["min15"], accent=red, y=365, size=108),
               card(["15 MINUTE", "SABUN + PAANI"], c["min15"], c["turant"] - 0.1, accent=yel, y=385, size=100),
               card(["TURANT", "RABIES KA TEEKA!"], c["turant"], c["l9"], accent=red, y=385, size=92),
               card(["FOLLOW KARO!"], c["l9"], c["aur9"], accent=green, y=345, size=106),
               card(["US DOST KO BHEJO"], c["video"], c["bhejo"] + 0.1, accent=yel, y=345, size=88),
               card(["5 KUTTE", "PEECHE PAD GAYE!"], 9999, 9999, accent=red)],
        followCta={"y": 615, "tapAt": c["follow"] + 0.35, "to": round(c["aur9"] - 0.02, 2)},
    )
    p["hud"]["cards"].pop()
    p["sounds"] = sounds(HERE, NAME, c)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, total {c['end']}s, {len(p['sounds'])} sounds\n{c}")


def sounds(HERE, NAME, c):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))
    cache = {}

    def lufs(path):
        if path not in cache:
            out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-stream_loop", "5", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
            cache[path] = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
        return cache[path]
    vl, past, E = lufs(os.path.join(HERE, NAME + ".wav")), c["end"] + 2, c["end"]  # `past` the end = cut hard, no fade: the replay carries on

    def snd(name, kind, t, key, until="", under=10, **kw):
        m = src[key]
        return dict(dict(id="a_" + re.sub(r"\W+", "_", name.lower()), name=name, kind=kind, shot=0, offset=round(max(0, t), 2), source=f"Freesound: {m['name']} by {m['username']}",
                         licence="CC0", url=m["url"], until=until if until == "" else round(until, 2), file=f"sfx/{key}.mp3",
                         gain=round(vl - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1)), **kw)
    rw = c["l3"] - 0.28
    out = [
        snd("Night crickets", "ambience", 0, "crickets", past, 26),
        snd("Pack barks, chasing", "cue", 0, "pack", c["full"], 13, start=0.9), snd("First bark", "cue", 0, "bark", 0.3, 13, start=0.09), snd("Scooty engine", "ambience", 0, "scooty", c["full"], 20, start=0.3),
        snd("Lead dog barks", "cue", c["pad"], "bark", under=12),
        snd("Full throttle", "cue", c["full"], "scooty", c["deewar"], 13), snd("Pack keeps up", "cue", c["utna"], "pack", c["deewar"], 14),
        snd("Wrong 2: thud", "cue", c["galat2"], "thud", under=11), snd("Tyres scream at the wall", "cue", c["deewar"] - 0.25, "skid", under=9), snd("Freeze", "cue", c["deewar"] + 0.12, "thud", under=8),
        snd("Time runs back", "cue", rw, "whoosh", under=11),
        snd("Horn", "cue", c["horn"] - 0.02, "horn", c["laat"], 10), snd("Dog snaps at the foot", "cue", c["laat"] + 0.05, "bark", under=12),
        snd("Wrong 3: thud", "cue", c["galat3"], "thud", under=11), snd("The pack gets angry", "cue", c["bhadk"] - 0.05, "angry", c["l4"], 12), snd("Scooty wobbles", "cue", c["pair"] + 0.1, "skid", under=17),
        snd("Low tension drone", "ambience", 0, "drone", c["l4"], 20),
        snd("Right answer ding", "cue", c["number4"], "sting", under=9), snd("Engine calms down", "ambience", c["race4"] - 0.1, "scooty", c["rok"] + 0.1, 19), snd("Soft brake", "cue", c["gaadi"], "skid", c["rok"] + 0.2, 22),
        snd("Breath out", "cue", c["shaant"] + 0.45, "breath", c["shaant"] + 1.5, 16), snd("Relief", "cue", c["l7"] - 0.7, "breath", c["l7"] - 0.02, 14),
        snd("Water runs", "ambience", c["l8"] - 0.1, "tap", c["turant"] - 0.1, 17), snd("Clinic ding", "cue", c["turant"] + 0.1, "sting", under=14),
        snd("Follow tap", "cue", c["follow"] + 0.35, "click", under=9),
        snd("Scooty rides on", "ambience", c["jo"], "scooty", past, 20, start=0.3), snd("Dogs burst out", "cue", E - 0.85, "bark", past, 11), snd("The pack again", "cue", E - 0.5, "pack", past, 13, start=0.9), snd("Last bark", "cue", E - 0.13, "bark", past, 13, start=0.09),
    ]
    fl = dict(full=-0.3, jitna=-0.05, utna=-0.1, mod=-0.2, laat=-0.15, bhadk=-0.25, pair=-0.1, l4=0.0, race4=-0.15, l5=0.0, l6=-0.1, ghooro=-0.2, hatne=-0.3, l7=-0.4, l8=-0.15, turant=-0.15, l9=0.05, video=-0.15, jo=-0.3)
    out += [snd(f"Flight to {k}", "cue", c[k] + d, "whoosh", under=20) for k, d in fl.items()]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("# CREDITS · Gyan #13 Part 2\n\nSound effects (all CC0 1.0), from Freesound:\n\n" + "".join(f"- {k}: {m['name']} by {m['username']}: {m['url']}\n" for k, m in src.items() if any(o["file"] == f"sfx/{k}.mp3" for o in out))
                                                       + "\nVoice: Gemini text-to-speech, one request.\n")
    return out
