#!/usr/bin/env python3
"""Agyani Paheli #47 · Part 2 (Jawaab): the answer to "daaku aur gaadi mein dhuaan".

Answer (checked): the windscreen is laminated (glass + plastic film), so a kick cracks it but it holds; waiting
in a closed car with smoke is not safe; most side windows are tempered glass and shatter into small pieces when hit
hard with a pointed metal object near the corner. So: number 3, Bunty's idea.

Run:  python3 projects/agyani-paheli-47-part2/make_project.py            (Gemini voice)
      python3 projects/agyani-paheli-47-part2/make_project.py --voice espeak
"""
import json
import math
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "agyani-paheli-47-part2"
PART1 = json.load(open(os.path.join(ROOT, "projects", "agyani-paheli-47", "agyani-paheli-47.json")))

LINES = [
    ("NARRATOR", "Neta ji ki suni? Toh tum abhi bhi andar ho.", "नेता जी की सुनी? तो तुम अभी भी अंदर हो।"),
    ("NARRATOR", "Aage ka sheesha do parat ka hota hai.", "आगे का शीशा दो परत का होता है।"),
    ("NETA JI", "Arre! Ye toot kyun nahi raha?", "अरे! ये टूट क्यों नहीं रहा?"),
    ("NARRATOR", "Laat se sirf crack padta hai, sheesha girta nahi.", "लात से सिर्फ़ क्रैक पड़ता है, शीशा गिरता नहीं।"),
    ("NARRATOR", "Dadi ki suni? Band gaadi mein dhuaan subah ka intezaar nahi karta.", "दादी की सुनी? बंद गाड़ी में धुआँ सुबह का इंतज़ार नहीं करता।"),
    ("NARRATOR", "Sahi jawaab: number teen. Bunty ka.", "सही जवाब: नंबर तीन। बंटी का।"),
    ("NARRATOR", "Bagal ka sheesha ek jhatke mein chhote tukdon mein bikhar jaata hai.", "बगल का शीशा एक झटके में छोटे टुकड़ों में बिखर जाता है।"),
    ("NARRATOR", "Belt ka lohe wala hissa, sheeshe ke kone pe maaro.", "बेल्ट का लोहे वाला हिस्सा, शीशे के कोने पे मारो।"),
    ("BUNTY", "Papa, beech mein nahi, kone pe!", "पापा, बीच में नहीं, कोने पे!"),
    ("NARRATOR", "Sahi jawaab dene waalon ke naam pinned comment mein hain.", "सही जवाब देने वालों के नाम पिन्ड कमेंट में हैं।"),
    ("NARRATOR", "Aur Neta ji? Wo abhi bhi laat maar rahe hain.", "और नेता जी? वो अभी भी लात मार रहे हैं।"),
]
GEMINI_VOICES = {
    "NARRATOR": ["Puck", "Say in a fast, urgent, dramatic voice"],
    "NETA JI": ["Algenib", ""],
    "BUNTY": ["Leda", "Say quickly and excitedly, like a young boy shouting an idea"],
}
ESPEAK = {"NARRATOR": ["hi+m3", 170, 40], "NETA JI": ["hi+m1", 165, 30], "BUNTY": ["hi+f4", 180, 85]}


