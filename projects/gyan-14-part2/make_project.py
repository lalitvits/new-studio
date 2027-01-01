#!/usr/bin/env python3
"""Gyan #14 Part 2 · Cooker Ki Seeti Jam: Sahi Jawaab (real look, engine v2, 3D kitchen of Part 1, seamless loop, no end card)

Answer: 2, Dadi: the gas is off, do not touch the cooker, leave the kitchen, let it cool on its own (Presto manual: turn off the burner,
do not move the cooker, allow the pressure to drop of its own accord; leaving the room is our own extra caution).
Wrong 1: lifting the whistle sends boiling steam and daal at the hand and face. Wrong 3: carries a cooker that may burst at the chest.
Last tip (Hawkins safeguards): check that the vent tube is clear before closing the lid.
Script approved 2027-01-01. No usernames of right answers sent yet: no shoutout (WINNERS).

Run:  python3 projects/gyan-14-part2/make_project.py --voice-only   (Gemini voice: ONE request, cached)
      python3 projects/gyan-14-part2/make_project.py --no-voice     (rebuild HUD, cues and sounds on the saved voice)
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-14-part2"
P1 = json.load(open(os.path.join(ROOT, "projects", "gyan-14", "gyan-14.json")))
WINNERS = []

LINES = [
    ("NARRATOR", "Cooker ki seeti jaam ho gayi! Dekho, kiski salah sahi thi!", "कुकर की सीटी जाम हो गई! देखो, किसकी सलाह सही थी!"),
    ("NARRATOR", "Number 1, chimte se seeti uthao? Galat! Khaulti bhaap aur daal, seedha haath aur chehre par!",
     "नंबर एक, चिमटे से सीटी उठाओ? गलत! खौलती भाप और दाल, सीधा हाथ और चेहरे पर!"),
    ("NARRATOR", "Number 3, sink mein thanda paani? Galat! Phatne wala cooker, aur tumne seene se laga liya!",
     "नंबर तीन, सिंक में ठंडा पानी? गलत! फटने वाला कुकर, और तुमने सीने से लगा लिया!"),
    ("DADI", "Sahi jawaab, number 2! Gas band hai na? Toh chhoona mat, seedha kitchen se baahar!",
     "सही जवाब, नंबर दो! गैस बंद है ना? तो छूना मत, सीधा किचन से बाहर!"),
    ("DADI", "Aanch band, toh cooker thanda hoga, aur pressure apne aap girega!", "आँच बंद, तो कुकर ठंडा होगा, और प्रेशर अपने आप गिरेगा!"),
    ("DADI", "Poora thanda hone tak dhakkan mat kholna!", "पूरा ठंडा होने तक ढक्कन मत खोलना!"),
    ("TUM", "Dadi... daal bach gayi?", "दादी... दाल बच गई?"),
    ("DADI", "Daal chhodo, tu bach gaya!", "दाल छोड़ो, तू बच गया!"),
    ("NARRATOR", "Agli paheli ke liye follow karo! Ye video khud khana banane wale dost ko bhejo. Aur pakaane se pehle seeti ki nali check karo, warna...",
     "अगली पहेली के लिए फ़ॉलो करो! ये वीडियो ख़ुद खाना बनाने वाले दोस्त को भेजो। और पकाने से पहले सीटी की नली चेक करो, वरना..."),
]
BEATS = [0.1, 0.1, 0.15, 0.1, 0.1, 0.45, 0.25, 0.6, 0]  # 0.6 s held on Tum's face after the joke
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.95}, "DADI": {"speaker": "B", "pitch": -2, "tempo": 0.95},
             "TUM": {"speaker": "A", "pitch": 1.5, "tempo": 0.95}},
    "style": "Aman narrates fast and urgent, like a live emergency. Riya is a bossy, loving, quick-witted grandmother who knows exactly what to do. "
             "Aman's line that starts with Dadi is a timid, hungry young man asking in a small voice. Riya answers it dry and funny. "
             "Aman's very last line ends unfinished on varna, the voice held up as if the sentence goes straight on.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "DADI": ["hi+f2", 172, 40], "TUM": ["hi+m1", 165, 45]}
CAPTION = ("Cooker ki seeti jaam ho jaaye toh kya karein? Sahi jawaab: 2 ✅\n\n"
           "✅ 2. Gas band karo, cooker ko chhuo mat, kitchen se baahar jao. Thanda hone par pressure apne aap girta hai.\n"
           "❌ 1. Chimte se seeti uthana: khaulti bhaap aur daal seedha haath aur chehre par.\n"
           "❌ 3. Sink mein thanda paani: phatne wala cooker seene se lagakar chalna sabse khatarnak hai.\n\n"
           "⚠️ Poora thanda hone tak dhakkan mat kholo. Har baar pakaane se pehle seeti ki nali saaf hai ya nahi, check karo.")


def project():
    s = {k: v for k, v in P1["series"].items() if k != "cues"}
    return {
        "id": "p_gyan14p2", "name": "Gyan #14 Part 2 · Cooker Ki Seeti Jam: Sahi Jawaab", "created": "2027-01-01T00:00:00Z",
        "series": dict(s, engine="v2", world3d=f"projects/{NAME}/scene.js", captionColors=dict(s["captionColors"], TUM="#7ec8ff")),
        "ideas": [{"title": "Part 2: gas off, hands off, get out", "feeling": "panic, then relief and a laugh", "structure": "wrong, wrong, right, joke",
                   "pain": "every Indian kitchen has a cooker that scares someone", "sendTo": "the friend who cooks for himself", "hero": "Tum",
                   "twist": "he asks about the daal", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #14 Part 2 · Cooker Ki Seeti Jam: Sahi Jawaab", "limit": 42, "wps": 3.0,
                   "frame0": "Tum screams, hands on his head, the jammed cooker shaking in front of him", "feeling": "panic, then relief and a laugh", "hookText": "",
                   "ending": "seeti ki nali check karo, warna... straight into line 1. No end card.",
                   "drift": "Same three answers as Part 1. New: why Dadi is right, when to open the lid, the daal joke, the nali tip, the loop.",
                   "lines": [{"speaker": sp, "text": t, "voiceText": v, "punch": False, "beatAfter": BEATS[i], "gap": "", **({"tempo": 0.82} if i == 8 else {})} for i, (sp, t, v) in enumerate(LINES)],
                   "versions": []},
        "score": P1["score"], "characters": P1["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "placeholderVoices": ESPEAK, "batch": BATCH,
                  "geminiVoices": {"NARRATOR": ["Puck", ""], "DADI": ["Kore", ""], "TUM": ["Puck", ""]}},
        "shots": [], "sounds": [], "winners": WINNERS,
        "post": {"title": "Cooker ki seeti jaam ho jaaye toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 2. #gyan #cooker #survival", "hashtags": "#kitchenhacks #cooker #survival #paheli #hindireels",
                 "ask": "Ye video us dost ko bhejo jo khud khana banata hai! 🍲",
                 "pinned": "Kal nayi paheli aayegi! Follow karo 👇 Kya tumhare ghar ka cooker kabhi jaam hua hai?", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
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
