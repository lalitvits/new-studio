"""Gyan #15: word cues for scene.js, HUD and sounds (called by make_project.py). The video ends on the picture of frame 0: no end card."""
import json
import os
import re
import subprocess
import sys

# start and end of each line in gyan-15.wav (from the voice step)
CLIPS = [(0.27, 5.57), (5.83, 9.96), (10.28, 12.28), (12.53, 17.77), (18.08, 23.11), (23.44, 30.09), (30.5, 33.97), (34.32, 39.78)]  # the last clip has 0.6 s of breath after "kyunki": cut, or the replay has a gap
HEARD = {(5, 7): 27.1, (5, 8): 27.55, (5, 9): 27.85, (5, 10): 28.1, (5, 11): 28.45, (5, 12): 28.75, (7, 18): 39.4}  # by loudness, where Whisper skipped words


def build(p, tmp, HERE, NAME):
    path = os.path.join(HERE, "words.json")
    if os.path.exists(path):  # real word times from the Word clock action
        sys.path.insert(0, os.path.join(HERE, "..", "..", "render"))
        import align_words
        p["voice"]["clock"], p["voice"]["heard"] = align_words.align(p, json.load(open(path)))
        p["voice"]["source"] = "whisper"
        i = 0  # Whisper pulls a line's first word into the pause before it: hold every line inside its own clip
        for li, (l, (x, y)) in enumerate(zip(p["script"]["lines"], CLIPS)):
            n = len(l["text"].split()); q = p["voice"]["clock"][i:i + n]; q[0]["t"] = x; i += n
            for (a, b), t in HEARD.items():
                if a == li:
                    q[b]["t"] = t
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

    end = clock[-1]["end"] + 0.04
    a = dict(kaale=W(0, "kaale"), sar=W(0, "sar"), khade=W(0, "khade"), zzz=at(1, 0), agle=W(1, "agle"), bijli=W(1, "bijli"),
             ruko=at(2, 0), follow=W(2, "follow"),
             b=at(3, 0), saamne=W(3, "Saamne"), pakki=W(3, "pakki"), bach=W(3, "bach"),
             n=at(4, 0), band=W(4, "Band"), sheeshe=W(4, "sheeshe"), andar=W(4, "andar"), d=at(5, 0), car=W(5, "Car"), seedhe=W(5, "Seedhe"), let_=W(5, "let"), height=W(5, "height"),
             aas=at(6, 0), tum=W(6, "tum"), q1=W(6, "1"), q2=W(6, "2"), q3=W(6, "3"), cm=at(7, 0), aur=W(7, "Aur"), kyunki=W(7, "kyunki"), end=end)
    c = {k: round(v, 2) for k, v in a.items()}
    p["series"]["cues"] = c
    p["shots"] = [dict(id="s1", trigger=dict(line=0, word=0), offset=0, place="world3d", angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""),
                       sign="", signX=-0.48, action="one unbroken flight, see scene.js", visual="", fg="", bg="", light="day")]
    p["voice"]["audioDuration"] = c["end"]
    T = lambda t, to: dict(at=round(t, 2), to=to)  # noqa: E731
    hi = lambda x, y: [[c[x], y]]  # noqa: E731
    card = lambda lines, f, to, **k: dict(lines=lines, **{"from": round(f, 2)}, to=round(to, 2), **k)  # noqa: E731
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #15", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", ask="COMMENT KARO: 1, 2 YA 3!", seamless=True, loopAt=round(c["end"] - 0.3, 2),
        phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": c["b"]})],
        objective=dict(text="BIJLI GIRNE SE BACHO"),
        meter=dict(label="STATIC", targets=[T(0, 55), T(c["zzz"], 62), T(c["b"], 70), T(c["n"], 80), T(c["d"], 92), T(c["aas"], 98)]),
        options=[dict(n=1, text="KHULI CEMENT CHHATRI", at=c["b"], hi=hi("q1", c["q2"])), dict(n=2, text="BAND CAR MEIN BAITHO", at=c["n"], hi=hi("q2", c["q3"])),
                 dict(n=3, text="GHAAS PAR FLAT LET JAO", at=c["d"], hi=hi("q3", c["q3"] + 0.45))],
        cards=[card(["BAAL KHADE =", "BIJLI GIRNE WALI HAI!"], -1, c["agle"], accent="#ff4d4d", y=385, size=80),
               card(["SIRF 5 SECOND!"], c["agle"], c["ruko"], accent="#ffd23f", y=370, size=112),
               card(["OPTION SUNNE SE PEHLE"], c["ruko"], c["b"], accent="#7ee08a", y=350, size=84),
               card(["TUM"], c["tum"], c["q1"], accent="#ffd23f", arrow=True, y=350, size=120),
               card(["1, 2 YA 3?"], c["q1"], c["cm"], accent="#ffd23f", pulse=True, y=380, size=140),
               card(["COMMENT KARO", "1, 2 YA 3"], c["cm"], c["end"] - 0.3, accent="#7ee08a", arrow=True, pulse=True, y=400, size=112)],
        followCta={"from": c["ruko"] + 0.25, "y": 560, "tapAt": c["follow"] + 0.25, "to": c["b"]},
    )
    p["sounds"] = sounds(HERE, NAME, c)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words ({p['voice']['source']}), total {c['end']}s, {len(p['sounds'])} sounds\n{c}")


def sounds(HERE, NAME, c):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-stream_loop", "5", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
    vl, past, E = lufs(os.path.join(HERE, NAME + ".wav")), c["end"] + 2, c["end"]  # `past` the end = cut hard, no fade: the replay carries on

    def snd(name, kind, t, key, until="", under=10, **kw):
        m = src[key]
        return dict(dict(id="a_" + re.sub(r"\W+", "_", name.lower()), name=name, kind=kind, shot=0, offset=round(max(0, t), 2), source=f"Freesound: {m['name']} by {m['username']}",
                         licence="CC0", url=m["url"], until=until if until == "" else round(until, 2), file=f"sfx/{key}.mp3",
                         gain=round(vl - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1)), **kw)
    out = [
        snd("Static buzz all through", "ambience", 0, "spark", past, 21), snd("Rain", "ambience", 0, "rain", past, 24), snd("Low tension drone", "ambience", 0, "drone", past, 21),
        snd("Thunder rolls on from the end", "cue", 0, "thunder", c["kaale"] + 0.6, 12, start=0.32),
        snd("Static crackles loud", "cue", c["zzz"], "spark", c["agle"], 11), snd("Bolt far away", "cue", c["bijli"], "thunder", c["ruko"] + 0.5, 12),
        snd("Ruko hit", "cue", c["ruko"], "thud", under=11), snd("Follow tap", "cue", c["follow"] + 0.3, "click", under=8),
        snd("Sky splits", "cue", c["aas"], "thunder", c["tum"] + 0.6, 8), snd("Countdown", "cue", c["q1"], "tick", c["aur"], 14),
        snd("Bolt at the end, into the start", "cue", E - 0.32, "thunder", past, 7),
    ]
    out += [snd(f"Flight {i + 1}", "cue", c[k] - 0.2, "whoosh", under=19) for i, k in enumerate(["sar", "agle", "ruko", "b", "saamne", "pakki", "n", "band", "sheeshe", "d", "seedhe", "tum", "q1", "q2", "q3"])]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("# CREDITS · Gyan #15\n\nSound effects (all CC0 1.0), from Freesound:\n\n" + "".join(f"- {k}: {m['name']} by {m['username']}: {m['url']}\n" for k, m in src.items())
                                                       + "\nVoice: Gemini text-to-speech, one request.\n")
    return out
