#!/usr/bin/env python3
"""Gyan #15 · Park Mein Chhatta Toot Gaya! (Hard Survival Paheli, real look, engine v2, 3D park, flying camera)

Answer (for Part 2): 3, Neta ji. Run in a straight line into a closed room, face and neck covered, no swatting (a crushed bee gives off
an alarm smell that calls more). Wrong 1: standing still helps with one curious bee, not next to a broken hive. Wrong 2: the swarm waits
over the water and stings when you come up for air. Creator's script and answer key; line 1 shortened with the creator's OK (2026-12-29).

Run:  python3 projects/gyan-15/make_project.py --voice-only   (Gemini voice: ONE request, cached)
      python3 projects/gyan-15/make_project.py --no-voice     (rebuild cues, HUD and sounds on the saved voice; word times from words.json when present)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-15"
TMP = os.path.join(HERE, NAME + ".json")
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = {c["id"]: c for c in json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]}
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Cricket ki ball seedha madhumakkhi ke chhatte par lagi!", "क्रिकेट की बॉल सीधा मधुमक्खी के छत्ते पर लगी!"),
    ("NARRATOR", "Ek second mein sainkdon gussail madhumakkhiyan kaala baadal bankar tumhari taraf jhapat padi hain!",
     "एक सेकंड में सैंकड़ों गुस्सैल मधुमक्खियाँ काला बादल बनकर तुम्हारी तरफ़ झपट पड़ी हैं!"),
    ("DADI", "Zara mat hilo, patthar bankar khade raho, khud chali jayengi!", "ज़रा मत हिलो, पत्थर बनकर खड़े रहो, ख़ुद चली जाएँगी!"),
    ("BUNTY", "Saamne pool mein kood kar dubki maaro, dangk nahi lagega!", "सामने पूल में कूद कर डुबकी मारो, डंक नहीं लगेगा!"),
    ("NETA", "Chehra dhako aur seedhi line mein band kamre tak bhaago!", "चेहरा ढको और सीधी लाइन में बंद कमरे तक भागो!"),
    ("NARRATOR", "Jhund sar par aa chuka hai, tum kiski sunoge: 1, 2 ya 3?", "झुंड सर पर आ चुका है, तुम किसकी सुनोगे: एक, दो या तीन?"),
    ("NARRATOR", "Yeh un doston ko bhejo jinki batting hamesha galat jagah jaati hai!", "ये उन दोस्तों को भेजो जिनकी बैटिंग हमेशा ग़लत जगह जाती है!"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!", "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
BEATS = [0.1, 0.3, 0.3, 0.3, 0.35, 0.3, 0.2, 0]  # extra pause after each line (seconds)
CAPTION = ("Comment karo 1, 2 ya 3 👇\n"
           "Park ya chhat par khelne wale dost ko zaroor bhejo! Part 2 kal aayega—follow kar lo taaki miss na ho.")


GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "NETA": ["Puck", ""], "DADI": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.86}, "NETA": {"speaker": "A", "pitch": -3, "tempo": 0.86},
             "DADI": {"speaker": "B", "pitch": -2, "tempo": 0.86}, "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.86}},
    "style": "Aman narrates fast and panicked, like an emergency happening right now. His line that starts with Saamne is a shouting, over-confident boy. "
             "His line that starts with Chehra is a loud, very sure local politician giving orders. Riya's line is a strict grandmother in a tense, hushed warning.",
}


def voice(tmp):
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)


# where each line's clip starts and ends in gyan-15.wav (measured on the wave file)
CLIPS = [(0.27, 2.80), (3.16, 8.01), (8.56, 12.48), (13.03, 16.24), (16.81, 19.60), (20.21, 24.16), (24.72, 27.87), (28.30, 32.89)]
# line 2 is spoken very fast and Whisper misheard its start; times from a second transcription and the waveform
FIX = {(1, 1): 3.27, (1, 2): 3.50, (1, 3): 3.66, (1, 4): 4.12, (1, 5): 4.60}


def clock_fix(p):
    sys.path.insert(0, os.path.join(ROOT, "render"))
    import align_words  # noqa: E402
    clock, p["voice"]["heard"] = align_words.align(p, json.load(open(os.path.join(HERE, "words.json"))))
    i = 0
    for li, l in enumerate(p["script"]["lines"]):
        n, (a, b) = len(l["text"].split()), CLIPS[li]
        c = clock[i:i + n]
        c[0]["t"] = a
        for k in range(1, n):
            c[k]["t"] = round(min(max(FIX.get((li, k), c[k]["t"]), c[k - 1]["t"] + 0.09), b - 0.09 * (n - k)), 3)
        for k in range(n):
            c[k]["end"] = round(c[k + 1]["t"] - 0.01 if k + 1 < n else b, 3)
        i += n
    p["voice"].update(clock=clock, source="whisper", audioName=NAME + ".wav", engine="gemini-batch:1-request")
    return clock


def lift_dadi():
    """Dadi's hushed line is about 5 dB quieter than the others but has high peaks: compress and lift only her clip, always from the untouched track."""
    raw, out = os.path.join(HERE, "voice_cache", NAME + "_raw.wav"), os.path.join(HERE, NAME + ".wav")
    if not os.path.exists(raw):
        os.replace(out, raw)
    a, b = CLIPS[2][0] - 0.12, CLIPS[2][1] + 0.2
    graph = (f"[0:a]asplit=3[x][y][z];[x]atrim=0:{a:.3f}[p];[y]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,acompressor=threshold=-26dB:ratio=4:attack=2:release=80:makeup=13dB,alimiter=limit=0.88:level=false[q];"
             f"[z]atrim={b:.3f},asetpts=PTS-STARTPTS[r];[p][q][r]concat=n=3:v=0:a=1[o]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-filter_complex", graph, "-map", "[o]", "-ar", "24000", "-ac", "1", out], check=True)


