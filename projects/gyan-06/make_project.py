#!/usr/bin/env python3
"""Gyan #6 · Cooler mein aaya current! (Survival Paheli).

Answer (for Part 2): 3, Mummy. Grabbing the person passes the current into you too; water conducts and spreads the
current (and the danger); the safe way: cut the power first (main switch / MCB), then separate the person from the
appliance with something dry and non-conducting, like a wooden stick. Then call for medical help.

Run:  python3 projects/gyan-06/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-06/make_project.py --voice espeak
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-06"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))  # Tum, Chhotu, Papa, Mummy (locked) + Chachi (new, locked)

LINES = [
    ("NARRATOR", "Garmi ki dopahar mein Chhotu geeli farsh par nange pair cooler chalaane gaya, aur jaise hi usne cooler ko chhua, usko tez electric shock lag gaya!",
     "गर्मी की दोपहर में छोटू गीली फ़र्श पर नंगे पैर कूलर चलाने गया, और जैसे ही उसने कूलर को छुआ, उसको तेज़ इलेक्ट्रिक शॉक लग गया!"),
    ("NARRATOR", "Ab woh cooler se chipak chuka hai aur uska haath chhoot nahi raha.", "अब वो कूलर से चिपक चुका है और उसका हाथ छूट नहीं रहा।"),
    ("NARRATOR", "Agar 5 second mein kuch nahi kiya, toh uski jaan ja sakti hai!", "अगर पाँच सेकंड में कुछ नहीं किया, तो उसकी जान जा सकती है!"),
    ("PAPA", "Arre khade kya ho? Bhaag kar jao aur Chhotu ka haath pakad kar zor se peeche kheench lo!",
     "अरे खड़े क्या हो? भाग कर जाओ और छोटू का हाथ पकड़ कर ज़ोर से पीछे खींच लो!"),
    ("CHACHI", "Nahi! Rubber ki chappal pehno, usme current nahi lagta, aur Chhotu ki shirt pakad kar zor se peeche kheench lo!",
     "नहीं! रबर की चप्पल पहनो, उसमें करंट नहीं लगता, और छोटू की शर्ट पकड़ कर ज़ोर से पीछे खींच लो!"),
    ("MUMMY", "Koi usko haath mat lagana! Pehle main switch ya MCB giraao, aur ek sookhe lakdi ke dande se usko cooler se alag karo!",
     "कोई उसको हाथ मत लगाना! पहले मेन स्विच या एम सी बी गिराओ, और एक सूखे लकड़ी के डंडे से उसको कूलर से अलग करो!"),
    ("NARRATOR", "Ek-ek second bhaari pad raha hai, tum kiski sunoge? 1, 2 ya 3?", "एक-एक सेकंड भारी पड़ रहा है, तुम किसकी सुनोगे? एक, दो या तीन?"),
    ("NARRATOR", "Yeh video apni family aur doston ko zaroor bhejo kyunki garmi mein yeh haadsa kisi ke saath bhi ho sakta hai!",
     "ये वीडियो अपनी फ़ैमिली और दोस्तों को ज़रूर भेजो क्योंकि गर्मी में ये हादसा किसी के साथ भी हो सकता है!"),
    ("NARRATOR", "Sabse pehle sahi jawaab aur wajah likhne walon ka naam kal Part 2 mein loonga.",
     "सबसे पहले सही जवाब और वजह लिखने वालों का नाम कल पार्ट टू में लूँगा।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PAPA": ["Algenib", ""], "CHACHI": ["Kore", ""], "MUMMY": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.92},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "CHACHI": {"speaker": "B", "pitch": 2, "tempo": 1.0},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.92}},
    "style": "Aman narrates fast, urgent and tense; his line that starts with Arre is a panicking, bossy father. "
             "Riya's line that starts with Nahi is a panicky aunt, very fast; her line that starts with Koi is a firm, commanding mother.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PAPA": ["hi+m1", 165, 30], "CHACHI": ["hi+f4", 185, 70], "MUMMY": ["hi+f3", 172, 62]}
CAPTION = ("Garmi mein cooler chalaate hi Chhotu ko current lag gaya! ⚡😱\n"
           "Geeli farsh, nange pair, aur haath cooler se chipak gaya. Sirf 5 second hain.\n\n"
           "1️⃣ Haath pakad kar peeche kheencho\n2️⃣ Rubber ki chappal pehen kar Chhotu ki shirt se kheencho\n3️⃣ Pehle main switch / MCB band, phir sookhi lakdi se alag karo\n\n"
           "Tum kiski sunoge? Comment karo: 1, 2 ya 3 + wajah 👇\nSabse pehle sahi jawaab dene walon ka naam kal Part 2 mein!")


def main():
    p = {
        "id": "p_gyan06", "name": "Gyan #6 · Cooler mein aaya current!", "created": "2026-12-19T00:00:00Z",
        "series": dict(G3["series"], captionColors={"NARRATOR": "#ffffff", "PAPA": "#7ec8ff", "CHACHI": "#9be38a", "MUMMY": "#ffa6c9"}),
        "ideas": [{"title": "Cooler shock: pull his hand, chappal + pull his shirt, or MCB + dry stick?", "feeling": "suspense",
                   "structure": "situation → 3 advisers → viewer picks", "pain": "every home runs a cooler in summer",
                   "sendTo": "family and friends", "hero": "you, at the doorway", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #6 · Cooler mein aaya current!", "limit": 60, "wps": 3.0,
                   "frame0": "Hot afternoon: barefoot Chhotu walks over the wet floor to the metal cooler; on the touch, blue sparks",
                   "feeling": "suspense", "hookText": "", "ending": "Freeze on Tum's panicked face, arcs, 1-2-3, PART 2 KAL, new end card, loop to frame 0.",
                   "drift": "Script as given by the creator. Emoji drawn as plain text and shapes. Shock shown cartoon-style.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": CAST["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Cooler mein current, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo wajah ke saath. #gyan #electricsafety #shorts", "hashtags": "#gyan #electricsafety #summersafety #survivaltips #reels",
                 "ask": "Ye video apni family aur doston ko zaroor bhejo, garmi mein ye kisi ke saath bhi ho sakta hai!", "coverTime": 0},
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
    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731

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

    # where things are (world units): Chhotu at x 286 (hand on the cooler at ~430, -470), his feet (286, -40),
    # the cooler body (430..950), MCB board (-1200, -985), dry broom (-800, -750), doorway (-2100..-1460)
    CH = lambda **kw: sc("c_chhotu", **dict(dict(x=0.55, facing=1, expr="shocked", arm="point", electro=True), **kw))  # noqa: E731
    live = dict(shockmeter=True)
    family = lambda e="scared", **o: [sc(c, x=x, facing=1, expr=e, **o.get(c, {})) for c, x in  # noqa: E731
                                     (("c_mummy", -2.55), ("c_chachi", -2.05), ("c_papa", -1.5), ("c_tum", -1.0))]
    sh = W(0, "shock")
    # 1 frame 0: hot room, barefoot Chhotu walks in across the wet floor
    shot(0, 0, "wide", "drift", [sc("c_chhotu", x=0.55, facing=1, expr="neutral", enterFrom=-0.55)],
         path=[dict(x=230, y=-650, z=1.0), dict(at=0.3, z=1.12, dur=3.0)], action="hot room; Chhotu walks in barefoot", visual="garmi dopahar chhotu")
    # 2 down to his bare feet in the puddle
    shot(0, W(0, "geeli"), "medium", "drift", [sc("c_chhotu", x=0.55, facing=1, expr="neutral")],
         path=[dict(x=240, y=-420, z=1.3), dict(at=0.05, x=260, y=60, z=1.9, dur=0.8)], action="bare feet in the puddle", visual="geeli farsh nange pair")
    # 3 up his arm to the hand on the cooler: SHOCK
    shot(0, W(0, "chhua"), "closeup", "drift", [CH()], **live, fx={"shake": rel(0, sh, 0, W(0, "chhua")), "punch": rel(0, sh, 0, W(0, "chhua"))},
         path=[dict(x=330, y=-300, z=1.7), dict(at=0.05, x=420, y=-470, z=2.0, dur=0.5), dict(at=rel(0, sh, 0, W(0, "chhua")) + 0.2, x=330, y=-520, z=1.3, dur=0.7)],
         action="hand on the cooler: blue sparks", visual="chhua tez electric shock")
    # 4 stuck: shaking, sparks, face low with the cooler above
    shot(1, 0, "closeup", "drift", [CH()], **live, tilt=-5, path=[dict(x=300, y=-700, z=1.6), dict(at=0.1, z=1.9, dur=2.5)],
         action="Chhotu stuck to the cooler, shaking", visual="chipak haath chhoot")
    # 5 five seconds
    shot(2, W(2, "5"), "macro", "push-in", [], prop=dict(kind="timer5", text="", noHand=True), **live, action="5-second countdown", visual="5 second jaan")
    # 6 Papa runs in, reaching for Chhotu
    shot(3, 0, "low", "drift", [sc("c_papa", x=-0.6, facing=1, expr="angry", arm="point", enterFrom=-1), CH()], **live, tilt=-4,
         path=[dict(x=-100, y=-650, z=1.0), dict(at=0.3, x=60, y=-620, z=1.1, dur=1.5)], action="Papa runs in to grab him", visual="arre khade bhaag")
    # 7 from Papa's hand to the sparks: the current would go into him too
    kh = W(3, "kheench")
    shot(3, W(3, "haath"), "closeup", "drift", [sc("c_papa", x=-0.15, facing=1, expr="angry", arm="point"), CH()], **live,
         path=[dict(x=40, y=-560, z=1.9), dict(at=rel(3, kh, 3, W(3, "haath")) - 0.2, x=330, y=-500, z=1.7, dur=0.6)], fx={"shake": rel(3, kh, 3, W(3, "haath"))},
         action="Papa's hand toward the sparks", visual="haath pakad kheench")
    # 8 Chachi: "rubber chappal pehno" (she points down at her feet)
    shot(4, 0, "closeup", "dolly-in", [sc("c_chachi", x=-1.2, facing=1, expr="scared", arm="point")], focus="c_chachi", **live,
         action="Chachi: wear rubber chappal", visual="chachi nahi rubber chappal")
    # 9 the rubber chappal, and a hand grabbing Chhotu's shirt to pull (the idea, not the result)
    shot(4, W(4, "shirt"), "macro", "push-in", [], prop=dict(kind="chappal", text="", noHand=True), **live, action="rubber chappal + grab the shirt",
         visual="chhotu shirt pakad kheench")
    # 10 Mummy stops everyone
    shot(5, 0, "medium", "push-in", [sc("c_mummy", x=-0.7, facing=-1, expr="angry", arm="point"), sc("c_papa", x=-1.45, facing=1, expr="scared"),
                                     sc("c_chachi", x=-1.95, facing=1, expr="scared")], focus="c_mummy", **live,
         action="Mummy: nobody touch him!", visual="koi haath mat lagana")
    # 11 the camera follows her point to the MCB board, then to the dry broom
    mcb, lak = W(5, "MCB"), W(5, "lakdi")
    shot(5, W(5, "main"), "medium", "drift", [sc("c_mummy", x=-1.7, facing=-1, expr="neutral", arm="point")], **live,
         path=[dict(x=-900, y=-640, z=1.3), dict(at=rel(5, mcb, 5, W(5, "main")) - 0.3, x=-1200, y=-950, z=2.0, dur=0.7),
               dict(at=rel(5, lak, 5, W(5, "main")) - 0.3, x=-850, y=-700, z=1.4, dur=0.9)],
         action="to the MCB board, then the dry broom", visual="main switch mcb giraao sookhe lakdi dande alag")
    # 12 Tum's panicked face, arcs across the frame
    shot(6, 0, "closeup", "drift", [sc("c_tum", x=-1.0, facing=1, expr="scared", arm="head")], **live, arcs=0.8, tilt=5,
         fx={"punch": rel(6, 9, 6, 0)}, path=[dict(x=-520, y=-560, z=1.4), dict(at=0.1, z=1.7, dur=3.0)], action="Tum panics; 1, 2 or 3", visual="ek ek second tum kiski")
    # 13 the whole family frozen at the doorway, Chhotu sparking
    shot(7, 0, "wide", "crane", family("scared") + [CH()], **live, arcs=0.3, camX=-700, zoom=0.72, action="family frozen, Chhotu sparking", visual="video family doston garmi haadsa")
    # 14 comment card, Part 2
    shot(8, 0, "reaction", "orbit", family("thinking"), **live, focus="c_papa", zoom=0.7, action="comment card, Part 2 tomorrow", visual="sahi jawaab wajah part")
    last = len(words[8]) - 1
    card_off = round(end_t - at(8, last) + 0.6, 2)
    shot(8, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=8, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(8, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    ek, do_, teen = at(6, 9), at(6, 10), at(6, 12)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #6", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3?", loopAt=loop_at,
        objective=dict(text="CHHOTU KO CURRENT SE BACHAO", **{"from": 0.0}),
        meter=dict(label="SHOCK", keys=[[0, 20], [at(0, sh) - 0.05, 20], [at(0, sh) + 0.3, 30], [at(3, 0), 55], [at(5, 0), 80], [at(6, 0), 95], [end_t + 3, 95]]),
        options=[dict(n=1, text="HAATH PAKAD KAR KHEENCHO", at=round(at(3, W(3, "haath")), 2), hi=[[ek, do_]]),
                 dict(n=2, text="CHAPPAL PEHEN KAR SHIRT KHEENCHO", at=round(at(4, W(4, "chappal")), 2), hi=[[do_, teen]]),
                 dict(n=3, text="MCB BAND + LAKDI SE HATAO", at=round(at(5, mcb), 2), hi=[[teen, teen + 1.0]])],
        cards=[dict(lines=["COOLER MEIN", "AAYA CURRENT!"], accent="#7ad7ff", **{"from": round(at(0, sh), 2)}, to=round(at(1, 0), 2), y=380, size=88),
               dict(lines=["CHHOTU CHIPAK GAYA!"], accent="#ff4d4d", **{"from": round(at(1, W(1, "chipak")), 2)}, to=round(at(2, 0), 2), y=380, size=78),
               dict(lines=["TUMHE BHI", "CURRENT LAGEGA!"], accent="#ff4d4d", **{"from": round(at(3, kh), 2)}, to=round(at(4, 0), 2), y=380, size=78),
               dict(lines=["TUM KISKI SUNOGE?"], accent="#ffd23f", **{"from": round(at(6, 6), 2)}, to=round(ek, 2), y=380, size=80),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(ek, 2)}, to=round(at(7, 0), 2), y=380, size=110),
               dict(lines=["COMMENT: 1, 2 YA 3", "+ WAJAH"], accent="#7ee08a", **{"from": round(at(8, 0), 2)}, to=round(at(8, W(8, "Part")), 2), y=380, size=70),
               dict(lines=["PART 2 KAL"], accent="#7ee08a", **{"from": round(at(8, W(8, "Part")), 2)}, to=round(at(8, last) + card_off, 2), y=380, size=96)],
    )
    p["sounds"] = sounds(at, W, end_t, at(8, last) + card_off)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t, card_t):
    """Real CC0 recordings from Freesound (sfx/sources.json, CREDITS.md). Gains from measured loudness."""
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

    sh = at(0, W(0, "shock"))
    out = [
        snd("a_splash", "Bare feet in the puddle", "cue", at(0, W(0, "geeli")) + 0.3, "splash", under=14),
        snd("a_zap", "The shock", "cue", sh - 0.1, "spark", until=sh + 2.5, under=5),
        snd("a_buzz", "Current buzzing under the scene", "ambience", sh + 2.5, "spark", until=at(8, 0), under=16),
        snd("a_tick", "5-second ticking", "cue", at(2, 0), "tick", until=at(3, 0), under=8),
        snd("a_drone", "Low tension drone", "ambience", at(1, 0), "drone", until=card_t + 0.35, under=20),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #6 · Cooler mein aaya current!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
