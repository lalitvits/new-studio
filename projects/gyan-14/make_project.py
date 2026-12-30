#!/usr/bin/env python3
"""Gyan #14 · Cooker Ki Seeti Jam Ho Gayi! (Survival Paheli, real look, engine v2, front-counter cooker)

Answer (for Part 2): 2, Dadi. The gas is already off, so nothing heats it any more: leave the kitchen, do not touch it, let it cool and
lose its pressure on its own. Lifting the whistle (1) puts hand and face over the vent; carrying it to the sink (3) brings a cooker that
may burst to the chest, and cold water shocks the stressed lid. Creator's script and answer key, words unchanged.

Run:  python3 projects/gyan-14/make_project.py --voice-only   (Gemini voice: ONE request, cached)
      python3 projects/gyan-14/make_project.py --no-voice     (rebuild shots, HUD and sounds on the saved voice)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-14"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Dopahar ko daal banate waqt achanak cooker ki seeti bilkul jaam ho gayi!", "दोपहर को दाल बनाते वक़्त अचानक कुकर की सीटी बिल्कुल जाम हो गई!"),
    ("NARRATOR", "Tumne turant gas band kar di, par rubber side se phoolne laga hai, tez phuss-phuss ki awaaz aa rahi hai aur dhakkan kaamp raha hai!",
     "तुमने तुरंत गैस बंद कर दी, पर रबर साइड से फूलने लगा है, तेज़ फुस्स-फुस्स की आवाज़ आ रही है और ढक्कन काँप रहा है!"),
    ("NETA", "Option 1: Chimte se seeti halke se uthao, bhap nikalte hi sab shaant!", "ऑप्शन एक! चिमटे से सीटी हल्के से उठाओ, भाप निकलते ही सब शांत!"),
    ("DADI", "Option 2: Khabardaar kisi ne chhua! Kitchen se seedha baahar bhaago!", "ऑप्शन दो! ख़बरदार किसी ने छुआ! किचन से सीधा बाहर भागो!"),
    ("NARRATOR", "Ruko! Sahi jawaab kal milega, abhi follow karo!", "रुको! सही जवाब कल मिलेगा, अभी फ़ॉलो करो!"),
    ("BUNTY", "Rukne se phatega! Option 3: Sink mein le jaakar thanda paani chala do!", "रुकने से फटेगा! ऑप्शन तीन! सिंक में ले जाकर ठंडा पानी चला दो!"),
    ("NARRATOR", "Pressure badh raha hai, tum kiski sunoge: 1, 2 ya 3?", "प्रेशर बढ़ रहा है, तुम किसकी सुनोगे: एक, दो या तीन?"),
    ("NARRATOR", "Jaldi comment karo, kyunki yeh kisi ke bhi saath ho sakta hai, jaise...", "जल्दी कमेंट करो, क्योंकि ये किसी के भी साथ हो सकता है, जैसे..."),
]
BEATS = [0.15, 0.3, 0.3, 0.1, 0.05, 0.35, 0.25, 0]  # extra pause after each line (seconds)
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "NETA": ["Puck", ""], "DADI": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.83}, "NETA": {"speaker": "A", "pitch": -3, "tempo": 0.83},
             "DADI": {"speaker": "B", "pitch": -2, "tempo": 0.83}, "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.83}},
    "style": "Aman narrates fast and panicked, like an emergency happening right now. His line that starts with Option ek is a loud, smug, very sure "
             "local politician. His line that starts with Rukne is a shouting, over-confident boy. Riya's line is a panicked grandmother shouting a warning. Aman's line that starts with Ruko is a sudden loud STOP. His very last line ends unfinished on the word jaise, voice held up as if the sentence goes on.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "NETA": ["hi+m1", 165, 30], "DADI": ["hi+f2", 172, 40], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇\n"
           "Hostel ya flat mein khud khana banane wale dost ko bhejo! Part 2 kal aayega—follow kar lo taaki miss na ho.")


def project():
    return {
        "id": "p_gyan14", "name": "Gyan #14 · Cooker Ki Seeti Jam Ho Gayi!", "created": "2026-12-29T00:00:00Z",
        "series": dict(G3["series"], look="real", engine="v2", captionColors=dict(COLORS, BUNTY="#d9e86a", NETA="#f0c86a", DADI="#ffb3c1")),
        "ideas": [{"title": "Jammed cooker: lift the whistle, get out, or cold water", "feeling": "panic", "structure": "situation, 3 advisers, viewer picks",
                   "pain": "every Indian kitchen has a cooker that scares someone", "sendTo": "the friend who cooks for himself", "hero": "Tum",
                   "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #14 · Cooker Ki Seeti Jam Ho Gayi!", "limit": 42, "wps": 3.0,
                   "frame0": "Kitchen: Tum screams, hands on his head; the cooker in front of him shakes, whistle stuck, steam from the bulging rubber",
                   "feeling": "panic", "hookText": "", "ending": "Tum frozen, 1-2-3, share, follow, COMMENT KARO 1, 2 YA 3, end card.",
                   "drift": "Creator's words unchanged. Frame 0 shows Tum with the cooker instead of the cooker alone.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": BEATS[i], "gap": ""} for i, (sp, tx, vt) in enumerate(LINES)],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_neta", "c_dadi", "c_bunty", "c_rohan")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Cooker ki seeti jaam ho gayi! Tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #cooker #paheli #hindireels", "hashtags": "#kitchenhacks #paheli #survival #hindireels",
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
