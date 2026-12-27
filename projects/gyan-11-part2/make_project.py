#!/usr/bin/env python3
"""Gyan #11 Part 2 · Kohre Mein Kiski Salah Sahi Thi? (real look, the 3D foggy highway of Part 1, new Rig camera + Post finish)

Answer: 1, Priya. Low beam + fog lights light the road under the fog; slow down; follow the left white edge line.
Wrong 2: high beam bounces off the fog droplets back into the eyes (a white wall); hazard lights while moving can make the
drivers behind think the car has stopped (advice differs in India; said as a misunderstanding, not as the main mistake).
Wrong 3: stopping on the highway / its shoulder in zero visibility: the vehicles behind cannot see it (rear-end pile-ups);
if you must stop, leave the highway fully (dhaba, petrol pump).
Script and winner approved by the creator (winner from the creator's screenshot of the Part 1 comments, 27 Dec).
Run:  python3 projects/gyan-11-part2/make_project.py      (Gemini voice: ONE request, cached)
      python3 projects/gyan-11-part2/make_project.py --no-voice   (keep the voice, rebuild cues/HUD/sounds)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-11-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Highway par zero visibility! Dekho, kiski salah sahi thi!",
     "हाईवे पर ज़ीरो विज़िबिलिटी! देखो, किसकी सलाह सही थी!"),
    ("NARRATOR", "Number 2, high beam? Galat! Kohre mein roshni wapas aankhon mein aati hai, aur safed deewar ban jaati hai!",
     "नंबर दो, हाई बीम? गलत! कोहरे में रोशनी वापस आँखों में आती है, और सफ़ेद दीवार बन जाती है!"),
    ("NARRATOR", "Aur chalte hue hazard? Peeche wale samjhenge, gaadi ruki hui hai!",
     "और चलते हुए हैज़र्ड? पीछे वाले समझेंगे, गाड़ी रुकी हुई है!"),
    ("NARRATOR", "Number 3, highway par rukna? Sabse khatarnak! Peeche se truck ko gaadi dikhegi hi nahi!",
     "नंबर तीन, हाईवे पर रुकना? सबसे ख़तरनाक! पीछे से ट्रक को गाड़ी दिखेगी ही नहीं!"),
    ("PRIYA", "Sahi jawaab, number 1! Low beam, fog lights, speed dheemi, aur left ki safed line follow karo!",
     "सही जवाब, नंबर एक! लो बीम, फ़ॉग लाइट्स, स्पीड धीमी, और लेफ़्ट की सफ़ेद लाइन फ़ॉलो करो!"),
    ("PRIYA", "Rukna hi hai, toh highway se bilkul bahar, dhabe ya petrol pump par!",
     "रुकना ही है, तो हाईवे से बिल्कुल बाहर, ढाबे या पेट्रोल पंप पर!"),
    ("ROHAN", "Accha... galti meri thi. Thank you, Priya!", "अच्छा... गलती मेरी थी। थैंक यू, प्रिया!"),
    ("BUNTY", "Aur dhabe par chai bhi milegi!", "और ढाबे पर चाय भी मिलेगी!"),
    ("NARRATOR", "Sahi jawaab dene wale ko shabaash! Agli paheli ke liye follow karo, aur 31st ko drive karne wale doston ko bhejo!",
     "सही जवाब देने वाले को शाबाश! अगली पहेली के लिए फ़ॉलो करो, और इकतीस तारीख़ को ड्राइव करने वाले दोस्तों को भेजो!"),
]
WINNERS = ["@your_forever_prem"]  # answered 1 under Part 1 (creator's screenshot); @itz.tanmayu20 said "1, 2 mix" = not counted
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "ROHAN": ["Puck", ""], "PRIYA": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {  # same two voices and character shaping as Part 1, so the family sounds the same
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 1.0},   # natural speed (Part 1 was slowed to 0.86; this one must fit 45 s)
             "ROHAN": {"speaker": "A", "pitch": -1.5, "tempo": 0.97, "gain": 1},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 1.0},
             "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 1.0}},
    "style": "Aman tells the answer like an urgent, confident quiz host on a dark foggy highway; his line that starts with Accha is a cocky "
             "young man who now admits, a little embarrassed, that he was wrong, then thanks her warmly; his line that starts with Aur dhabe "
             "is a cheeky, happy young boy who only thinks of tea. Riya is a calm, firm, quick young woman giving clear driving orders.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "ROHAN": ["hi+m1", 170, 40], "PRIYA": ["hi+f4", 185, 60], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Kohre mein gaadi kaise chalayein? Part 1 ka sahi jawaab: 1 ✅\n\n"
           "✅ 1. Low beam + fog lights, speed dheemi, aur left ki safed line follow karo.\n"
           "❌ 2. High beam: kohre mein roshni wapas aankhon mein aati hai, safed deewar ban jaati hai. "
           "Chalte hue hazard se peeche wale samajh sakte hain ki gaadi ruki hui hai.\n"
           "❌ 3. Highway par ya uske kinare rukna: peeche se aate truck ko gaadi dikhti hi nahi.\n\n"
           "⚠️ Rukna hi pade, toh highway se bilkul bahar: dhaba ya petrol pump.\n\n"
           "31st ko drive karne wale doston ko yeh zaroor bhejo!")


def main():
    p = {
        "id": "p_gyan11p2", "name": "Gyan #11 Part 2 · Kohre Mein Kiski Salah Sahi Thi?", "created": "2026-12-27T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-11-part2/scene.js",
                       captionColors=dict(COLORS, ROHAN="#ffb36b", PRIYA="#7fe6dc", BUNTY="#d9e86a")),
        "ideas": [{"title": "Fog driving: the answer", "feeling": "suspense then relief", "structure": "wrong 2, wrong 3, right 1, where to stop, tag",
                   "pain": "everyone has driven home through winter fog", "sendTo": "friends driving back on 31st night", "hero": "Priya",
                   "twist": "the brightest light (high beam) makes you blind", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #11 Part 2 · Kohre Mein Kiski Salah Sahi Thi?", "limit": 45, "wps": 3.0,
                   "frame0": "3D foggy highway, inside the car: Tum gripping the wheel, scared, truck lights in the mirror (the last frame of Part 1)",
                   "feeling": "suspense then relief", "hookText": "KOHRA: SAHI JAWAAB?",
                   "ending": "Car stops at a dhaba off the highway, Bunty with chai, SHOUTOUT card, follow + send, end card, loop to frame 0.",
                   "drift": "Script approved by the creator. Added: if you must stop, leave the highway fully (dhaba, petrol pump); Bunty's chai tag. "
                            "Hazard-while-moving is said as a misunderstanding, not as the main mistake.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_priya", "c_rohan", "c_bunty")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [], "winners": WINNERS,
        "post": {"title": "Kohre mein gaadi kaise chalayein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 1. #fogdriving #gyan #hindireels",
                 "hashtags": "#fogdriving #kohra #newyear2027 #roadsafety #gyan #hindireels",
                 "ask": "31st ko drive karne wale doston ko bhejo!",
                 "pinned": "Kal nayi paheli aayegi! Follow karo 👇 Tumhare shehar mein kohra kitna ghana hota hai?", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    if "--no-voice" in sys.argv:  # keep the voice and word clock already made (no request, no speech-to-text)
        old = json.load(open(tmp))["voice"]
        p["voice"].update({k: old[k] for k in ("source", "clock", "heard", "audioName", "offset", "engine") if k in old})
        clock_fix(p)
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
    else:
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
        voice(p, tmp)
    if "--voice-only" in sys.argv:
        return
    build(json.load(open(tmp)), tmp)


def voice(p, tmp):
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
    q = json.load(open(tmp))
    clock_fix(q)
    json.dump(q, open(tmp, "w"), ensure_ascii=False)


def clock_fix(p):
    """Real word times from Whisper (words.json from the Word clock action) replace the estimated ones, when present."""
    path = os.path.join(HERE, "words.json")
    if os.path.exists(path):
        sys.path.insert(0, os.path.join(ROOT, "render"))
        import align_words  # noqa: E402
        p["voice"]["clock"], p["voice"]["heard"] = align_words.align(p, json.load(open(path)))
        p["voice"]["source"] = "whisper"  # the timeline uses the clock as real only with this value
        # Whisper dropped "dhabe ya petrol pump par" (end of line 6); the speech is there (28.66-29.97 s between two pauses, checked
        # with silencedetect), so those words take the Gemini clip's own times, which fit that stretch.
        words = [l["text"].split() for l in p["script"]["lines"]]
        first = sum(len(x) for x in words[:5]) + words[5].index("dhabe")
        for k, (t0, t1) in enumerate([(28.66, 28.95), (28.97, 29.14), (29.15, 29.49), (29.5, 29.75), (29.77, 29.97)]):
            p["voice"]["clock"][first + k].update(t=t0, end=t1)
        # Whisper heard "lobeam" as one word and split it before the pause after "1!" (20.77-21.12 s): "Low" starts after the pause
        lo = sum(len(x) for x in words[:4]) + words[4].index("Low")
        p["voice"]["clock"][lo].update(t=21.12, end=21.4)
        # Whisper's word starts run on from the word before, so a start can sit inside the pause before the word ("Galat", "Low"):
        # a start inside a measured pause moves to the end of that pause, where the word is really heard.
        out = subprocess.run(["ffmpeg", "-hide_banner", "-i", os.path.join(HERE, NAME + ".wav"), "-af", "silencedetect=n=-40dB:d=0.1", "-f", "null", "-"],
                             capture_output=True, text=True).stderr
        st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
        en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
        for x in p["voice"]["clock"]:
            for s0, s1 in zip(st, en):
                if s0 - 0.02 < x["t"] < s1 - 0.03:
                    x["t"] = round(s1, 3)
                    x["end"] = max(x["end"], x["t"] + 0.08)


def build(p, tmp):
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    L = len(LINES) - 1
    last = len(words[L]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    # every moment the 3D scene reacts to: seconds of the real spoken word
    q = dict(l1=0, dekho=at(0, W(0, "Dekho")),
             l2=at(1, 0), high=at(1, W(1, "high")), galat=at(1, W(1, "Galat")), roshni=at(1, W(1, "roshni")), aankhon=at(1, W(1, "aankhon")), deewar=at(1, W(1, "deewar")),
             l3=at(2, 0), hazard=at(2, W(2, "hazard")), peeche=at(2, W(2, "Peeche")), ruki=at(2, W(2, "ruki")),
             l4=at(3, 0), rukna=at(3, W(3, "rukna")), khatarnak=at(3, W(3, "khatarnak")), truck=at(3, W(3, "truck")), dikhegi=at(3, W(3, "dikhegi")),
             l5=at(4, 0), one=at(4, W(4, "1")), low=at(4, W(4, "Low")), fog=at(4, W(4, "fog")), speed=at(4, W(4, "speed")), safed=at(4, W(4, "safed")), follow5=at(4, W(4, "follow")),
             l6=at(5, 0), bahar=at(5, W(5, "bahar")), dhabe=at(5, W(5, "dhabe")), petrol=at(5, W(5, "petrol")),
             l7=at(6, 0), galti=at(6, W(6, "galti")), thank=at(6, W(6, "Thank")),
             l8=at(7, 0), chai=at(7, W(7, "chai")),
             l9=at(8, 0), shabaash=at(8, W(8, "shabaash")), follow=at(8, W(8, "follow")), doston=at(8, W(8, "doston")), card=card_at, loop=loop_at)
    p["series"]["cues"] = {k: R2(v) for k, v in q.items()}

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=L if offset else 0, word=last if offset else 0), offset=R2(offset - at(L, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="night"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    a = q
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #11 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="SAHI JAWAAB KYA HAI?", **{"from": -1}),
        meter=dict(label="KHATRA", keys=[[0, 85], [R2(a["l5"]), 85], [R2(a["low"]), 65], [R2(a["speed"]), 50], [R2(a["safed"]), 35], [R2(a["dhabe"]), 12],
                                         [loop_at - 0.01, 12], [loop_at, 85], [loop_at + 5, 85]]),
        options=[dict(n=1, text="LOW BEAM + SAFED LINE", at=R2(a["l5"]), hi=[[R2(a["one"]), R2(a["one"] + 1.2)]], mark=dict(at=R2(a["one"]), ok=True)),
                 dict(n=2, text="HIGH BEAM + HAZARD", at=R2(a["l2"]), mark=dict(at=R2(a["galat"]), ok=False)),
                 dict(n=3, text="LEFT SIDE MEIN ROKO", at=R2(a["l4"]), mark=dict(at=R2(a["khatarnak"]), ok=False))],
        cards=[  # the hook text "KOHRA: SAHI JAWAAB?" (script.hookText) is drawn by the HUD on frame 0
               dict(lines=["HIGH BEAM? GALAT!"], accent="#ff4d4d", **{"from": R2(a["galat"])}, to=R2(a["deewar"]), y=340, size=84),
               dict(lines=["SAFED DEEWAR!"], accent="#ff4d4d", **{"from": R2(a["deewar"])}, to=R2(a["l3"]), y=340, size=96),
               dict(lines=["CHALTE HUE HAZARD?"], accent="#ffd23f", **{"from": R2(a["hazard"])}, to=R2(a["ruki"]), y=330, size=80),
               dict(lines=["LAGEGA GAADI", "RUKI HAI!"], accent="#ffd23f", **{"from": R2(a["ruki"])}, to=R2(a["l4"]), y=330, size=84),
               dict(lines=["HIGHWAY PAR RUKNA?"], accent="#ff4d4d", **{"from": R2(a["rukna"])}, to=R2(a["khatarnak"]), y=330, size=80),
               dict(lines=["SABSE KHATARNAK!"], accent="#ff4d4d", **{"from": R2(a["khatarnak"])}, to=R2(a["l5"]), y=340, size=92),
               dict(lines=["SAHI JAWAAB: 1"], accent="#7ee08a", **{"from": R2(a["one"])}, to=R2(a["low"]), y=340, size=100),
               dict(lines=["LOW BEAM + FOG LIGHTS"], accent="#7ee08a", **{"from": R2(a["low"])}, to=R2(a["speed"]), y=300, size=72),
               dict(lines=["SPEED DHEEMI"], accent="#7ee08a", **{"from": R2(a["speed"])}, to=R2(a["safed"]), y=300, size=96),
               dict(lines=["LEFT KI SAFED LINE"], accent="#7ee08a", **{"from": R2(a["safed"])}, to=R2(a["l6"]), y=300, size=80),
               dict(lines=["RUKNA HAI?", "HIGHWAY SE BAHAR!"], accent="#ffd23f", **{"from": R2(a["bahar"])}, to=R2(a["dhabe"]), y=320, size=80),
               dict(lines=["DHABA YA", "PETROL PUMP"], accent="#7ee08a", **{"from": R2(a["dhabe"])}, to=R2(a["l7"]), y=320, size=88),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": R2(a["l9"])}, to=card_at, y=480, size=108)],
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
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    out = [
        snd("a_road", "Car interior road rumble", "ambience", 0.0, "road", until=a["dhabe"] + 0.6, under=21),
        snd("a_wipers", "Wipers on the misted windshield", "ambience", 0.3, "wipers", until=a["l4"], under=22),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=a["l5"], under=20),
        snd("a_horn0", "Truck air horn behind, frame 0", "cue", 0.05, "truckhorn", until=1.6, under=9),
        snd("a_click1", "Headlight stalk: high beam", "cue", a["high"], "click", under=12),
        snd("a_x1", "Wrong: thud", "cue", a["galat"], "thud", under=9),
        snd("a_ind", "Hazard lights ticking", "cue", a["hazard"], "indicator", until=a["l4"], under=15),
        snd("a_x2", "Wrong: thud", "cue", a["khatarnak"], "thud", under=9),
        snd("a_horn", "Truck horn out of the fog", "cue", a["truck"] - 0.2, "truckhorn", until=a["truck"] + 1.8, under=5),
        snd("a_pass", "Truck roars past the stopped car", "cue", a["truck"], "truckpass", until=a["l5"] + 0.3, under=9, start=4.5),
        snd("a_ok", "Right answer ding", "cue", a["one"], "sting", under=8),
        snd("a_click2", "Headlight stalk: low beam + fog lamps", "cue", a["low"], "click", under=12),
        snd("a_crick", "Crickets by the dhaba", "ambience", a["dhabe"] - 0.3, "crickets", until=a["card"] + 0.3, under=22),
        snd("a_cup", "Chai glass clinks", "cue", a["chai"] + 0.1, "lid", under=16),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #11 Part 2 · Kohre Mein Kiski Salah Sahi Thi?", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for k, m in src.items() if m["url"] and k != "horn"]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
