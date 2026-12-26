#!/usr/bin/env python3
"""Gyan #11 · 31st Night Highway Par Zero Visibility! (Survival Paheli, real look, 3D car on a foggy highway)

Answer (for Part 2): 1, Priya. Low beam + fog lights light the road under the fog; follow the left white edge line, go slow.
High beam bounces off the fog droplets into a white wall; hazard lights while moving confuse the drivers behind
(moving? stopped? turning?). Stopping on the highway shoulder in zero visibility is a main cause of rear-end pile-ups;
if you must stop, leave the highway fully (petrol pump, dhaba). "90% drivers" is the creator's line; no source.

One continuous 3D scene: projects/gyan-11/scene.js, driven by p.series.cues (seconds of the real word times).
Run:  python3 projects/gyan-11/make_project.py    (Gemini voice: ONE request, cached)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-11"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "31st December, raat ke 1 baje. New Year party se lautte waqt highway par achanak ghana kohra!",
     "इकतीस दिसंबर, रात के एक बजे. न्यू ईयर पार्टी से लौटते वक़्त हाईवे पर अचानक घना कोहरा!"),
    ("NARRATOR", "Aage 2 kadam bhi nahi dikh raha, aur peeche se trucks ke horn aa rahe hain!",
     "आगे दो कदम भी नहीं दिख रहा, और पीछे से ट्रक्स के हॉर्न आ रहे हैं!"),
    ("PRIYA", "High beam aur hazard band rakho! Sirf low beam aur fog lights ON, speed dheemi, aur sadak ki safed line follow karo!",
     "हाई बीम और हैज़र्ड बंद रखो! सिर्फ़ लो बीम और फ़ॉग लाइट्स ऑन, स्पीड धीमी, और सड़क की सफ़ेद लाइन फ़ॉलो करो!"),
    ("ROHAN", "Paagal ho kya? Andhera hai! High beam full ON karo, aur hazard lights jala ke chalo, taaki peeche walon ko gaadi dikhe!",
     "पागल हो क्या? अंधेरा है! हाई बीम फ़ुल ऑन करो, और हैज़र्ड लाइट्स जला के चलो, ताकि पीछे वालों को गाड़ी दिखे!"),
    ("BUNTY", "Nahi! Chalana khatarnak hai! Gaadi yahin highway ke left side mein roko, hazard jalao, aur kohra hatne ka intezaar karo!",
     "नहीं! चलाना ख़तरनाक है! गाड़ी यहीं हाईवे के लेफ़्ट साइड में रोको, हैज़र्ड जलाओ, और कोहरा हटने का इंतज़ार करो!"),
    ("NARRATOR", "90% drivers yahan sabse khatarnak galti karte hain! Tum kiski sunoge?",
     "नब्बे परसेंट ड्राइवर्स यहाँ सबसे ख़तरनाक गलती करते हैं! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!",
     "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "ROHAN": ["Puck", ""], "PRIYA": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.86},
             "ROHAN": {"speaker": "A", "pitch": -1.5, "tempo": 0.86, "gain": 1},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 0.86},
             "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.86}},
    "style": "Aman narrates fast and urgent, like an emergency on a dark highway; his line that starts with Paagal is a loud, cocky young man "
             "who is sure he is right; his line that starts with Nahi is a scared, shouting young boy. Riya is a calm, firm, quick young woman.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "ROHAN": ["hi+m1", 180, 40], "PRIYA": ["hi+f4", 185, 60], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 31st night highway par zero visibility, tum kya karoge?\n\n"
           "1️⃣ Low beam + fog lights, safed line follow\n2️⃣ High beam + hazard lights jala ke chalo\n3️⃣ Left side mein gaadi roko\n\n"
           "31st night ko drive karne wale doston ko yeh zaroor bhejo! Part 2 kal aayega, follow kar lo taaki miss na ho.")


def main():
    p = {
        "id": "p_gyan11", "name": "Gyan #11 · 31st Night Highway Par Zero Visibility!", "created": "2026-12-25T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-11/scene.js", captionColors=dict(COLORS, ROHAN="#ffb36b", PRIYA="#7fe6dc", BUNTY="#d9e86a")),
        "ideas": [{"title": "Zero-visibility fog on the highway: low beam + white line, high beam + hazards, or stop on the side?", "feeling": "suspense",
                   "pain": "everyone has driven home through winter fog", "sendTo": "friends driving back on 31st night", "hero": "Tum", "twist": "answer in Part 2",
                   "structure": "situation → 3 advisers → viewer picks", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #11 · 31st Night Highway Par Zero Visibility!", "limit": 45, "wps": 3.0,
                   "frame0": "Car on a night highway in 3D: Tum at the wheel, the headlights hit a white wall of fog, a truck horn blares",
                   "feeling": "suspense", "hookText": "", "ending": "Freeze on Tum, truck lights in the mirror, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "Creator's script, trimmed to fit 45 s; Bunty (13) is the younger brother on the back seat.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_priya", "c_rohan", "c_bunty")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "31st night highway par zero visibility, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #fogdriving #paheli #hindireels",
                 "hashtags": "#newyear2027 #fogdriving #survival #paheli #hindireels",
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
    if "--skip-voice" not in sys.argv or not os.path.exists(tmp + ".voice"):
        subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
        json.dump(json.load(open(tmp))["voice"], open(tmp + ".voice", "w"), ensure_ascii=False)
    p["voice"] = json.load(open(tmp + ".voice"))
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    last = len(words[6]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    # every moment the 3D scene reacts to: seconds of the real spoken word
    q = dict(l1=0, party=at(0, W(0, "party")), highway=at(0, W(0, "highway")), kohra=at(0, W(0, "kohra")),
             l2=at(1, 0), dikh=at(1, W(1, "dikh")), peeche=at(1, W(1, "peeche")), horn=at(1, W(1, "horn")),
             l3=at(2, 0), band=at(2, W(2, "band")), low=at(2, W(2, "low")), fog=at(2, W(2, "fog")), speed=at(2, W(2, "speed")), safed=at(2, W(2, "safed")),
             l4=at(3, 0), andhera=at(3, W(3, "andhera")), high=at(3, W(3, "high")), hazard4=at(3, W(3, "hazard")), peeche4=at(3, W(3, "peeche")),
             l5=at(4, 0), chalana=at(4, W(4, "chalana")), left=at(4, W(4, "left")), roko=at(4, W(4, "roko")), hazard5=at(4, W(4, "hazard")), kohra5=at(4, W(4, "kohra")),
             l6=at(5, 0), khatarnak=at(5, W(5, "khatarnak")), tum=at(5, W(5, "tum")), l7=at(6, 0), follow=at(6, W(6, "follow")), aur=at(6, W(6, "aur")),
             card=card_at, loop=loop_at)
    p["series"]["cues"] = {k: R2(v) for k, v in q.items()}

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=6 if offset else 0, word=last if offset else 0), offset=R2(offset - at(6, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="night"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    a = q
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #11", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="ACCIDENT SE BACHO", **{"from": -1}),
        meter=dict(label="VISIBILITY", good=True, keys=[[0, 50], [R2(a["kohra"]), 50], [R2(a["kohra"] + 0.5), 30], [R2(a["horn"]), 30], [R2(a["horn"] + 0.4), 20],
                                                     [R2(a["high"]), 20], [R2(a["high"] + 0.4), 10], [R2(a["khatarnak"]), 10], [R2(a["khatarnak"] + 0.4), 5],
                                                     [loop_at - 0.01, 5], [loop_at, 50], [loop_at + 5, 50]]),
        options=[dict(n=1, text="LOW BEAM + SAFED LINE", at=R2(a["safed"]), hi=[[R2(a["tum"]), R2(a["tum"] + 0.5)], [R2(a["aur"] + 0.9), R2(a["aur"] + 1.4)]]),
                 dict(n=2, text="HIGH BEAM + HAZARD", at=R2(a["hazard4"]), hi=[[R2(a["tum"] + 0.5), R2(a["tum"] + 1)], [R2(a["aur"] + 1.4), R2(a["aur"] + 1.9)]]),
                 dict(n=3, text="LEFT SIDE MEIN ROKO", at=R2(a["roko"]), hi=[[R2(a["tum"] + 1), R2(a["tum"] + 1.6)], [R2(a["aur"] + 1.9), R2(a["aur"] + 2.6)]])],
        cards=[dict(lines=["ZERO", "VISIBILITY!"], accent="#ff4d4d", **{"from": -1}, to=R2(a["l2"]), y=330, size=96),
               dict(lines=["90% DRIVERS YAHAN", "GALTI KARTE HAIN!"], accent="#ff4d4d", **{"from": R2(a["l2"])}, to=R2(a["l3"]), y=330, size=76),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": R2(a["tum"])}, to=R2(a["l7"]), y=310, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": R2(a["l7"])}, to=R2(a["aur"]), y=340, size=130),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, **{"from": R2(a["aur"])}, to=card_at, y=520, size=118)],
    )
    p["sounds"] = sounds(a)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, voice {end_t:.1f}s, total {loop_at + 0.3:.1f}s, {len(p['sounds'])} sounds")
    print(json.dumps(p["series"]["cues"]))


def sounds(a):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        kw.setdefault("gain", round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": (f"Freesound: {m['name']} by {m['username']}" if m["url"] else m["name"]),
             "licence": m.get("licence", "CC0"), "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    out = [
        snd("a_road", "Car interior road rumble", "ambience", 0.0, "road", until=a["card"] + 0.3, under=21),
        snd("a_wipers", "Wipers on the misted windshield", "ambience", 0.3, "wipers", until=a["card"], under=22),
        snd("a_horn1", "Truck air horn behind, frame 0", "cue", 0.05, "horn", under=8),
        snd("a_horn2", "Truck horn on 'horn'", "cue", a["horn"], "horn", under=7),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=a["card"] + 0.35, under=20),
        snd("a_click1", "Headlight stalk: low beam", "cue", a["low"], "click", under=12),
        snd("a_click2", "Headlight stalk: high beam", "cue", a["high"], "click", under=12),
        snd("a_ind1", "Hazard lights ticking (Rohan)", "cue", a["hazard4"], "indicator", until=a["l5"] - 0.1, under=15),
        snd("a_whip1", "Camera whips to Rohan", "cue", a["l4"] - 0.25, "whoosh", under=17),
        snd("a_whip2", "Camera whips to Bunty", "cue", a["l5"] - 0.25, "whoosh", under=17),
        snd("a_ind2", "Hazard lights ticking (Bunty)", "cue", a["hazard5"], "indicator", until=a["l6"] + 0.6, under=15),
        snd("a_horn3", "Truck horn closing in", "cue", a["khatarnak"], "horn", under=6),
        snd("a_tick", "Countdown while you choose", "cue", a["l7"], "tick", until=a["card"], under=14),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #11 · 31st Night Highway Par Zero Visibility!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values() if m["url"]]
    credits += ["", "Not from Freesound: " + "; ".join(m["name"] for m in src.values() if not m["url"])]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