def sounds(a):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):  # looped: short cues are too short to measure
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-stream_loop", "5", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        if "gain" not in kw:
            kw["gain"] = round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1)
        return dict({"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
                     "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}, **kw)
    land = a["kood"] + 0.42
    out = [
        snd("a_crunch", "Comb cracks", "cue", 0.0, "crunch", until=1.4, under=9),
        snd("a_hit", "Ball hits the comb", "cue", 0.0, "thud", under=6),
        snd("a_swarm0", "Swarm pours out", "ambience", 0.0, "swarm", until=a["l3"] + 0.2, under=13),
        snd("a_swarm1", "Swarm behind the advisers", "ambience", a["l3"], "swarm", until=a["l6"], under=21),
        snd("a_swarm2", "Swarm overhead", "ambience", a["l6"] - 0.1, "swarm", until=a["tum"] + 0.3, under=13),
        snd("a_swarm3", "Swarm while you choose", "ambience", a["tum"] + 0.1, "swarm", until=a["card"] + 0.3, under=19),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=a["card"] + 0.35, under=22),
        snd("a_birds", "Evening birds", "ambience", a["l3"], "birds", until=a["card"], under=30),
        snd("a_f1", "Camera dives to the comb", "cue", a["ball"] + 0.35, "whoosh", under=20),
        snd("a_bee1", "Bees at the lens", "cue", a["chhatte"], "bee", until=a["l2"] + 0.6, under=14),
        snd("a_f2", "Thrown back", "cue", a["gussail"] - 0.1, "whoosh", under=19),
        snd("a_dive", "The cloud dives", "cue", a["jhapat"] - 0.25, "whoosh", under=14),
        snd("a_bee2", "Bees all around the head", "cue", a["jhapat"], "bee", until=a["l3"], under=11),
        snd("a_w1", "Whip to Dadi", "cue", a["l3"] - 0.1, "whoosh", under=18),
        snd("a_bee3", "One bee on Dadi's nose", "cue", a["patthar"] - 0.7, "bee", until=a["chali"] + 0.6, under=19),
        snd("a_w2", "Whip to Bunty", "cue", a["l4"] - 0.1, "whoosh", under=18),
        snd("a_run1", "Bunty runs", "cue", a["pool"] + 0.1, "run", until=a["kood"] + 0.05, under=13),
        snd("a_fountain", "Fountain", "ambience", a["l4"], "fountain", until=a["l5"] + 0.1, under=20),
        snd("a_splash", "Bunty hits the water", "cue", land - 0.03, "splash", under=6),
        snd("a_splash2", "Bunty comes up", "cue", a["dangk"] - 0.1, "splash", until=a["dangk"] + 0.6, under=17),
        snd("a_w3", "Whip to Neta ji", "cue", a["l5"] - 0.12, "whoosh", under=18),
        snd("a_cloth", "Collar pulled up", "cue", a["l5"] + 0.1, "cloth", until=a["l5"] + 0.9, under=14),
        snd("a_run2", "Neta ji runs", "cue", a["seedhi"] + 0.05, "run", until=a["bhaago"] + 0.2, under=13),
        snd("a_w4", "Back under the cloud", "cue", a["l6"] - 0.05, "whoosh", under=18),
        snd("a_f5", "Camera pulls back", "cue", a["n1"] - 0.25, "whoosh", under=19),
        snd("a_tick", "Countdown while you choose", "cue", a["n1"], "tick", until=a["l7"], under=14),
        snd("a_bonk", "Ball lands on his head", "cue", a["jagah"], "bonk", until=a["jagah"] + 0.5, under=7),
        snd("a_bounce", "Ball on the grass", "cue", a["jagah"] + 0.86, "thud", under=17),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS \u00b7 Gyan #15 \u00b7 Park Mein Chhatta Toot Gaya!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {k}: {m['name']} by {m['username']}: {m['url']}" for k, m in src.items()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


def estimate(wps=3.0):  # same rule as js/analysis.js estimateClock
    clock, t = [], 0.25
    for _, text, _ in LINES:
        for w in text.split():
            d = (1 / wps) * min(1.8, max(0.6, 0.55 + len(re.sub(r"\W", "", w)) / 9))
            clock.append(dict(t=round(t, 3), end=round(t + d * 0.92, 3)))
            t += d + (0.14 if re.search(r"[,;:]$", w) else 0.22 if re.search(r"[.!?]$", w) else 0)
        t += 0.25
    return clock


def main():
    real = os.path.exists(os.path.join(HERE, "words.json"))
    q = {"script": {"lines": [{"text": t, "voiceText": v} for _, t, v in LINES]}, "voice": {}}
    clock = clock_fix(q) if real else estimate()
    if real and "--voice-only" not in sys.argv:
        lift_dadi()
    words = [l[1].split() for l in LINES]
    start = [sum(len(w) for w in words[:i]) for i in range(len(words))]

    def W(line, w, nth=0):
        return clock[start[line] + [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]]["t"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    end = clock[-1]["end"]
    a = dict(ball=W(0, "ball"), chhatte=W(0, "chhatte"), l2=clock[start[1]]["t"], gussail=W(1, "gussail"), baadal=W(1, "baadal"), jhapat=W(1, "jhapat"), l3=clock[start[2]]["t"], patthar=W(2, "patthar"), chali=W(2, "chali"), l4=clock[start[3]]["t"], pool=W(3, "pool"), dangk=W(3, "dangk"), kood=W(3, "kood"),
             l5=clock[start[4]]["t"], seedhi=W(4, "seedhi"), kamre=W(4, "kamre"), bhaago=W(4, "bhaago"), l6=clock[start[5]]["t"], jhund=clock[start[5]]["t"] + 0.3, tum=W(5, "tum"), n1=W(5, "1"), n3=W(5, "3"), batting=W(6, "batting"), jagah=W(6, "jagah"), l7=clock[start[6]]["t"],
             l8=clock[start[7]]["t"], aur=W(7, "Aur"), card=end + 0.45, end=end + 0.45)
    a = {k: R2(v) for k, v in a.items()}
    W2 = R2(W(5, "2"))
    card, last = a["card"], len(words[7]) - 1
    shot = lambda i, off, place, action: dict(id=f"s{i}", trigger=dict(line=7 if off else 0, word=last if off else 0), offset=R2(off - clock[-1]["t"]) if off else 0, place=place, angle="medium", move="drift",  # noqa: E731
                                              chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="", fg="", bg="", light="day")
    c = lambda lines, t0, t1, **kw: dict(dict(lines=lines, **{"from": R2(t0)}, to=R2(t1)), **kw)  # noqa: E731
    p = {
        "id": "p_gyan15", "name": "Gyan #15 · Park Mein Chhatta Toot Gaya!", "created": "2026-12-29T00:00:00Z",
        "series": dict(G3["series"], look="real", engine="v2", world3d="projects/gyan-15/scene.js", cues=a, captionColors=dict(COLORS, BUNTY="#d9e86a", NETA="#f0c86a", DADI="#ffb3c1")),
        "ideas": [{"title": "Broken beehive: freeze, jump in the pool, or cover your face and run", "feeling": "panic", "structure": "situation, 3 advisers, viewer picks",
                   "pain": "every colony park has a hive and a bad batsman", "sendTo": "the friend whose shots go to the wrong place", "hero": "Tum", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #15 · Park Mein Chhatta Toot Gaya!", "limit": 42, "wps": 3.0, "frame0": "Tum with the bat, hand on his head; the ball sits in the broken honeycomb above him, bees pour out",
                   "feeling": "panic", "hookText": "", "ending": "Cloud over Tum, 1-2-3, share, follow, COMMENT KARO 1, 2 YA 3, end card.", "drift": "Line 1 shortened with the creator's OK; all other words unchanged.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": BEATS[i], "gap": ""} for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [CAST[k] for k in ("c_tum", "c_dadi", "c_bunty", "c_neta")],
        "voice": {"audioDuration": R2(card + 1.8), "source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, **q["voice"], "geminiVoices": GEMINI_VOICES, "batch": BATCH},
        "shots": [shot(1, 0, "world3d", "one continuous 3D scene, see scene.js"), shot(2, card, "mascot", "end card")], "sounds": sounds(a) if real else [],
        "post": {"title": "Park mein chhatta toot gaya! Tum kiski sunoge?", "caption": CAPTION, "description": "1, 2 ya 3? Comment karo. #survival #paheli #hindireels",
                 "hashtags": "#survival #paheli #relatable #hindireels", "ask": "", "pinned": "Kal ka jawaab chahiye? Follow karo! 👇 Apna answer (1, 2 ya 3) yahan likho!", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
        "hud": dict(
            series="Gyan ChorDas", tag="Gyan #15", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!",
            phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": a["l3"]}), dict(phase="CTA", **{"from": a["l8"]}), dict(phase="OUTRO", **{"from": card})],
            objective=dict(text="DANGK SE BACHO"),
            meter=dict(label="JHUND", targets=[dict(at=0, to=55), dict(at=a["baadal"], to=64), dict(at=a["l3"], to=70), dict(at=a["l4"], to=81), dict(at=a["l5"], to=92), dict(at=a["l6"], to=98)]),
            options=[dict(n=1, text="BILKUL MAT HILO", at=R2(a["l3"] + 0.1), hi=[[a["n1"], W2]]), dict(n=2, text="PAANI MEIN KOOD JAO", at=R2(a["l4"] + 0.1), hi=[[W2, a["n3"]]]), dict(n=3, text="CHEHRA DHAK KAR BHAAGO", at=R2(a["l5"] + 0.1), hi=[[a["n3"], R2(a["n3"] + 0.5)]])],
            cards=[c(["CHHATTA TOOT GAYA!"], -1, a["l3"] - 0.1, accent="#ff4d4d", y=350, size=96), c(["SAINKDON MADHUMAKKHIYAN!"], -1, a["l3"] - 0.1, y=438, size=62),
                   c(["TUM"], a["tum"], a["n1"], accent="#ffd23f", arrow=True, y=360, size=120), c(["1, 2 YA 3?"], a["n1"], a["l7"], accent="#ffd23f", pulse=True, y=400, size=140),
                   c(["FOLLOW KARO!"], a["l8"], a["aur"], accent="#7ee08a", y=335, size=106), c(["COMMENT KARO", "1, 2 YA 3"], a["aur"], card, accent="#7ee08a", arrow=True, pulse=True, y=520, size=116)],
            followCta=dict(y=615, tapAt=R2(W(7, "karo")), to=a["aur"])),
    }
    json.dump(p, open(TMP, "w"), indent=1, ensure_ascii=False)
    if "--voice-only" in sys.argv:
        voice(TMP)
    print(sum(map(len, words)), "words, total", round(card + 1.9, 1), "s", a)


if __name__ == "__main__":
    main()