def main():
    chars = [c for c in PART1["characters"] if c["id"] in ("c_dadi", "c_bunty", "c_neta", "c_tum")]
    p = {
        "id": "p_agyani47b", "name": "Agyani Paheli #47 · Part 2 (Jawaab)", "created": "2026-12-17T00:00:00Z",
        "series": PART1["series"],
        "ideas": [{"title": "Answer to #47: which advice gets you out of the smoke-filled car", "feeling": "laugh",
                   "structure": "wrong answers fail on screen → right answer → tag", "pain": "everyone thinks kicking the windscreen works",
                   "sendTo": "the friend who sits in front", "hero": "Bunty", "twist": "Neta ji is still inside kicking", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Agyani Paheli #47 · Part 2 (Jawaab)", "limit": 45, "wps": 3.0,
                   "frame0": "Neta ji kicks the windscreen from inside the smoky car; it cracks but holds",
                   "feeling": "laugh", "hookText": "", "ending": "Family safe outside; Neta ji still inside kicking (callback to frame 0); mascot.",
                   "drift": "Commenter names replaced by 'pinned comment' (no real names given). No product plug.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": i == len(LINES) - 1, "beatAfter": 0.8 if i == len(LINES) - 1 else 1.3 if sp == "BUNTY" else 0, "gap": ""}
                             for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": chars,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES, "placeholderVoices": ESPEAK},
        "shots": [], "sounds": [],
        "post": {"title": "Neta ji ki suni? Toh abhi bhi andar ho", "description": "Agyani Paheli #47 ka jawaab. #paheli #carsafety #shorts",
                 "hashtags": "#paheli #carsafety #hindishorts #shorts", "ask": "Us dost ko bhejo jo kehta tha laat maaro", "coverTime": 1.0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    json.dump(p, open(tmp, "w"), ensure_ascii=False)
    engine = "placeholder_voice.py" if "--voice" in sys.argv and sys.argv[sys.argv.index("--voice") + 1] == "espeak" else "gemini_voice.py"
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
    p = json.load(open(tmp))
    clock = p["voice"]["clock"]
    tokens = [(li, wi) for li, l in enumerate(p["script"]["lines"]) for wi, _ in enumerate(l["text"].split())]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731
    end_t = clock[-1]["end"]

    SEAT = {"c_bunty": (-0.75, -252), "c_dadi": (-0.385, -150), "c_neta": (0.115, -99), "c_tum": (0.5, -71)}

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    def family(expr="scared", only=None, **over):
        out = []
        for cid in ["c_bunty", "c_dadi", "c_neta", "c_tum"]:
            if only and cid not in only:
                continue
            x, y = SEAT[cid]
            d = sc(cid, x=x, y=y, expr=expr, view="side" if cid == "c_tum" else "front", facing=1)
            d.update(over.get(cid, {}))
            out.append(d)
        return out

    shots = []

    def shot(line, word, place, angle, move, chars=(), offset=0, **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="night")
        s.update(kw)
        shots.append(s)

    L = lambda li, wi, sl, sw, extra=0.0: round(at(li, wi) - at(sl, sw) + extra, 2)  # noqa: E731
    TUMX = 0.5 * 520
    # frame 0: Neta ji's kick lands, the windscreen cracks but holds
    shot(0, 0, "dash", "pov", "push-in", [], smoke=True, fx={"kick": 0.35}, action="Neta ji kicks: crack, no break", visual="neta suni andar")
    shot(1, 0, "carside", "macro", "push-in", [], prop=dict(kind="laminated", text="", noHand=True), action="cross-section: 2 layers of glass + plastic",
         visual="aage sheesha parat")
    shot(2, 0, "carside", "closeup", "push-in", family("scared", c_neta={"expr": "angry", "arm": "head"}), focus="c_neta", smoke=True,
         tumX=TUMX, cracked=True, action="Neta ji: why won't it break?", visual="arre toot")
    shot(3, 0, "dash", "pov", "drift", [], smoke=True, cracked=True, fx={"kick": L(3, 0, 3, 0, 0.4), "grip": 0.0},
         action="second kick: only more cracks", visual="laat crack girta")
    shot(4, 0, "village", "wide", "pan-right", family("scared", c_dadi={"duckAt": -5}, c_bunty={"duckAt": -5}), car=True, carX=150,
         smoke=True, dog=True, dogX=650, hay=True, hayX=-760, fireLevel=0.5, tumX=TUMX, camX=60, action="the night drags on, smoke keeps rising",
         visual="dadi band gaadi dhuaan subah intezaar")
    shot(5, 0, "carside", "medium", "push-in", family("thinking"), smoke=True, zoom=0.8, tumX=TUMX, cracked=True, action="answer: 3",
         visual="sahi jawaab number teen")
    shot(5, 4, "carside", "closeup", "push-in", family("happy", c_bunty={"expr": "happy", "arm": "wave"}), focus="c_bunty", smoke=True,
         tumX=TUMX, cracked=True, action="Bunty was right", visual="bunty")
    shot(6, 0, "carside", "macro", "drift", [], prop=dict(kind="cornerhit", text="", noHand=True), action="tempered side glass crumbles into cubes",
         visual="bagal sheesha jhatke chhote tukdon bikhar")
    shot(7, 0, "carside", "macro", "push-in", [sc("c_tum")], prop=dict(kind="buckle", text=""), action="the metal tongue of the belt",
         visual="belt lohe hissa kone maaro")
    shot(8, 0, "carside", "closeup", "push-in", family("happy", c_bunty={"expr": "happy", "arm": "point"}), focus="c_bunty", smoke=True,
         tumX=TUMX, cracked=True, action="Bunty: the corner!", visual="papa beech kone")
    shot(8, 5, "carside", "medium", "drift", family("scared", c_tum={"expr": "angry", "arm": "knock", "held": "buckle"}), focus="c_tum",
         smoke=True, tumX=TUMX, cracked=True, fx={"shatter": 0.3, "shake": 0.3}, offset=0.1, action="Papa hits the corner: the side glass bursts",
         visual="")
    out_x = {"c_bunty": -1.0, "c_dadi": -0.62, "c_tum": 1.05}
    outside = [sc(c, x=x, expr="happy", view="three", facing=1 if x < 0 else -1, front=True) for c, x in out_x.items()]
    shot(9, 0, "village", "wide", "drift", outside + family("angry", only=["c_neta"], c_neta={"arm": "knock"}), car=True, carX=0,
         smoke=True, zoom=0.72, camX=0, cracked=True, fx={"shatter": -5}, action="family out, coughing, safe",
         visual="sahi jawaab naam pinned comment")
    shot(10, 0, "carside", "closeup", "push-in", family("angry", only=["c_neta"], c_neta={"arm": "knock"}), focus="c_neta", smoke=True,
         cracked=True, fx={"shatter": -5}, action="Neta ji alone inside", visual="aur neta")
    shot(10, 4, "village", "wide", "pull-out", outside + family("angry", only=["c_neta"], c_neta={"arm": "knock"}), car=True, carX=0, smoke=True,
         zoom=0.72, camX=0, cracked=True, fx={"shatter": -5, "shake": 0.2}, action="pull back: still kicking", visual="abhi laat maar rahe")
    shot(10, 9, "mascot", "medium", "drift", [], offset=round(end_t - at(10, 9) + 0.9, 2), action="series sting", visual="")

    teen = at(5, 3)
    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 2.2, 2)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan ChorDas · Part 2", tagIcon="bulb", mascot="bulb",  # series = the name on the end card
        objective=dict(text="SABKO GAADI SE BAAHAR NIKAALO", **{"from": 0.0}),
        meter=dict(label="DHUAAN", keys=[[0, 75], [at(5, 0), 85], [at(8, 5) + 0.4, 85], [at(8, 5) + 1.6, 40], [at(9, 0), 20], [end_t + 3, 20]]),
        options=[dict(n=1, text="AAGE KA SHEESHA", at=0.0, mark=dict(at=round(at(3, 7), 2), ok=False)),
                 dict(n=2, text="SUBAH TAK RUKO", at=0.0, mark=dict(at=round(at(4, 9), 2), ok=False)),
                 dict(n=3, text="BELT SE BAGAL KA SHEESHA", at=0.0, mark=dict(at=round(teen, 2), ok=True), hi=[[teen, at(6, 0)]])],
        cards=[dict(lines=["PART 2:", "JAWAAB"], accent="#7ee08a", **{"from": 0.0}, to=1.6, y=380, size=90),
               dict(lines=["CRACK HUA,", "TOOTA NAHI!"], accent="#ff4d4d", **{"from": round(at(3, 3), 2)}, to=round(at(4, 0), 2), y=380, size=80),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": round(teen, 2)}, to=round(at(6, 0), 2), y=380, size=90),
               dict(lines=["KONE PE MAARO"], accent="#ffd23f", **{"from": round(at(7, 7), 2)}, to=round(at(8, 0), 2), y=380, size=86),
               dict(lines=["NAAM:", "PINNED COMMENT"], accent="#7ee08a", **{"from": round(at(9, 0), 2)}, to=round(at(10, 0), 2), y=380, size=80)],
    )
    # Real CC0 recordings from Freesound (sfx/sources.json, CREDITS.md). Times are absolute seconds.
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def snd(sid, name, kind, at_s, key, until="", **kw):
        m = src[key]
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(at_s, 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    mascot_at = end_t + 0.9
    p["sounds"] = [
        snd("a_night", "Village night ambience (crickets)", "ambience", 0, "night", gain=-10),
        snd("a_kick1", "Kick hits the windscreen (frame 0)", "cue", 0.35, "kick_glass", start=0.4),
        snd("a_kick2", "Second kick, more cracks", "cue", at(3, 0) + 0.4, "kick_glass", start=0.4),
        snd("a_break", "Side window bursts", "cue", at(8, 5) + 0.1 + 0.3, "window_break", gain=-6),
        snd("a_sting", "Mascot sting", "gag", mascot_at + 0.1, "sting", gain=-4),
    ]
    credits = ["# CREDITS · Agyani Paheli #47 · Part 2", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech (render/gemini_voice.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s")


if __name__ == "__main__":
    main()
