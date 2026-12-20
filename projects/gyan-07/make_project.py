#!/usr/bin/env python3
"""Gyan #7 · Gale mein khana atak gaya! (Hard Survival Paheli).

Answer (for Part 2): 3, Didi. Abdominal thrusts (Heimlich) after back blows. Water (1) with a fully blocked airway can
make it worse; blind finger sweeps (2) push the food deeper.

Run:  python3 projects/gyan-07/make_project.py              (Gemini voice: ONE request, cached)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-07"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))  # Tum, Chhotu, Papa, Mummy (locked) + Didi (new, locked)

LINES = [
    ("NARRATOR", "Khana khaate-khaate achanak Chhotu ke gale mein roti ka tukda atak gaya!",
     "खाना खाते-खाते अचानक छोटू के गले में रोटी का टुकड़ा अटक गया!"),
    ("NARRATOR", "Woh bol nahi pa raha, khaans nahi pa raha, uske paas sirf 30 second hain!",
     "वो बोल नहीं पा रहा, खांस नहीं पा रहा, उसके पास सिर्फ़ तीस सेकंड हैं!"),
    ("PAPA", "Arre jaldi ek gilaas paani pilao aur uska sar peeche karo! Tukda seedha neeche utar jayega!",
     "अरे जल्दी एक गिलास पानी पिलाओ और उसका सर पीछे करो! टुकड़ा सीधा नीचे उतर जाएगा!"),
    ("MUMMY", "Paani mat do! Uska muh khulwao aur ungli daal kar gale se tukda baahar kheench lo!",
     "पानी मत दो! उसका मुँह खुलवाओ और उंगली डाल कर गले से टुकड़ा बाहर खींच लो!"),
    ("DIDI", "Koi uske muh mein haath mat daalo! Peeche khade ho, naabhi ke upar mutthi rakho aur andar-upar ki taraf zor se jhatke do!",
     "कोई उसके मुँह में हाथ मत डालो! पीछे खड़े हो, नाभि के ऊपर मुट्ठी रखो और अंदर-ऊपर की तरफ़ ज़ोर से झटके दो!"),
    ("NARRATOR", "Zyaadatar log yahan galat option chunte hain! Tum kiski sunoge?",
     "ज़्यादातर लोग यहाँ गलत ऑप्शन चुनते हैं! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!",
     "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PAPA": ["Algenib", ""], "MUMMY": ["Kore", ""], "DIDI": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.95},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.95, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": -1, "tempo": 0.95},
             "DIDI": {"speaker": "B", "pitch": 2, "tempo": 1.0}},
    "style": "Aman narrates fast, panicked and urgent; his line that starts with Arre is a panicking, bossy father. "
             "Riya's line that starts with Paani is a flustered, bossy mother; her line that starts with Koi is a calm, sharp, commanding teenage girl.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PAPA": ["hi+m1", 165, 30], "MUMMY": ["hi+f3", 172, 62], "DIDI": ["hi+f4", 185, 70]}
CAPTION = ("Comment karo 1, 2 ya 3 👇\n"
           "Khaana khaate hue Chhotu ke gale mein roti atak gayi! Sirf 30 second hain. Dekhte hain kitne log sahi survival rule jaante hain!\n\n"
           "1️⃣ Paani pilao aur sar peeche karo\n2️⃣ Ungli daal kar tukda nikaalo\n3️⃣ Peeche se naabhi ke upar jhatke do\n\n"
           "Part 2 kal aayega, follow kar lo taaki miss na ho.")


def main():
    p = {
        "id": "p_gyan07", "name": "Gyan #7 · Gale mein khana atak gaya!", "created": "2026-12-21T00:00:00Z",
        "series": dict(G3["series"], captionColors=CAST["series"]["captionColors"]),
        "ideas": [{"title": "Choking: water, finger, or thrusts from behind?", "feeling": "panic",
                   "structure": "situation → 3 advisers → viewer picks", "pain": "every family eats together",
                   "sendTo": "family", "hero": "you, at the table", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #7 · Gale mein khana atak gaya!", "limit": 45, "wps": 3.0,
                   "frame0": "Dinner table: Chhotu drops his spoon, grabs his throat, eyes wide, face red, no sound",
                   "feeling": "panic", "hookText": "", "ending": "Freeze on Tum's face, 1-2-3, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "Script as given by the creator. '90% log' softened to 'Zyaadatar log' (no source). Emoji drawn as plain text and shapes.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": CAST["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Gale mein khana atak gaya, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #survival #paheli #hindireels", "hashtags": "#survival #paheli #hindireels #awareness #gyan",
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

    def shot(line, word, angle, move, chars=(), offset=0, place="dining", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day")
        s.update(kw)
        shots.append(s)

    # table at world y -352, people stand behind it; Chhotu in the middle (x 0.5 → world 260)
    CH = lambda **kw: sc("c_chhotu", **dict(dict(x=0.2, y=-230, facing=1, expr="shocked", arm="throat", choke=1.0), **kw))  # noqa: E731
    PA = lambda e="scared", **kw: sc("c_papa", **dict(dict(x=-0.75, facing=1, expr=e), **kw))  # noqa: E731
    MU = lambda e="scared", **kw: sc("c_mummy", **dict(dict(x=1.15, facing=1, expr=e), **kw))  # noqa: E731
    DI = lambda e="scared", **kw: sc("c_didi", **dict(dict(x=-1.5, facing=1, expr=e), **kw))  # noqa: E731
    o2 = dict(o2meter=True)
    spoon = [-120, -400, 0.4]
    # 1 frame 0: Chhotu's face, hands at the throat, spoon already dropped
    shot(0, 0, "closeup", "drift", [CH()], **o2, spoon=spoon, path=[dict(x=100, y=-560, z=1.9), dict(at=0.2, x=100, y=-540, z=1.15, dur=2.6)],
         action="Chhotu drops the spoon, grabs his throat", visual="khana chhotu gale roti atak")
    # 2 the whole table turns to look
    shot(0, W(0, "roti"), "medium", "drift", [DI(), PA(), CH(), MU()], **o2, spoon=spoon, focus="c_chhotu",
         path=[dict(x=-120, y=-560, z=0.95), dict(at=0.2, x=-60, y=-560, z=1.1, dur=1.6)], action="the family turns, shocked", visual="tukda atak gaya")
    # 3 Chhotu: no voice, no cough (face close, arcs)
    shot(1, 0, "closeup", "drift", [CH()], **o2, spoon=spoon, tilt=-4, path=[dict(x=100, y=-560, z=1.5), dict(at=0.1, z=1.85, dur=3.2)],
         action="no sound comes out", visual="bol nahi khaans nahi")
    # 4 30 second: wide, red vignette creeping in
    shot(1, W(1, "30"), "wide", "crane", [DI(), PA(), CH(), MU()], **o2, spoon=spoon, camX=-100, zoom=0.62, fx={"punch": 0.1},
         action="only 30 seconds", visual="sirf 30 second")
    # 5 Papa: stands, points, bossy (low angle)
    shot(2, 0, "low", "drift", [PA("angry", x=-0.7, arm="point", enterFrom=-0.5), CH(x=0.3)], **o2, spoon=spoon, tilt=-4,
         path=[dict(x=-350, y=-600, z=1.2), dict(at=0.3, x=-300, y=-590, z=1.3, dur=1.4)], action="Papa: give water!", visual="papa jaldi paani pilao")
    # 6 macro: a glass of water, head tilted back
    shot(2, W(2, "paani"), "macro", "push-in", [], prop=dict(kind="glass", text="", noHand=True), **o2, action="option 1: water + head back", visual="paani sar peeche")
    # 7 Mummy: stops him, points at Chhotu's mouth
    shot(3, 0, "closeup", "dolly-in", [MU("angry", x=0.75, facing=-1, arm="point"), CH(x=-0.05, facing=1)], **o2, spoon=spoon, focus="c_mummy",
         path=[dict(x=150, y=-580, z=1.2), dict(at=0.2, x=200, y=-570, z=1.4, dur=1.5)], action="Mummy: no water, open his mouth", visual="mummy paani mat do muh")
    # 8 macro: open mouth with the lump, a finger pushing in
    shot(3, W(3, "ungli"), "macro", "push-in", [], prop=dict(kind="fingermouth", text="", noHand=True), **o2, action="option 2: finger in the mouth", visual="ungli daal tukda")
    # 9 Didi: steps behind Chhotu, calm, firm
    shot(4, 0, "medium", "push-in", [DI("angry", x=-0.55, facing=1, arm="point", enterFrom=-0.7), CH(x=0.0)], **o2, spoon=spoon, focus="c_didi",
         path=[dict(x=-200, y=-580, z=1.25), dict(at=0.3, x=-150, y=-570, z=1.4, dur=1.8)], action="Didi: nobody touch his mouth", visual="didi koi muh mein haath mat")
    # 10 macro: fist above the navel, thrust in and up
    shot(4, W(4, "naabhi"), "macro", "push-in", [], prop=dict(kind="heimlich", text="", noHand=True), **o2, action="option 3: fist above the navel", visual="naabhi mutthi jhatke")
    # 11 Tum's panicked face, 10% oxygen
    shot(5, 0, "closeup", "drift", [sc("c_tum", x=-0.3, facing=1, expr="scared", arm="head")], **o2, tilt=5,
         fx={"punch": rel(5, W(5, "kiski"), 5, 0)}, path=[dict(x=-150, y=-560, z=1.5), dict(at=0.1, z=1.8, dur=3.0)], action="Tum panics, 10%", visual="zyaadatar log galat tum kiski")
    # 12 the table frozen: 1, 2 YA 3? then the comment card
    shot(6, 0, "wide", "crane", [DI(), PA(), CH(), MU()], **o2, spoon=spoon, camX=-100, zoom=0.62, action="family frozen, 1 2 3", visual="kal jawaab follow comment")
    last = len(words[6]) - 1
    card_off = round(end_t - at(6, last) + 0.6, 2)
    shot(6, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=6, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(6, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    pa, mu, di = at(2, W(2, "paani")), at(3, W(3, "ungli")), at(4, W(4, "naabhi"))
    t1, t2 = at(5, 0), at(6, 0)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #7", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="CHHOTU KI JAAN BACHAO", **{"from": 0.0}),
        meter=dict(label="OXYGEN", keys=[[0, 80], [at(1, 0), 78], [at(2, 0), 60], [at(3, 0), 42], [at(4, 0), 25], [t1, 10], [end_t + 3, 10]]),
        options=[dict(n=1, text="PAANI PILAO", at=round(pa, 2), hi=[[t1 + 1.0, t1 + 1.8]]),
                 dict(n=2, text="UNGLI SE NIKAALO", at=round(mu, 2), hi=[[t1 + 1.8, t1 + 2.6]]),
                 dict(n=3, text="PET PAR JHATKE DO", at=round(di, 2), hi=[[t1 + 2.6, t1 + 3.4]])],
        cards=[dict(lines=["90% LOG YAHAN", "GALTI KARTE HAIN!"], accent="#ff4d4d", **{"from": 0.2}, to=round(at(0, W(0, "roti")), 2), y=380, size=70),
               dict(lines=["SAANS BAND", "HO GAYI!"], accent="#ff4d4d", **{"from": round(at(1, 0), 2)}, to=round(at(1, W(1, "30")), 2), y=380, size=88),
               dict(lines=["SIRF 30 SECOND!"], accent="#ffd23f", **{"from": round(at(1, W(1, "30")), 2)}, to=round(at(2, 0), 2), y=380, size=84),
               dict(lines=["TUM KISKI SUNOGE?"], accent="#ffd23f", **{"from": round(at(5, W(5, "kiski")), 2)}, to=round(t2, 2), y=380, size=80),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(t2, 2)}, to=round(at(6, W(6, "jaldi")) - 0.1, 2), y=380, size=110),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", **{"from": round(at(6, W(6, "jaldi")) - 0.1, 2)}, to=round(at(6, last) + card_off, 2), y=380, size=96)],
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
        snd("a_spoon", "Spoon clatters on the plate", "cue", 0.05, "lid", under=9),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=card_t + 0.35, under=19),
        snd("a_tick", "Clock ticking, the 30 seconds", "cue", at(1, W(1, "30")), "tick", until=at(2, 0), under=9),
        snd("a_water", "Water poured", "cue", at(2, W(2, "gilaas")) + 0.1, "splash", under=14),
        snd("a_whoosh", "Hand reaches in", "cue", at(3, W(3, "ungli")) - 0.05, "whoosh", under=14),
        snd("a_thump", "Fist thrust", "gag", at(4, W(4, "jhatke")), "tap", under=8),
        snd("a_alarm", "Distant alarm, panic rising", "ambience", at(5, 0), "alarm", until=at(6, 0), under=20),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #7 · Gale mein khana atak gaya!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
