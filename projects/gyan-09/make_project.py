#!/usr/bin/env python3
"""Gyan #9 · Dost Ko Achanak Mirgi Ka Daura! (Survival Paheli) - the first video in the 3D set (js/world3d).

Answer (for Part 2): 2, Priya. Clear hard and sharp things away, cushion the head, turn on the side, time it, stay until
they are fully awake. Nothing in the mouth, no shoe or onion, never hold them down, no water. Call 112 if it lasts more
than 5 minutes, comes again, is the first one, or they are hurt. Sources: CDC "First aid for seizures", NHS "What to do
if someone has a seizure", Epilepsy Foundation. "90% log" is the creator's line; there is no source for the number.

Everything between the captions is one continuous 3D scene: projects/gyan-09/scene.js, driven by p.series.cues (seconds,
taken from the real word times).  Run:  python3 projects/gyan-09/make_project.py    (Gemini voice: ONE request, cached)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-09"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "gyan-09", "cast.json")))["characters"]  # Tum + Rohan, Chacha, Priya, Bunty, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Baat karte-karte achanak tumhara dost Rohan zameen par gir gaya, aur uska poora shareer kaampne laga!",
     "बात करते-करते अचानक तुम्हारा दोस्त रोहन ज़मीन पर गिर गया, और उसका पूरा शरीर काँपने लगा!"),
    ("NARRATOR", "Usse mirgi ka daura pada hai! Abhi galat kadam uthaya, toh jaan khatre mein pad sakti hai!",
     "उसे मिर्गी का दौरा पड़ा है! अभी गलत कदम उठाया, तो जान ख़तरे में पड़ सकती है!"),
    ("CHACHA", "Arre, jaldi iske muh mein chammach daalo taaki jeebh na kate, aur naak par joota ya pyaaz sunghao!",
     "अरे, जल्दी इसके मुँह में चम्मच डालो ताकि जीभ ना कटे, और नाक पर जूता या प्याज़ सुंघाओ!"),
    ("PRIYA", "Kuch mat khilao! Aas-paas se nokeeli cheezein hatao, ek karwat par lita do, aur sar ke neeche takiya rakho!",
     "कुछ मत खिलाओ! आस-पास से नुकीली चीज़ें हटाओ, एक करवट पर लिटा दो, और सर के नीचे तकिया रखो!"),
    ("BUNTY", "Nahi! Yeh khud ko chot maar lega! Sab milkar iske haath-pair zor se pakdo, aur chehre par paani maaro!",
     "नहीं! ये ख़ुद को चोट मार लेगा! सब मिलकर इसके हाथ-पैर ज़ोर से पकड़ो, और चेहरे पर पानी मारो!"),
    ("NARRATOR", "90% log ghabrahat mein galat option chunte hain! Tum kiski sunoge?",
     "नब्बे परसेंट लोग घबराहट में गलत ऑप्शन चुनते हैं! तुम किसकी सुनोगे?"),
    ("NARRATOR", "Kal ka jawaab chahiye? Follow karo! Aur jaldi comment karo, 1, 2 ya 3!",
     "कल का जवाब चाहिए? फ़ॉलो करो! और जल्दी कमेंट करो, एक, दो या तीन!"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "CHACHA": ["Algenib", ""], "PRIYA": ["Kore", ""], "BUNTY": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.83},
             "CHACHA": {"speaker": "A", "pitch": -3.5, "tempo": 0.83, "gain": 1},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 0.83},
             "BUNTY": {"speaker": "A", "pitch": 4, "tempo": 0.83}},
    "style": "Aman narrates fast and urgent, like an emergency; his line that starts with Arre is a loud, bossy, panicking uncle; "
             "his line that starts with Nahi is a shouting, over-confident boy. Riya is a calm, firm, quick nursing student.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "CHACHA": ["hi+m1", 165, 30], "PRIYA": ["hi+f4", 185, 60], "BUNTY": ["hi+m3", 190, 80]}
CAPTION = ("Dost ko achanak mirgi ka daura pada, tum kya karoge? Comment karo 1, 2 ya 3 👇\n\n"
           "1️⃣ Muh mein chammach, naak par joota\n2️⃣ Karwat par litao, sar ke neeche takiya\n3️⃣ Haath-pair zor se pakdo\n\n"
           "Sahi jawaab Part 2 mein. Follow kar lo taaki miss na ho.\n"
           "⚠️ Asli emergency mein 112 par call karo.")


def main():
    p = {
        "id": "p_gyan09", "name": "Gyan #9 · Dost Ko Achanak Mirgi Ka Daura!", "created": "2026-12-22T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-09/scene.js", captionColors=dict(COLORS, CHACHA="#ff9c8a", PRIYA="#7fe6dc", BUNTY="#d9e86a")),
        "ideas": [{"title": "Friend has a seizure: spoon + shoe, recovery position, or hold him down?", "feeling": "panic", "structure": "situation → 3 advisers → viewer picks",
                   "pain": "everyone has seen the shoe-to-the-nose remedy", "sendTo": "friends group", "hero": "Tum", "twist": "answer in Part 2", "experiment": True}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #9 · Dost Ko Achanak Mirgi Ka Daura!", "limit": 45, "wps": 3.0,
                   "frame0": "Drawing room in 3D: Rohan stiff on the rug, the chair tipping over, Tum with hands on his head",
                   "feeling": "panic", "hookText": "", "ending": "Everyone argues, TUM, COMMENT KARO 1, 2 YA 3, end card, loop to frame 0.",
                   "drift": "Creator's script, trimmed to fit 45 s.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": REAL,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Dost ko mirgi ka daura pada, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo. #firstaid #paheli #hindireels", "hashtags": "#mirgi #firstaid #paheli #hindireels #gyan",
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

    R2 = lambda x: round(x, 2)  # noqa: E731
    last = len(words[6]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    # every moment the 3D scene reacts to: seconds of the real spoken word
    q = dict(l1=0, shareer=at(0, W(0, "poora")), l2=at(1, 0), abhi=at(1, W(1, "Abhi")), jaan=at(1, W(1, "jaan")),
             l3=at(2, 0), muh=at(2, W(2, "muh")), chammach=at(2, W(2, "chammach")), naak=at(2, W(2, "naak")), joota=at(2, W(2, "joota")), pyaaz=at(2, W(2, "pyaaz")),
             l4=at(3, 0), aas=at(3, W(3, "Aaspaas")), hatao=at(3, W(3, "hatao")), karwat=at(3, W(3, "ek")), sar=at(3, W(3, "sar")), takiya=at(3, W(3, "takiya")),
             l5=at(4, 0), sab=at(4, W(4, "Sab")), pakdo=at(4, W(4, "pakdo")), chehre=at(4, W(4, "chehre")), paani=at(4, W(4, "paani")),
             l6=at(5, 0), tum=at(5, W(5, "Tum")), l7=at(6, 0), follow=at(6, W(6, "Follow")), aur=at(6, W(6, "Aur")), card=card_at, loop=loop_at)
    p["series"]["cues"] = {k: R2(v) for k, v in q.items()}

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=6 if offset else 0, word=last if offset else 0), offset=R2(offset - at(6, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="day"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    a = q
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #9", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!", loopAt=loop_at,
        objective=dict(text="DOST KO SURAKSHIT RAKHO", **{"from": -1}),
        meter=dict(label="KHATRA", keys=[[0, 25], [R2(a["shareer"]), 30], [R2(a["l2"]), 40], [R2(a["l3"]), 45], [R2(a["l4"]), 55], [R2(a["l5"]), 65], [R2(a["l6"]), 75], [R2(a["l7"]), 90], [loop_at - 0.01, 90], [loop_at, 25], [loop_at + 5, 25]]),
        options=[dict(n=1, text="CHAMMACH + JOOTA", at=R2(a["chammach"]), hi=[[R2(a["tum"]), R2(a["tum"] + 0.5)], [R2(a["aur"] + 0.9), R2(a["aur"] + 1.4)]]),
                 dict(n=2, text="KARWAT PAR LITAO", at=R2(a["karwat"]), hi=[[R2(a["tum"] + 0.5), R2(a["tum"] + 1)], [R2(a["aur"] + 1.4), R2(a["aur"] + 1.9)]]),
                 dict(n=3, text="HAATH-PAIR PAKDO", at=R2(a["pakdo"]), hi=[[R2(a["tum"] + 1), R2(a["tum"] + 1.6)], [R2(a["aur"] + 1.9), R2(a["aur"] + 2.6)]])],
        cards=[dict(lines=["ACHANAK MIRGI", "KA DAURA!"], accent="#ff4d4d", **{"from": -1}, to=2.5, y=330, size=92),
               dict(lines=["90% LOG YAHAN", "GALTI KARTE HAIN!"], accent="#ff4d4d", **{"from": R2(a["abhi"])}, to=R2(a["l3"]), y=330, size=82),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": R2(a["tum"])}, to=R2(a["l7"]), y=310, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": R2(a["l7"])}, to=R2(a["aur"]), y=340, size=130),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, **{"from": R2(a["aur"])}, to=card_at, y=340, size=118)],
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
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    out = [
        snd("a_fall", "Rohan hits the floor", "cue", 0.0, "thud", under=9),
        snd("a_chair", "The chair crashes over", "cue", 0.42, "thud", under=8),
        snd("a_breath", "Strained breathing", "cue", a["shareer"], "breath", until=a["abhi"], under=15),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=a["card"] + 0.35, under=19),
        snd("a_spoon", "Spoon clinks", "cue", a["chammach"], "lid", under=15),
        snd("a_table", "Table scrapes away", "cue", a["hatao"] - 0.1, "thud", under=17),
        snd("a_pillow", "Soft pillow", "cue", a["takiya"] - 0.1, "whoosh", under=19),
        snd("a_whip1", "Camera whips to Chacha", "cue", a["l3"] - 0.25, "whoosh", under=17),
        snd("a_whip2", "Camera whips to Bunty", "cue", a["l5"] - 0.25, "whoosh", under=17),
        snd("a_water", "Water in the face", "cue", a["paani"], "splash", under=10),
        snd("a_alarm", "Distant alarm, panic rising", "ambience", a["l6"], "alarm", until=a["l7"], under=21),
        snd("a_tick", "Countdown while you choose", "cue", a["l7"], "tick", until=a["card"], under=14),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #9 · Dost Ko Achanak Mirgi Ka Daura!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py),",
                "or the offline espeak-ng placeholder (render/placeholder_voice.py) until that is available."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
