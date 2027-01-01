"""Gyan #14 Part 2: word cues for scene.js, HUD and sounds (called by make_project.py). The video ends in the steam right before the picture of frame 0."""
import json
import os
import re
import subprocess
import sys

# start and end of each line in gyan-14-part2.wav (measured silences)
CLIPS = [(0.27, 2.80), (3.15, 7.50), (7.85, 12.18), (12.59, 18.92), (19.27, 23.52), (23.89, 27.02), (27.71, 28.89), (29.40, 31.01), (31.85, 38.94)]
# words.json is Whisper on the first mix; line 9 was then slowed from 0.95 to 0.82 (same take), so its times are stretched here
SLOW = (31.85, 0.95 / 0.82)
FIX = {(6, 1): 28.12, (7, 2): 30.46, (8, 6): 33.46}  # Whisper put these into the pause before them (measured silences)


def build(p, tmp, HERE, NAME):
    sys.path.insert(0, os.path.join(HERE, "..", "..", "render"))
    import align_words
    heard = json.load(open(os.path.join(HERE, "words.json")))
    f = lambda x: round(SLOW[0] + (x - SLOW[0]) * SLOW[1], 3) if x > SLOW[0] else x  # noqa: E731
    heard["words"] = [dict(w, start=f(w["start"]), end=f(w["end"])) for w in heard["words"]]
    p["voice"]["clock"], p["voice"]["heard"] = align_words.align(p, heard)
    p["voice"]["source"] = "whisper"
    i = 0
    for li, (l, (x, y)) in enumerate(zip(p["script"]["lines"], CLIPS)):  # hold every line inside its own clip
        n = len(l["text"].split()); q = p["voice"]["clock"][i:i + n]; q[0]["t"] = x; i += n
        for k in range(1, n):
            q[k]["t"] = round(min(max(FIX.get((li, k), q[k]["t"]), q[k - 1]["t"] + 0.09), y - 0.09 * (n - k)), 3)
        for k in range(n):
            q[k]["end"] = round(q[k + 1]["t"] - 0.01 if k + 1 < n else y, 3)
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda li, wi: clock[tokens.index((li, wi))]["t"]  # noqa: E731

    def W(li, w, nth=0):
        return at(li, [i for i, x in enumerate(words[li]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth])

    a = dict(jaam=W(0, "jaam"), dekho=W(0, "Dekho"),
             l2=at(1, 0), chimte=W(1, "chimte"), seeti2=W(1, "seeti"), uthao=W(1, "uthao"), galat2=W(1, "Galat"), daal2=W(1, "daal"), seedha2=W(1, "seedha"), haath=W(1, "haath"), chehre=W(1, "chehre"),
             l3=at(2, 0), sink=W(2, "sink"), thanda3=W(2, "thanda"), galat3=W(2, "Galat"), phatne=W(2, "Phatne"), aur3=W(2, "aur"), seene=W(2, "seene"),
             l4=at(3, 0), number4=W(3, "number"), gas=W(3, "Gas"), chhoona=W(3, "chhoona"), mat=W(3, "mat"), seedha4=W(3, "seedha"), baahar=W(3, "baahar"),
             l5=at(4, 0), band5=W(4, "band"), thanda5=W(4, "thanda"), pressure=W(4, "pressure"), girega=W(4, "girega"),
             l6=at(5, 0), tak=W(5, "tak"), dhakkan=W(5, "dhakkan"), mat6=W(5, "mat"),
             l7=at(6, 0), bach7=W(6, "bach"), l8=at(7, 0), chhodo=W(7, "chhodo"), tu=W(7, "tu"), gaya=W(7, "gaya"),
             l9=at(8, 0), follow=W(8, "follow"), video=W(8, "Ye"), khud=W(8, "khud"), dost=W(8, "dost"), aur9=W(8, "Aur"), seeti9=W(8, "seeti"), nali=W(8, "nali"), check=W(8, "check"), warna=W(8, "warna"), end=clock[-1]["end"] + 0.06)
    c = {k: round(v, 2) for k, v in a.items()}
    p["series"]["cues"] = c
    p["shots"] = [dict(id="s1", trigger=dict(line=0, word=0), offset=0, place="world3d", angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""),
                       sign="", signX=-0.48, action="one flight, see scene.js", visual="", fg="", bg="", light="day")]
    p["voice"]["audioDuration"] = c["end"]
    T = lambda t, to: dict(at=round(t, 2), to=to)  # noqa: E731
    card = lambda lines, f, to, **k: dict(lines=lines, **{"from": round(f, 2)}, to=round(to, 2), **k)  # noqa: E731
    red, green, yel = "#ff4d4d", "#7ee08a", "#ffd23f"
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #14 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", ask="", seamless=True, loopAt=round(c["end"] - 0.3, 2),
        phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": c["dekho"]}), dict(phase="REVEAL_CORRECT", **{"from": c["l4"]}),
                dict(phase="EXTRA_TIP", **{"from": c["l5"]}), dict(phase="CTA", **{"from": c["l9"]}), dict(phase="HOOK", **{"from": c["video"]})],
        objective=dict(text="SAHI JAWAAB KYA HAI?"),
        meter=dict(label="PRESSURE", targets=[T(0, 80), T(c["galat2"], 90), T(c["galat3"], 99), T(c["gas"], 85), T(c["band5"], 70), T(c["pressure"], 40), T(c["girega"], 12), T(c["tak"], 0)]),
        options=[dict(n=1, text="CHIMTE SE SEETI UTHAO", hi=[[c["l2"], c["galat2"]]], mark=dict(at=c["galat2"], ok=False)),
                 dict(n=2, text="CHHUO MAT, BAAHAR BHAAGO", hi=[], mark=dict(at=c["number4"], ok=True)),
                 dict(n=3, text="SINK MEIN THANDA PAANI", hi=[[c["l3"], c["galat3"]]], mark=dict(at=c["galat3"], ok=False))],
        cards=[card(["COOKER KI SEETI", "JAAM HO GAYI!"], -1, c["l2"], accent=red, y=385, size=92),
               card(["SEETI UTHAO? GALAT!"], c["galat2"], c["l3"] - 0.1, accent=red, y=365, size=88),
               card(["THANDA PAANI? GALAT!"], c["galat3"], c["l4"] - 0.05, accent=red, y=365, size=84),
               card(["SAHI JAWAAB: 2"], c["number4"], c["gas"] - 0.1, accent=green, y=365, size=104),
               card(["GAS BAND? CHECK!"], c["gas"], c["chhoona"] - 0.1, accent=green, y=365, size=96),
               card(["CHHOONA MAT"], c["chhoona"], c["seedha4"] - 0.05, accent=red, y=365, size=112),
               card(["KITCHEN SE BAAHAR!"], c["seedha4"], c["l5"], accent=green, y=365, size=92),
               card(["PRESSURE", "APNE AAP GIREGA"], c["thanda5"], c["l6"], accent=green, y=385, size=92),
               card(["POORA THANDA HONE DO"], c["l6"], c["dhakkan"] - 0.08, accent=yel, y=365, size=80),
               card(["DHAKKAN MAT KHOLNA!"], c["dhakkan"], c["l7"] - 0.25, accent=red, y=365, size=84),
               card(["FOLLOW KARO!"], c["l9"], c["video"], accent=green, y=345, size=106),
               card(["US DOST KO BHEJO"], c["video"], c["aur9"], accent=yel, y=345, size=92),
               card(["SEETI KI NALI", "CHECK KARO!"], c["nali"] - 0.15, c["end"] - 0.35, accent=green, y=385, size=100)],
        followCta={"y": 615, "tapAt": c["follow"] + 0.35, "to": round(c["video"] - 0.02, 2)},
    )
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
    GE = c["galat2"] - 0.04
    out = [
        snd("Steam hisses at the lid", "cue", 0, "jet", c["dekho"], 12), snd("Lid rattles", "cue", 0, "rattle", c["l2"], 15), snd("Cooker hissing", "ambience", 0, "steam", c["band5"], 18), snd("Low tension drone", "ambience", 0, "drone", c["l4"], 21),
        snd("Tongs touch the whistle", "cue", c["seeti2"] + 0.12, "click", under=12), snd("Wrong 1: thud", "cue", c["galat2"], "thud", under=10), snd("Steam shoots out", "cue", GE, "jet", c["l3"] - 0.1, 8), snd("Whistle flies off", "cue", GE + 0.02, "clank", GE + 0.9, 11),
        snd("Daal lands", "cue", c["haath"], "thud", under=17),
        snd("Tap runs", "ambience", c["l3"] + 0.05, "tap", c["phatne"], 16), snd("Wrong 3: thud", "cue", c["galat3"], "thud", under=10), snd("The cooker shakes in his arms", "cue", c["phatne"] - 0.05, "rattle", c["l4"] - 0.05, 12), snd("Hiss at his chest", "cue", c["seene"] - 0.1, "jet", c["l4"] - 0.05, 13),
        snd("Right answer ding", "cue", c["number4"], "sting", under=9), snd("Knob: OFF", "cue", c["gas"] + 0.12, "click", under=9), snd("Hands off", "cue", c["mat"], "thud", under=15),
        snd("Cooker calms down", "ambience", c["band5"], "steam", c["girega"] + 0.3, 23),
        snd("Clock ticks", "cue", c["l6"] - 0.05, "tick", c["dhakkan"], 13), snd("Dadi stops his hand", "cue", c["mat6"], "thud", under=10),
        snd("Peeps round the door", "cue", c["l7"] - 0.25, "breath", c["l7"] - 0.03, 17), snd("Relief", "cue", c["gaya"] + 0.32, "breath", c["l9"] - 0.05, 14),
        snd("Follow tap", "cue", c["follow"] + 0.35, "click", under=9), snd("Kadhai sizzles", "ambience", c["video"], "steam", c["aur9"] + 0.3, 20),
        snd("Nali is clean", "cue", c["check"], "sting", under=11),
        snd("Steam comes back", "cue", c["warna"], "jet", past, 12), snd("Lid rattles again", "cue", E - 0.35, "rattle", past, 15),
    ]
    fl = dict(dekho=-0.2, l2=-0.1, seeti2=-0.15, haath=-0.1, l3=-0.2, phatne=-0.05, seene=-0.1, l4=-0.2, gas=-0.15, chhoona=-0.1, seedha4=-0.1, l5=0.0, l6=-0.1, dhakkan=-0.3, l7=-0.35, video=-0.15, seeti9=-0.25)
    out += [snd(f"Flight to {k}", "cue", c[k] + d, "whoosh", under=20) for k, d in fl.items()]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("# CREDITS · Gyan #14 Part 2\n\nSound effects (all CC0 1.0), from Freesound:\n\n" + "".join(f"- {k}: {m['name']} by {m['username']}: {m['url']}\n" for k, m in src.items() if any(o["file"] == f"sfx/{k}.mp3" for o in out))
                                                       + "\nVoice: Gemini text-to-speech, one request.\n")
    return out
