#!/usr/bin/env python3
"""Gyan #15 · Bike Accident: Helmet Utaarein Ya Nahi? (Hard Survival Paheli, real look, engine v2, one 3D evening road)

Answer (for Part 2): 3, Dadi. Unconscious but breathing after a crash: leave the helmet on, open the visor and watch the breathing, keep
head and neck still, stop the traffic, call 108 / 112. Helmet off only if he cannot breathe or needs CPR (two people, neck held).
Wrong 1: pulling a tight helmet tugs a neck that may be broken. Wrong 2: lifting him bends the spine; move only for fire or traffic that
cannot be stopped. Creator's script and answer key, words unchanged. "90% log" is the creator's line, there is no source for the number.
Script, frame 0 and camera plan approved 2026-12-31 with 3 changes: Tum looks at all three options in the freeze, topic words in the
caption's first line, "112 par call karo" at the end of the caption.

Run:  python3 projects/gyan-15/make_project.py --voice-only   (Gemini voice: ONE request, cached)
      python3 projects/gyan-15/make_project.py --no-voice     (rebuild cues, HUD and sounds on the saved voice)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-15"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Shaam ko tumhare saamne ek bike slip ho gayi!", "शाम को तुम्हारे सामने एक बाइक स्लिप हो गई!"),
    ("NARRATOR", "Rider helmet pehne sadak par behosh pada hai, uski dheemi saans chal rahi hai, par peeche se traffic aa raha hai aur log chillane lage hain!",
     "राइडर हेलमेट पहने सड़क पर बेहोश पड़ा है, उसकी धीमी साँस चल रही है, पर पीछे से ट्रैफ़िक आ रहा है और लोग चिल्लाने लगे हैं!"),
    ("BUNTY", "Pehle helmet utaaro, ghutan se behosh ho gaya toh saans ruk jayegi!", "पहले हेलमेट उतारो, घुटन से बेहोश हो गया तो साँस रुक जाएगी!"),
    ("NETA", "Helmet mat chhedo, bas utha kar footpath par side mein lita do!", "हेलमेट मत छेड़ो, बस उठा कर फ़ुटपाथ पर साइड में लिटा दो!"),
    ("DADI", "Na helmet utaaro, na hilao! Visor kholo, traffic roko aur 108 bulao!", "ना हेलमेट उतारो, ना हिलाओ! वाइज़र खोलो, ट्रैफ़िक रोको और एक सौ आठ बुलाओ!"),
    ("NARRATOR", "90% log yahan bhalai ke chakkar mein badi galti karte hain, tum kiski sunoge: 1, 2 ya 3?",
     "नब्बे परसेंट लोग यहाँ भलाई के चक्कर में बड़ी गलती करते हैं, तुम किसकी सुनोगे: एक, दो या तीन?"),
    ("NARRATOR", "Yeh us dost ko bhejo jo roz bike ya scooter chalata hai!", "ये उस दोस्त को भेजो जो रोज़ बाइक या स्कूटर चलाता है!"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!", "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
BEATS = [0.15, 0.3, 0.3, 0.3, 0.35, 0.25, 0.2, 0]  # extra pause after each line (seconds)
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "NETA": ["Puck", ""], "DADI": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.86}, "NETA": {"speaker": "A", "pitch": -3, "tempo": 0.86},
             "DADI": {"speaker": "B", "pitch": -2, "tempo": 0.86}, "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.86}},
    "style": "Aman narrates fast and urgent, like an accident happening right now in front of him. His line that starts with Pehle is a shouting, "
             "panicked, over-confident boy. His line that starts with Helmet mat is a loud, bossy, very sure local politician. Riya's line is a "
             "firm grandmother shouting orders at a crowd.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "NETA": ["hi+m1", 165, 30], "DADI": ["hi+f2", 172, 40], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 Bike accident: helmet utaarein ya nahi?\n\n"
           "Bike ya scooter chalane wale har dost aur family member ko yeh zaroor bhejo! Part 2 kal aayega, follow kar lo taaki miss na ho.\n\n"
           "⚠️ Asli accident mein turant 112 par call karo.")


def project():
    return {
        "id": "p_gyan15", "name": "Gyan #15 · Bike Accident: Helmet Utaarein Ya Nahi?", "created": "2026-12-31T00:00:00Z",
        "series": dict(G3["series"], look="real", engine="v2", world3d="projects/gyan-15/scene.js", captionColors=dict(COLORS, BUNTY="#d9e86a", NETA="#f0c86a", DADI="#ffb3c1")),
        "ideas": [{"title": "Crashed rider, helmet on: take it off, carry him, or leave him still", "feeling": "panic", "structure": "situation, 3 advisers, viewer picks",
                   "pain": "everyone has seen a bike slip and a crowd that lifts the rider", "sendTo": "the friend who rides every day", "hero": "Tum",
                   "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #15 · Bike Accident: Helmet Utaarein Ya Nahi?", "limit": 42, "wps": 3.2,
                   "frame0": "Evening road: the bike slides past with sparks, the helmeted rider is on the asphalt, Tum screams and reaches out",
                   "feeling": "panic", "hookText": "", "ending": "Freeze on Tum, 1-2-3, share, follow, COMMENT KARO 1, 2 YA 3, end card.",
                   "drift": "Creator's words unchanged.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": BEATS[i], "gap": ""} for i, (sp, tx, vt) in enumerate(LINES)],
                   "versions": []},
        "score": {k: {"v": v, "r": ""} for k, v in dict(hook=2, open=2, escalation=1, specific=2, twist=1, reaction=1, ending=2, length=2).items()},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_neta", "c_dadi", "c_bunty", "c_rohan", "c_chacha", "c_priya", "c_papa")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Bike accident: helmet utaarein ya nahi? Tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #roadsafety #paheli #hindireels", "hashtags": "#roadsafety #survival #paheli #hindireels",
                 "ask": "", "pinned": "Kal ka jawaab chahiye? Follow karo! 👇 Apna answer (1, 2 ya 3) yahan likho!", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }


def voice(tmp):
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)


# where each line's clip starts and ends in gyan-14.wav (from the voice step, exact)
CLIPS = [(0.27, 3.61), (3.99, 9.82), (10.38, 13.79), (14.37, 18.65), (19.19, 21.94), (22.54, 25.41), (25.90, 28.37), (28.83, 32.75)]


def clock_fix(p):
    """Real word times from the Word clock action (words.json). Whisper pulls a line's first word into the pause before it: put it on the clip."""
    sys.path.insert(0, os.path.join(ROOT, "render"))
    import align_words  # noqa: E402
    clock, p["voice"]["heard"] = align_words.align(p, json.load(open(os.path.join(HERE, "words.json"))))
    i = 0
    for li, l in enumerate(p["script"]["lines"]):
        n, (a, b) = len(l["text"].split()), CLIPS[li]
        c = clock[i:i + n]
        c[0]["t"] = a
        for k in range(1, n):
            c[k]["t"] = round(min(max(c[k]["t"], c[k - 1]["t"] + 0.09), b - 0.09 * (n - k)), 3)
        for k in range(n):
            c[k]["end"] = round(c[k + 1]["t"] - 0.01 if k + 1 < n else b, 3)
        i += n
    p["voice"].update(clock=clock, source="whisper")


def main():
    p, tmp = project(), os.path.join(HERE, NAME + ".json")
    if "--no-voice" in sys.argv:
        old = json.load(open(tmp))["voice"]
        p["voice"].update({k: old[k] for k in ("source", "clock", "heard", "audioName", "offset", "engine", "audioDuration") if k in old})
        clock_fix(p)
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
    else:
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
        voice(tmp)
    if "--voice-only" in sys.argv:
        return
    from build import build
    build(json.load(open(tmp)), tmp, HERE, NAME)


if __name__ == "__main__":
    main()
