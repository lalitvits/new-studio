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
    clock = estimate()
    words = [l[1].split() for l in LINES]
    start = [sum(len(w) for w in words[:i]) for i in range(len(words))]

    def W(line, w, nth=0):
        return clock[start[line] + [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]]["t"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    end = clock[-1]["end"]
    a = dict(ball=W(0, "ball"), chhatte=W(0, "chhatte"), l2=clock[start[1]]["t"], baadal=W(1, "baadal"), jhapat=W(1, "jhapat"), l3=clock[start[2]]["t"], l4=clock[start[3]]["t"], kood=W(3, "kood"),
             l5=clock[start[4]]["t"], seedhi=W(4, "seedhi"), kamre=W(4, "kamre"), l6=clock[start[5]]["t"], jhund=clock[start[5]]["t"] + 0.35, tum=W(5, "tum"), n1=W(5, "1"), l7=clock[start[6]]["t"],
             l8=clock[start[7]]["t"], aur=W(7, "Aur"), card=end + 0.45, end=end + 0.45)
    a = {k: R2(v) for k, v in a.items()}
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
                   "feeling": "panic", "hookText": "", "ending": "Cloud over Tum, 1-2-3, share, follow, COMMENT KARO 1, 2 YA 3, end card.", "drift": "Creator's words unchanged.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": BEATS[i], "gap": ""} for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [CAST[k] for k in ("c_tum", "c_dadi", "c_bunty", "c_neta")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES, "batch": BATCH},
        "shots": [shot(1, 0, "world3d", "one continuous 3D scene, see scene.js"), shot(2, card, "mascot", "end card")], "sounds": [],
        "post": {"title": "Park mein chhatta toot gaya! Tum kiski sunoge?", "caption": CAPTION, "description": "1, 2 ya 3? Comment karo. #survival #paheli #hindireels",
                 "hashtags": "#survival #paheli #relatable #hindireels", "ask": "", "pinned": "Kal ka jawaab chahiye? Follow karo! 👇 Apna answer (1, 2 ya 3) yahan likho!", "coverTime": 0},
        "checks": {}, "approvals": {"script": False, "sheets": False},
        "hud": dict(
            series="Gyan ChorDas", tag="Gyan #15", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!",
            phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": a["l3"]}), dict(phase="CTA", **{"from": a["l8"]}), dict(phase="OUTRO", **{"from": card})],
            objective=dict(text="DANGK SE BACHO"),
            meter=dict(label="JHUND", targets=[dict(at=0, to=55), dict(at=a["baadal"], to=64), dict(at=a["l3"], to=70), dict(at=a["l4"], to=81), dict(at=a["l5"], to=92), dict(at=a["l6"], to=98)]),
            options=[dict(n=1, text="BILKUL MAT HILO", at=R2(a["l3"] + 0.1)), dict(n=2, text="PAANI MEIN KOOD JAO", at=R2(a["l4"] + 0.1)), dict(n=3, text="CHEHRA DHAK KAR BHAAGO", at=R2(a["l5"] + 0.1))],
            cards=[c(["CHHATTA TOOT GAYA!"], -1, a["l3"] - 0.1, accent="#ff4d4d", y=350, size=96), c(["SAINKDON MADHUMAKKHIYAN!"], -1, a["l3"] - 0.1, y=438, size=62),
                   c(["TUM"], a["tum"], a["n1"], accent="#ffd23f", arrow=True, y=360, size=120), c(["1, 2 YA 3?"], a["n1"], a["l7"], accent="#ffd23f", pulse=True, y=400, size=140),
                   c(["FOLLOW KARO!"], a["l8"], a["aur"], accent="#7ee08a", y=335, size=106), c(["COMMENT KARO", "1, 2 YA 3"], a["aur"], card, accent="#7ee08a", arrow=True, pulse=True, y=520, size=116)],
            followCta=dict(y=615, tapAt=R2(W(7, "karo")), to=a["aur"])),
    }
    json.dump(p, open(TMP, "w"), indent=1, ensure_ascii=False)
    if "--voice-only" in sys.argv:
        voice(TMP)
    print(sum(map(len, words)), "words, estimated", round(card + 1.9, 1), "s", a)


if __name__ == "__main__":
    main()
