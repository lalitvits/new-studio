#!/usr/bin/env python3
"""Gyan #6 · Part 2 (Jawaab): the answer to "Cooler mein aaya current!".

Answer: 3, Mummy. Grabbing the person passes the current into you too; water on the floor and a wet shirt do not stop it;
the safe way: cut the power first (main switch / MCB), then separate the person with something dry and non-conducting
(a wooden stick), then call for medical help.
Nobody answered right in the comments, so this Part 2 dares the viewers to answer first next time (no shoutout).

Run:  python3 projects/gyan-06-part2/make_project.py              (Gemini voice: ONE request, cached)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-06-part2"
G6 = json.load(open(os.path.join(ROOT, "projects", "gyan-06", "gyan-06.json")))

LINES = [
    ("NARRATOR", "Haath pakad kar kheenchne wale ki suni? Galat! Current Papa mein bhi aa jaata hai, aur dono chipak jaate!",
     "हाथ पकड़ कर खींचने वाले की सुनी? गलत! करंट पापा में भी आ जाता है, और दोनों चिपक जाते हैं!"),
    ("PAPA", "Arre baap re! Mujhe bhi current lag gaya, bachao!", "अरे बाप रे! मुझे भी करंट लग गया, बचाओ!"),
    ("NARRATOR", "Chachi ki suni? Rubber chappal aur shirt par bharosa mat karo, geeli farsh current ko nahi rokti.",
     "चाची की सुनी? रबर की चप्पल और शर्ट पर भरोसा मत करो, गीली फ़र्श करंट को नहीं रोकती।"),
    ("NARRATOR", "Sahi jawaab: number teen. Mummy ka.", "सही जवाब: नंबर तीन। मम्मी का।"),
    ("MUMMY", "Pehle main switch ya MCB giraao, phir sookhe lakdi ke dande se Chhotu ko cooler se alag karo!",
     "पहले मेन स्विच या एम सी बी गिराओ, फिर सूखे लकड़ी के डंडे से छोटू को कूलर से अलग करो!"),
    ("NARRATOR", "Ab current band. Phir doctor ko call karo.", "अब करंट बंद। फिर डॉक्टर को कॉल करो।"),
    ("NARRATOR", "Is baar kisi ne sahi jawaab nahi diya! Agli paheli mein sabse pehle tum jawaab dena!",
     "इस बार किसी ने सही जवाब नहीं दिया! अगली पहेली में सबसे पहले तुम जवाब देना!"),
    ("NARRATOR", "Aur Chhotu? Wo ab sirf sookhe pair cooler chalata hai.", "और छोटू? वो अब सिर्फ़ सूखे पैर कूलर चलाता है।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PAPA": ["Algenib", ""], "MUMMY": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.92},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.92}},
    "style": "Aman tells the answer like a lively, confident quiz host; his line that starts with Arre is a shocked, whiny dad who just got a shock. "
             "Riya's line is a firm, calm, commanding mother.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PAPA": ["hi+m1", 165, 30], "MUMMY": ["hi+f3", 172, 62]}
CAPTION = ("Cooler se chipke Chhotu ko kaise bachayein? Jawaab yahan hai! ⚡🛑\n\n"
           "❌ 1. Haath pakad kar kheenchna: current Papa mein bhi aa jaata hai, dono chipak jaate hain.\n"
           "❌ 2. Rubber chappal + shirt se kheenchna: geeli farsh aur geeli shirt current ko nahi rokte.\n"
           "✅ 3. Pehle main switch / MCB band karo, phir sookhi lakdi se alag karo, phir doctor ko call karo.\n\n"
           "Is baar kisi ne sahi jawaab nahi diya 😮 Agli paheli mein sabse pehle tum jawaab dena!")


def main():
    p = {
        "id": "p_gyan06b", "name": "Gyan #6 · Part 2 (Jawaab)", "created": "2026-12-23T00:00:00Z",
        "series": G6["series"],
        "ideas": [{"title": "Answer to Gyan #6: pull his hand, chappal + shirt, or MCB + dry stick", "feeling": "laugh",
                   "structure": "wrong answers fail on screen → right answer → dare → tag", "pain": "every home runs a cooler in summer",
                   "sendTo": "family and friends", "hero": "Mummy", "twist": "Chhotu only runs the cooler with dry feet now", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #6 · Part 2 (Jawaab)", "limit": 45, "wps": 3.0,
                   "frame0": "Chhotu stuck to the cooler, blue sparks, Papa running in to grab him",
                   "feeling": "laugh", "hookText": "", "ending": "Dry floor, Chhotu with dry feet at the cooler (callback), new end card, loop.",
                   "drift": "Same set and locked cast as Gyan #6. Nobody answered right: a dare card instead of a shoutout. Shock shown cartoon-style.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": i == len(LINES) - 1, "beatAfter": 0, "gap": ""}
                             for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": G6["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Cooler mein current? Jawaab!", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 3. #gyan #electricsafety #shorts", "hashtags": "#gyan #electricsafety #summersafety #survivaltips #reels",
                 "ask": "Ye video apni family aur doston ko bhejo, garmi mein ye kisi ke saath bhi ho sakta hai!", "coverTime": 0},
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

    def W(line, w, nth=0):  # index of the nth word in `line` that starts with `w`
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d


    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="coolerroom", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day")
        s.update(kw)
        shots.append(s)

    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731
    CH = lambda **kw: sc("c_chhotu", **dict(dict(x=0.55, facing=1, expr="shocked", arm="point", electro=True), **kw))  # noqa: E731
    live = dict(shockmeter=True)
    pa = W(0, "Papa")
    # 1 frame 0: Chhotu stuck, sparks; Papa runs in to grab him
    shot(0, 0, "low", "drift", [sc("c_papa", x=-0.6, facing=1, expr="angry", arm="point", enterFrom=-1), CH()], **live, tilt=-4,
         path=[dict(x=-100, y=-560, z=1.0), dict(at=0.3, x=60, y=-540, z=1.1, dur=1.5)], action="Chhotu stuck; Papa runs to grab him", visual="haath pakad kheench")
    # 2 at "Papa": the current jumps into Papa too, both shaking
    shot(0, pa, "closeup", "drift", [sc("c_papa", x=0.05, facing=1, expr="shocked", arm="point", electro=True), CH(x=0.75)], **live,
         fx={"shake": 0.05, "punch": 0.05}, path=[dict(x=330, y=-560, z=1.5), dict(at=0.1, x=380, y=-560, z=1.7, dur=2.0)],
         action="current jumps into Papa, both stuck", visual="current papa mein bhi dono chipak")
    # 3 Papa: "Arre! I got current too!"
    shot(1, 0, "closeup", "dolly-in", [sc("c_papa", x=0.05, facing=1, expr="shocked", arm="head", electro=True)], **live,
         path=[dict(x=100, y=-600, z=1.6), dict(at=0.1, z=1.9, dur=1.4)], action="Papa: Arre!", visual="arre mujhe bhi current")
    # 4 Chachi (Part 1 idea): rubber chappal + shirt
    shot(2, 0, "closeup", "dolly-in", [sc("c_chachi", x=-1.2, facing=1, expr="scared", arm="point")], focus="c_chachi", **live,
         action="Chachi: rubber chappal + shirt", visual="chachi rubber chappal shirt")
    shot(2, W(2, "Rubber"), "macro", "push-in", [], prop=dict(kind="chappal", text="", noHand=True), **live, action="chappal + shirt", visual="rubber chappal shirt")
    # 5 wet floor + current: water carries it to the cord
    shot(2, W(2, "geeli"), "macro", "push-in", [], prop=dict(kind="waterplug", text="", noHand=True), **live, action="wet floor carries the current", visual="geeli farsh shirt current nahi rokte")
    # 6 the answer: Mummy calm
    teen = W(3, "teen")
    shot(3, teen, "reaction", "push-in", [sc("c_mummy", x=-1.3, facing=1, expr="happy"), sc("c_tum", x=-0.6, facing=1, expr="scared")], focus="c_mummy", **live,
         action="Mummy calm; 3 gets the tick", visual="sahi jawaab teen mummy")
    # 7 Mummy to the MCB: the lever falls on "giraao"
    gir, lak = W(4, "giraao"), W(4, "lakdi")
    shot(4, 0, "medium", "drift", [sc("c_mummy", x=-1.7, facing=-1, expr="angry", arm="point")], **live, fx={"mcb": rel(4, gir, 4, 0) + 0.1},
         path=[dict(x=-800, y=-640, z=1.3), dict(at=0.2, x=-1200, y=-950, z=2.0, dur=0.7)], action="Mummy at the MCB board: lever down",
         visual="main switch mcb giraao")
    # 8 current off: the dry broom; Mummy lifts it, Chhotu freed
    shot(4, lak, "medium", "drift", [sc("c_mummy", x=-0.1, facing=1, expr="neutral", arm="point"), sc("c_chhotu", x=0.6, facing=-1, expr="scared", arm="head")],
         fx={"mcb": 0}, path=[dict(x=-300, y=-560, z=1.0), dict(at=0.2, x=60, y=-540, z=1.05, dur=1.5)], action="dry stick separates Chhotu from the cooler",
         visual="sookhe lakdi dande alag")
    # 9 safe: family around Chhotu, doctor call
    shot(5, 0, "wide", "drift", [sc("c_mummy", x=-0.6, facing=1, expr="happy", arm="phone"), sc("c_papa", x=-1.4, facing=1, expr="scared"),
                                 sc("c_chachi", x=-2.0, facing=1, expr="scared"), sc("c_chhotu", x=0.55, facing=-1, expr="sad", arm="down")], fx={"mcb": 0},
         path=[dict(x=-500, y=-600, z=0.72), dict(at=0.3, x=-420, y=-600, z=0.78, dur=2.5)], action="current off; call the doctor", visual="current band surakshit doctor")
    # 10 dare
    shot(6, 0, "reaction", "orbit", [sc("c_tum", x=-0.3, facing=1, expr="thinking", arm="head")], fx={"mcb": 0}, zoom=0.9,
         action="dare card: nobody answered right", visual="kisi sahi jawaab nahi agli paheli tum")
    # 11 punchline: dry floor, Chhotu with dry feet at the cooler
    shot(7, 0, "medium", "drift", [sc("c_chhotu", x=0.3, facing=1, expr="smug", arm="point")], fx={"mcb": 0}, wet=0,
         path=[dict(x=150, y=-420, z=1.3), dict(at=0.2, x=200, y=-420, z=1.5, dur=2.0)], action="dry floor, Chhotu with dry feet", visual="chhotu sookhe pair cooler")
    last = len(words[7]) - 1
    card_off = round(end_t - at(7, last) + 0.6, 2)
    shot(7, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=7, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(7, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    t3 = at(3, teen)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #6 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="CHHOTU KO CURRENT SE BACHAO", **{"from": 0.0}),
        meter=dict(label="SHOCK", keys=[[0, 90], [at(3, 0), 90], [at(4, gir), 90], [at(4, gir) + 0.4, 10], [at(5, 0) + 1.5, 0], [loop_at - 0.01, 0], [loop_at, 90], [loop_at + 5, 90]]),
        options=[dict(n=1, text="HAATH PAKAD KAR KHEENCHO", at=0.0, mark=dict(at=round(at(1, 0) + 0.5, 2), ok=False)),
                 dict(n=2, text="CHAPPAL PEHEN KAR SHIRT KHEENCHO", at=0.0, mark=dict(at=round(at(2, W(2, "nahi")), 2), ok=False)),
                 dict(n=3, text="MCB BAND + LAKDI SE HATAO", at=0.0, hi=[[t3, t3 + 1.2]], mark=dict(at=round(t3, 2), ok=True))],
        cards=[dict(lines=["PART 2:", "JAWAAB"], accent="#7ee08a", **{"from": 0.0}, to=1.4, y=380, size=90),
               dict(lines=["PAPA BHI", "CHIPAK GAYE!"], accent="#ff4d4d", **{"from": round(at(0, pa), 2)}, to=round(at(2, 0), 2), y=380, size=80),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": round(t3, 2)}, to=round(at(4, 0), 2), y=380, size=90),
               dict(lines=["PEHLE CURRENT BAND!"], accent="#7ad7ff", **{"from": round(at(4, 0), 2)}, to=round(at(4, lak), 2), y=380, size=76),
               dict(lines=["KISI NE SAHI JAWAAB", "NAHI DIYA!", "AGLI BAAR TUM?"], accent="#ffd23f", **{"from": round(at(6, 0), 2)}, to=round(at(7, 0), 2), y=380, size=64)],
    )
    p["sounds"] = sounds(at, W, end_t, at(7, last) + card_off, gir)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t, card_t, gir):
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

    mcb_t = at(4, gir) + 0.1
    out = [
        snd("a_buzz", "Current buzzing until the MCB falls", "ambience", 0, "spark", until=mcb_t, under=14),
        snd("a_zap", "Current jumps into Papa", "cue", at(0, W(0, "Papa")) - 0.1, "spark", until=at(0, W(0, "Papa")) + 1.5, under=6),
        snd("a_splash", "Wet floor", "cue", at(2, W(2, "geeli")), "splash", under=14),
        snd("a_mcb", "MCB lever falls", "cue", mcb_t, "click", gain=-1),
        snd("a_drone", "Low tension drone", "ambience", 0, "drone", until=card_t + 0.35, under=20),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #6 · Part 2 (Jawaab)", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
