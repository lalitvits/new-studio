#!/usr/bin/env python3
"""Gyan #13 Part 2 · Kutton Ne Gher Liya: Sahi Jawaab (real look, engine v2, 3D night gali of Part 1, seamless loop, no end card)

Answer: 1, Priya: slow down and stop, no staring, stay calm, wait. Dogs chase what moves; this is common advice, not an official
Indian guideline, so the video does not promise that it always works.
Wrong 2: speed keeps the chase going, and the bend is ahead. Wrong 3: a kick puts the foot at the teeth and unbalances the scooty
(SGI motorcycle handbook, Canada: do not kick). Bite: soap and water at least 15 minutes, then medical care and vaccine (WHO).
Script approved 2026-12-31. The username of the one right answer is not known: no shoutout until the creator sends the handle (WINNERS).

Run:  python3 projects/gyan-13-part2/make_project.py --voice-only   (Gemini voice: ONE request, cached)
      python3 projects/gyan-13-part2/make_project.py --no-voice     (rebuild HUD, cues and sounds on the saved voice)
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-13-part2"
P1 = json.load(open(os.path.join(ROOT, "projects", "gyan-13", "gyan-13.json")))
WINNERS = []

LINES = [
    ("NARRATOR", "5 kutte scooty ke peeche pad gaye! Dekho, kiski salah sahi thi!",
     "पाँच कुत्ते स्कूटी के पीछे पड़ गए! देखो, किसकी सलाह सही थी!"),
    ("NARRATOR", "Number 2, full race? Galat! Jitna tez bhaagoge, utna peecha karenge, aur aage mod par seedha deewar!",
     "नंबर दो, फ़ुल रेस? गलत! जितना तेज़ भागोगे, उतना पीछा करेंगे, और आगे मोड़ पर सीधा दीवार!"),
    ("NARRATOR", "Number 3, horn aur laat? Galat! Kutte aur bhadkenge, aur pair seedha daanton ke paas!",
     "नंबर तीन, हॉर्न और लात? गलत! कुत्ते और भड़केंगे, और पैर सीधा दाँतों के पास!"),
    ("PRIYA", "Sahi jawaab, number 1! Race chhodo, speed dheemi karo, aur gaadi rok do!",
     "सही जवाब, नंबर एक! रेस छोड़ो, स्पीड धीमी करो, और गाड़ी रोक दो!"),
    ("PRIYA", "Kutte bhaagti cheez ke peeche bhaagte hain. Gaadi ruki, toh khel khatam!",
     "कुत्ते भागती चीज़ के पीछे भागते हैं। गाड़ी रुकी, तो खेल खतम!"),
    ("PRIYA", "Aankhon mein mat ghooro, shaant raho, aur unke hatne ka intezaar karo!",
     "आँखों में मत घूरो, शांत रहो, और उनके हटने का इंतज़ार करो!"),
    ("TUM", "Arre... sach mein chale gaye!", "अरे... सच में चले गए!"),
    ("NARRATOR", "Kaat le, toh 15 minute sabun-paani se dhoyo, aur turant rabies ka teeka lagwao!",
     "काट ले, तो पंद्रह मिनट साबुन-पानी से धोओ, और तुरंत रेबीज़ का टीका लगवाओ!"),
    ("NARRATOR", "Agli paheli ke liye follow karo! Aur ye video us dost ko bhejo, jo raat ko nikla, aur...",
     "अगली पहेली के लिए फ़ॉलो करो! और ये वीडियो उस दोस्त को भेजो, जो रात को निकला, और..."),
]
BEATS = [0.1, 0.1, 0.15, 0.05, 0.1, 0.5, 0.35, 0.1, 0]  # 0.5 s of quiet before Tum: the dogs really go
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.95}, "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 0.95},
             "TUM": {"speaker": "A", "pitch": 1.5, "tempo": 0.95}},
    "style": "Aman narrates fast and urgent, like a live emergency at night. Riya is a calm, firm, quick young woman explaining what to do. "
             "Aman's line that starts with Arre is a young man whispering in amazed relief. "
             "Aman's very last line ends unfinished on aur, the voice held up as if the sentence goes straight on.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PRIYA": ["hi+f4", 185, 60], "TUM": ["hi+m1", 165, 45]}
CAPTION = ("Raat ko kutte scooty ke peeche pad jaayein toh kya karein? Sahi jawaab: 1 ✅\n\n"
           "✅ 1. Race chhodo, speed dheemi karo, gaadi rok do. Aankhon mein mat ghooro, shaant raho, unke hatne ka intezaar karo.\n"
           "❌ 2. Full race: jitna tez bhaagoge, utna peecha karenge, aur mod par gir sakte ho.\n"
           "❌ 3. Horn + laat: kutte aur bhadakte hain, pair daanton ke paas jaata hai, balance bigadta hai.\n\n"
           "⚠️ Kaat le toh zakhm ko kam se kam 15 minute sabun aur paani se dhoyo, aur turant doctor se rabies ka teeka lagwao.")


def project():
    s = {k: v for k, v in P1["series"].items() if k != "cues"}
    return {
        "id": "p_gyan13p2", "name": "Gyan #13 Part 2 · Kutton Ne Gher Liya: Sahi Jawaab", "created": "2026-12-31T00:00:00Z",
        "series": dict(s, engine="v2", world3d=f"projects/{NAME}/scene.js", captionColors=dict(s["captionColors"], TUM="#7ec8ff")),
        "ideas": [{"title": "Part 2: stop, and the chase is over", "feeling": "panic, then relief", "structure": "wrong, wrong, right, proof",
                   "pain": "everyone has been chased by street dogs at night", "sendTo": "the friend who rides home late", "hero": "Tum",
                   "twist": "they really walk away", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #13 Part 2 · Kutton Ne Gher Liya: Sahi Jawaab", "limit": 45, "wps": 3.2,
                   "frame0": "Tum on the scooty, screaming, with five dogs at his feet", "feeling": "panic, then relief", "hookText": "",
                   "ending": "jo raat ko nikla, aur... straight into line 1. No end card.",
                   "drift": "Same three answers as Part 1. New: why dogs chase, the bite first aid, the loop.",
                   "lines": [{"speaker": sp, "text": t, "voiceText": v, "punch": False, "beatAfter": BEATS[i], "gap": ""} for i, (sp, t, v) in enumerate(LINES)],
                   "versions": []},
        "score": P1["score"], "characters": P1["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "placeholderVoices": ESPEAK, "batch": BATCH,
                  "geminiVoices": {"NARRATOR": ["Puck", ""], "PRIYA": ["Kore", ""], "TUM": ["Puck", ""]}},
        "shots": [], "sounds": [], "winners": WINNERS,
        "post": {"title": "Raat ko kutte peeche pad jaayein toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 1. #gyan #streetdogs #survival", "hashtags": "#streetdogs #scooty #survival #paheli #hindireels",
                 "ask": "Ye video us dost ko bhejo jo raat ko scooty chalata hai! 🛵",
                 "pinned": "Kal nayi paheli aayegi! Follow karo 👇 Kya tumhare peeche kabhi kutte pade hain?", "coverTime": 0},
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
