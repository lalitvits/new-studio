#!/usr/bin/env python3
"""Gyan #15 · Toofan Mein Baal Khade Ho Gaye! (Hard Survival Paheli, real look, engine v2, 3D park, seamless loop, no end card)

Answer (for Part 2): 2, Neta ji. A closed hard-top metal car carries the charge round the outside (the metal body, not the tyres).
Wrong 1: an open-sided pavilion does not enclose you: side flash and ground current. Wrong 3: lying flat puts the chest in the ground current.

Run:  python3 projects/gyan-15/make_project.py --voice-only   (Gemini voice: ONE request, cached)
      python3 projects/gyan-15/make_project.py --no-voice     (rebuild HUD, cues and sounds on the saved voice)
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-15"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = {c["id"]: c for c in json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]}
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Shaam ko ground mein match ke beech achanak kaale baadal ghir aaye aur tumhare sar ke saare baal apne aap khade ho gaye!",
     "शाम को ग्राउंड में मैच के बीच अचानक काले बादल घिर आए और तुम्हारे सर के सारे बाल अपने आप खड़े हो गए!"),
    ("NARRATOR", "Hawa mein zzzzt ki awaaz aa rahi hai, agle kuch second mein yahin bijli girne wali hai!",
     "हवा में ज़्ज़्ज़्ट की आवाज़ आ रही है, अगले कुछ सेकंड में यहीं बिजली गिरने वाली है!"),
    ("BUNTY", "Option 1: Maidan chhodo! Saamne park ki khuli cement chhatri mein aao, pakki chhat se bach jaoge!",
     "ऑप्शन एक! मैदान छोड़ो! सामने पार्क की खुली सीमेंट छतरी में आओ, पक्की छत से बच जाओगे!"),
    ("NETA", "Option 2: Chhatri chhodo! Band car mein baitho, sheeshe band karo aur andar koi metal mat chhuo!",
     "ऑप्शन दो! छतरी छोड़ो! बंद कार में बैठो, शीशे बंद करो और अंदर कोई मेटल मत छुओ!"),
    ("NARRATOR", "Ruko! Sahi jawaab kal milega, abhi follow karo!", "रुको! सही जवाब कल मिलेगा, अभी फ़ॉलो करो!"),
    ("DADI", "Option 3: Car ka metal bijli kheenchega! Seedhe ghaas par flat let jao, height kam rahegi!",
     "ऑप्शन तीन! कार का मेटल बिजली खींचेगा! सीधे घास पर फ़्लैट लेट जाओ, हाइट कम रहेगी!"),
    ("NARRATOR", "Aasmaan phatne wala hai, tum kiski sunoge: 1, 2 ya 3?", "आसमान फटने वाला है, तुम किसकी सुनोगे: एक, दो या तीन?"),
    ("NARRATOR", "Jaldi comment karo! Aur us dost ko bhejo jo tez baarish mein bhi ground ka match nahi chhodta, kyunki...",
     "जल्दी कमेंट करो! और उस दोस्त को भेजो जो तेज़ बारिश में भी ग्राउंड का मैच नहीं छोड़ता, क्योंकि..."),
]
BEATS = [0.05, 0.15, 0.1, 0.1, 0.05, 0.15, 0.15, 0]
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.88}, "NETA": {"speaker": "A", "pitch": -3, "tempo": 0.88},
             "DADI": {"speaker": "B", "pitch": -2, "tempo": 0.88}, "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.88}},
    "style": "Aman narrates fast and panicked, like an emergency happening right now. His line that starts with Option ek is a shouting, over-confident boy. "
             "His line that starts with Option do is a loud, smug, very sure local politician. Riya's line is a panicked grandmother shouting a warning. "
             "Aman's line that starts with Ruko is a sudden loud STOP. His very last line ends unfinished on kyunki, the voice held up as if the sentence goes straight on.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "NETA": ["hi+m1", 165, 30], "DADI": ["hi+f2", 172, 40], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Comment karo 1, 2 ya 3 👇 Baal khade = bijli girne wali hai!\n\n"
           "Barish aur toofan mein park ya picnic jaane wale doston aur family ko bhejo! Part 2 kal aayega, follow kar lo.")


def project():
    return {
        "id": "p_gyan15", "name": "Gyan #15 · Toofan Mein Baal Khade Ho Gaye!", "created": "2026-12-30T00:00:00Z",
        "series": dict(G3["series"], look="real", engine="v2", world3d="projects/gyan-15/scene.js", cinema={"mood": "night"},
                       captionColors=dict(COLORS, BUNTY="#d9e86a", NETA="#f0c86a", DADI="#ffb3c1")),
        "ideas": [{"title": "Hair stands up in a storm: pavilion, car or lie flat?", "feeling": "panic", "structure": "situation, 3 advisers, viewer picks",
                   "pain": "everyone has played on in the rain", "sendTo": "the friend who never leaves the match", "hero": "Tum", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #15 · Toofan Mein Baal Khade Ho Gaye!", "limit": 45, "wps": 3.0,
                   "frame0": "Tum with a cricket bat in the dark ground, every hair standing up, sparks round his head", "feeling": "panic", "hookText": "",
                   "ending": "kyunki... flash, straight into frame 0. No end card.",
                   "drift": "Creator's script. Option numbers spoken; follow ask moved to the middle; end asks joined into one unfinished line that loops.",
                   "lines": [{"speaker": s, "text": t, "voiceText": v, "punch": False, "beatAfter": BEATS[i], "gap": ""} for i, (s, t, v) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [CAST[k] for k in ("c_tum", "c_bunty", "c_neta", "c_dadi")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "placeholderVoices": ESPEAK, "batch": BATCH,
                  "geminiVoices": {"NARRATOR": ["Puck", ""], "NETA": ["Puck", ""], "DADI": ["Kore", ""], "BUNTY": ["Puck", ""]}},
        "shots": [], "sounds": [],
        "post": {"title": "Toofan mein baal khade ho gaye! Tum kiski sunoge?", "caption": CAPTION, "description": "1, 2 ya 3? Comment karo. #survival #paheli #hindireels",
                 "hashtags": "#survival #paheli #facts #hindireels", "ask": "",
                 "pinned": "Kal ka jawaab chahiye? Follow karo! 👇 Apna answer (1, 2 ya 3) yahan likho!", "coverTime": 0},
        "checks": {}, "approvals": {"script": False, "sheets": False},
    }


def main():
    p, tmp = project(), os.path.join(HERE, NAME + ".json")
    if "--no-voice" in sys.argv:
        old = json.load(open(tmp))["voice"]
        p["voice"].update({k: old[k] for k in ("source", "clock", "heard", "audioName", "offset", "engine") if k in old})
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
    else:
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
        env = dict(os.environ)
        env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
        subprocess.run([sys.executable, os.path.join(ROOT, "render", "gemini_voice_batch.py"), tmp, HERE], check=True, env=env)
    if "--voice-only" in sys.argv:
        return
    from build import build
    build(json.load(open(tmp)), tmp, HERE, NAME)


if __name__ == "__main__":
    main()
