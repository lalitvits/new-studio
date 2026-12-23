#!/usr/bin/env python3
"""Gyan #10 · Phone Paani Mein Gir Gaya! (Survival Paheli, real look, new bathroom set)

Answer (for Part 2): 2, Didi. Switch it off, SIM tray out, charging port down, dry in open moving air; do not charge until
fully dry. Rice does not pull the water out and leaves dust / starch (Apple support warns against it); hot air from a hair
dryer can push water deeper and harm seals (Apple: no external heat source, no compressed air).
Creator's script, shortened to fit 45 s with their OK. "90% log" is the creator's line, no source.

Run:  python3 projects/gyan-10/make_project.py               (Gemini voice: ONE request, cached)
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-10"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Tumhara \u20b950,000 ka phone seedha paani ki baalti mein gir gaya!", "तुम्हारा पचास हज़ार का फ़ोन सीधा पानी की बाल्टी में गिर गया!"),
    ("NARRATOR", "Bahar nikaala, screen blink kar rahi hai! Agle 10 second mein galat kadam, aur phone hamesha ke liye dead!",
     "बाहर निकाला, स्क्रीन ब्लिंक कर रही है! अगले दस सेकंड में गलत कदम, और फ़ोन हमेशा के लिए डेड!"),
    ("MUMMY", "Arre, purana nuskha hai! Phone ko kachche chawal ke dabbe mein daba do, chawal saara paani sokh lega!",
     "अरे, पुराना नुस्ख़ा है! फ़ोन को कच्चे चावल के डब्बे में दबा दो, चावल सारा पानी सोख लेगा!"),
    ("DIDI", "Chawal nahi! Turant switch off karo, SIM tray nikaalo, aur charging port neeche karke khuli hawa mein sukhao!",
     "चावल नहीं! तुरंत स्विच ऑफ़ करो, सिम ट्रे निकालो, और चार्जिंग पोर्ट नीचे करके खुली हवा में सुखाओ!"),
    ("BUNTY", "Nahi! Hawa mein bahut time lagega! Hair dryer se port par garam hawa maaro, 2 minute mein sookh jayega!",
     "नहीं! हवा में बहुत टाइम लगेगा! हेयर ड्रायर से पोर्ट पर गरम हवा मारो, दो मिनट में सूख जाएगा!"),
    ("NARRATOR", "90% log yahan suni-sunayi galti karte hain! Tum kiski sunoge?", "नब्बे प्रतिशत लोग यहाँ सुनी-सुनाई गलती करते हैं! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!", "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "MUMMY": ["Kore", ""], "DIDI": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.88}, "MUMMY": {"speaker": "B", "pitch": -1.5, "tempo": 0.88},
             "DIDI": {"speaker": "B", "pitch": 1.5, "tempo": 0.88}, "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.88}},
    "style": "Aman narrates fast and urgent, like an emergency; his line that starts with Nahi is a shouting, over-confident boy. "
             "Riya's line that starts with Arre is a bossy, certain mother; her line that starts with Chawal nahi is a firm, quick teenage girl.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "MUMMY": ["hi+f3", 172, 62], "DIDI": ["hi+f4", 185, 70], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 Phone paani mein gir gaya, tum kya karoge?\n\n"
           "1️⃣ Chawal ke dabbe mein daba do\n2️⃣ Switch off + SIM tray bahar + port neeche\n3️⃣ Hair dryer se sukhao\n\n"
           "Part 2 mein sahi jawaab, follow kar lo taaki miss na ho.")


def main():
    p = {
        "id": "p_gyan10", "name": "Gyan #10 · Phone Paani Mein Gir Gaya!", "created": "2026-12-23T00:00:00Z",
        "series": dict(G3["series"], look="real", captionColors=dict(COLORS, BUNTY="#d9e86a")),
        "ideas": [{"title": "Wet phone: rice, switch off + port down, or hair dryer?", "feeling": "panic", "structure": "situation → 3 advisers → viewer picks",
                   "pain": "everyone has dropped a phone in water", "sendTo": "family group", "hero": "Tum", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #10 · Phone Paani Mein Gir Gaya!", "limit": 45, "wps": 3.0,
                   "frame0": "Bathroom: the phone splashes into the bucket, screen still on, Bunty and Tum scream",
                   "feeling": "panic", "hookText": "", "ending": "Family frozen, 1-2-3, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "Creator's script, 139 → 109 words to fit 45 s.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_bunty", "c_mummy", "c_didi")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Phone paani mein gir gaya! Tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #phone #paheli #hindireels", "hashtags": "#phonetips #paheli #lifehacks #hindireels #gyan",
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

    def shot(line, word, angle, move, chars=(), offset=0, place="bathroom", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 noKadhai=True)
        s.update(kw)
        shots.append(s)

    # real look: adult faces sit at world y about -646, Bunty's at -491, Didi's at -625; F() puts that face in the picture
    def F(x, face, z, screen=740, to=None, dur=2.2):  # face at `screen` px from the top, slow push to zoom `to`
        z2 = to or z * 1.08
        return [dict(x=x, y=round(face + (960 - screen) / z), z=z), dict(at=0.05, x=x, y=round(face + (960 - screen) / z2), z=round(z2, 2), dur=dur)]

    who = lambda cid: lambda e, x, f=1, **kw: sc(cid, **dict(dict(x=x, view="three", facing=f, expr=e), **kw))  # noqa: E731
    BU, MU, DI, TU = (who(c) for c in ("c_bunty", "c_mummy", "c_didi", "c_tum"))
    wet = dict(arm="reach", reach=dict(x=165, y=-640), held="wetphone")
    mac = lambda k, **kw: dict(chars=[], prop=dict(kind=k, text="", noHand=True, **kw))  # noqa: E731
    family = lambda **kw: [MU("angry", -0.68, 1, arm="shrug", **kw), DI("angry", -0.27, 1, **kw), TU("scared", 0.2, 1, **wet), BU("angry", 0.72, -1, arm="point", **kw)]  # noqa: E731

    # 1 frame 0: the phone is hitting the water, Bunty and Tum scream behind the bucket
    shot(0, 0, "closeup", "drift", [TU("scream", -0.33, 1, arm="head", armNow=True), BU("shocked", 0.3, -1, arm="reach", armNow=True, scale=1.2, reach=dict(x=230, y=-640), reachL=dict(x=-190, y=-640))],
         bucket=[0, -255, 255, 0.24], fx={"shake": 0.0}, path=[dict(x=0, y=-430, z=1.5), dict(at=0.1, x=0, y=-425, z=1.64, dur=3.2)], action="phone splashes into the bucket", visual="phone paani baalti gir")
    # 2 macro: wet phone, blinking screen
    shot(1, 0, "macro", "push-in", offset=-0.1, action="the wet phone blinks", visual="nikaala screen blink", **mac("realwetphone"))
    # 3 Tum, from below
    shot(1, W(1, "Agle"), "low", "drift", [TU("scream", 0, 1, **wet)], tilt=-5, fx={"shake": 0.05}, path=F(40, -646, 2.0, 780, 2.3), action="Tum panics", visual="agle 10 second galat kadam")
    # 4 the family runs in
    shot(1, W(1, "aur"), "wide", "drift", [MU("shocked", -0.68, 1, arm="head", enterFrom=-1), DI("shocked", -0.27, 1, enterFrom=-1), TU("scared", 0.2, 1, armNow=True, **wet), BU("shocked", 0.72, -1, enterFrom=1)],
         path=F(14, -640, 1.1, 690, 1.18, 3), action="everyone rushes in", visual="phone hamesha dead")
    # 5 Mummy
    shot(2, 0, "closeup", "drift", [MU("happy", -0.32, 1, arm="point"), TU("scared", 0.36, -1, **wet)], tilt=3, path=F(-20, -646, 1.75, 700, 1.95), action="Mummy: purana nuskha", visual="mummy purana nuskha")
    # 6 macro: rice box
    shot(2, W(2, "Phone"), "macro", "push-in", action="option 1: into the rice", visual="phone kachche chawal dabbe daba", **mac("realrice"))
    # 7 Mummy, sure of it
    shot(2, W(2, "chawal", 1), "closeup", "drift", [MU("smug", 0, 1, arm="point")], path=F(40, -646, 2.4, 740, 2.65), action="Mummy is sure", visual="chawal paani sokh")
    # 8 Didi steps in
    shot(3, 0, "medium", "drift", [MU("shocked", -0.36, 1), DI("angry", 0.3, -1, arm="wave", enterFrom=0.5)], tilt=-3, path=F(10, -625, 1.8, 700, 2.0), action="Didi: chawal nahi", visual="didi chawal nahi")
    # 9 macro: power off, SIM tray
    shot(3, W(3, "Turant"), "macro", "push-in", action="option 2: off, SIM tray out", visual="switch off sim tray nikaalo", **mac("realoff", simAt=rel(3, W(3, "SIM"), 3, W(3, "Turant"))))
    # 10 macro: port down, open air
    shot(3, W(3, "aur"), "macro", "drift", action="port down, open air", visual="charging port neeche khuli hawa sukhao", **mac("realport"))
    # 11 Bunty from below
    shot(4, 0, "low", "drift", [DI("angry", -0.42, 1), BU("angry", 0.18, 1, arm="shrug")], tilt=4, path=F(70, -491, 1.9, 760, 2.15), action="Bunty: bahut time lagega", visual="bunty hawa time")
    # 12 macro: hair dryer
    shot(4, W(4, "Hair"), "macro", "push-in", action="option 3: hair dryer into the port", visual="hair dryer port garam hawa maaro", **mac("realdryer"))
    # 13 Bunty, smug
    shot(4, W(4, "2"), "closeup", "drift", [BU("smug", 0, 1, arm="point")], path=F(30, -491, 2.7, 760, 3.0), action="Bunty is sure", visual="2 minute sookh")
    # 14 everyone argues, from above
    shot(5, 0, "top", "drift", family(), path=F(10, -640, 1.25, 690, 1.15, 3), action="three different answers", visual="log suni-sunayi galti")
    # 15 TUM
    shot(5, W(5, "Tum"), "closeup", "drift", [TU("scared", 0, 1, armNow=True, **wet)], tilt=-3, path=F(20, -646, 2.0, 890, 2.3), action="TUM, holding the wet phone", visual="tum kiski sunoge")
    # 16 frozen family: 1, 2 YA 3?
    shot(6, 0, "wide", "drift", family(), path=F(14, -640, 1.08, 800, 1.18, 4), action="freeze, 1 2 3", visual="kal jawaab follow")
    # 17 the comment ask over Tum
    shot(6, W(6, "Aur"), "medium", "drift", [TU("scream", 0, 1, arm="head")], path=F(0, -646, 1.9, 900, 2.1), action="COMMENT KARO", visual="comment 1 2 3")
    last = len(words[6]) - 1
    card_off = round(end_t - at(6, last) + 0.6, 2)
    shot(6, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=6, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(6, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    o1, o2, o3, t1, t2 = at(2, W(2, "Phone")), at(3, W(3, "Turant")), at(4, W(4, "Hair")), at(5, 0), at(6, 0)
    tum, cm, sk = at(5, W(5, "Tum")), at(6, W(6, "Aur")), at(1, 0)
    ab = at(1, W(1, "Agle"))
    R2 = lambda x: round(x, 2)  # noqa: E731
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #10", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="\u20b950,000 KA PHONE BACHAO", **{"from": -1}),
        meter=dict(label="SHORT CIRCUIT", keys=[[0, 20], [sk, 30], [at(2, 0), 45], [at(3, 0), 55], [at(4, 0), 65], [t1, 75], [tum, 82], [t2, 90], [loop_at - 0.01, 90], [loop_at, 20], [loop_at + 5, 20]]),
        options=[dict(n=1, text="CHAWAL MEIN DAAL DO", at=R2(o1), hi=[[tum, tum + 0.6], [cm + 0.8, cm + 1.2]]),
                 dict(n=2, text="SWITCH OFF + PORT NEECHE", at=R2(o2), hi=[[tum + 0.6, tum + 1.2], [cm + 1.2, cm + 1.6]]),
                 dict(n=3, text="HAIR DRYER SE SUKHAO", at=R2(o3), hi=[[tum + 1.2, tum + 1.8], [cm + 1.6, cm + 2.2]])],
        cards=[dict(lines=["PHONE PAANI MEIN", "GIR GAYA!"], accent="#ff4d4d", **{"from": -1}, to=R2(sk - 0.1), y=330, size=88),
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
        snd("a_splash", "Phone splashes into the bucket", "cue", 0.0, "splash", under=7),
        snd("a_flicker", "Screen flickers and buzzes", "cue", at(1, 0) + 0.1, "flicker", until=at(1, W(1, "Agle")), under=11),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=card_t + 0.35, under=19),
        snd("a_rice", "Rice pours over the phone", "cue", at(2, W(2, "Phone")), "rice", until=at(2, W(2, "chawal", 1)), under=13),
        snd("a_off", "Power switches off", "cue", at(3, W(3, "off")) + 0.15, "click", gain=-4),
        snd("a_sim", "SIM tray clicks out", "cue", at(3, W(3, "SIM")) + 0.3, "click", gain=-6),
        snd("a_whoosh", "Air moves past the phone", "cue", at(3, W(3, "aur")), "whoosh", under=17),
        snd("a_dryer", "Hair dryer blowing", "cue", at(4, W(4, "Hair")), "dryer", until=at(4, W(4, "2")), under=11),
        snd("a_alarm", "Distant alarm, panic rising", "ambience", at(5, 0), "alarm", until=at(6, 0), under=20),
        snd("a_tick2", "Countdown while you choose", "cue", at(6, 0), "tick", until=card_t, under=14),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #10 · Phone Paani Mein Gir Gaya!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
