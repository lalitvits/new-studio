#!/usr/bin/env python3
"""Gyan #9 Part 2 · Mirgi Ka Daura: Sahi Jawaab (real look, the 3D drawing room of Part 1).

Answer: 2, Priya. Move hard and sharp things away, put something soft under the head, turn on the side; nothing in the
mouth; time it; stay until they are fully awake. Call 112 if it lasts longer than 5 minutes, comes again, or is the
first one. Wrong 1: a spoon can break teeth / the jaw, a shoe or onion does nothing. Wrong 3: holding down can injure
(bones, muscles), water by mouth or in the face can go into the airway.
Sources: CDC "First Aid for Seizures", NHS "Epilepsy: what to do if someone has a seizure", Epilepsy Foundation.
Script approved by the creator; winners from the creator's screenshot of the Part 1 comments.

Run:  python3 projects/gyan-09-part2/make_project.py      (Gemini voice: ONE request, cached)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-09-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "gyan-09", "cast.json")))["characters"]  # Tum, Rohan, Chacha, Priya, Bunty (real look)
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Rohan ko mirgi ka daura pada hai! Dekho, kiski salah sahi thi!",
     "रोहन को मिर्गी का दौरा पड़ा है! देखो, किसकी सलाह सही थी!"),
    ("NARRATOR", "Number 1, chammach aur joota? Galat! Chammach se daant toot sakte hain, joota bekaar hai!",
     "नंबर एक, चम्मच और जूता? गलत! चम्मच से दाँत टूट सकते हैं, जूता बेकार है!"),
    ("NARRATOR", "Number 3, haath-pair pakadna? Galat! Isse haddi toot sakti hai, aur paani saans mein ja sakta hai!",
     "नंबर तीन, हाथ-पैर पकड़ना? गलत! इससे हड्डी टूट सकती है, और पानी साँस में जा सकता है!"),
    ("PRIYA", "Sahi jawaab, number 2! Nokeeli cheezein hatao, sar ke neeche kuch naram rakho, aur karwat par lita do!",
     "सही जवाब, नंबर दो! नुकीली चीज़ें हटाओ, सर के नीचे कुछ नरम रखो, और करवट पर लिटा दो!"),
    ("PRIYA", "Muh mein kuch mat daalo! Ghadi mein time dekho, aur hosh aane tak saath raho!",
     "मुँह में कुछ मत डालो! घड़ी में टाइम देखो, और होश आने तक साथ रहो!"),
    ("ROHAN", "Main... theek hoon. Shukriya, Priya!", "मैं... ठीक हूँ। शुक्रिया, प्रिया!"),
    ("NARRATOR", "Daura paanch minute se lamba ho, dobara aaye, ya pehli baar ho, toh 112 par call karo!",
     "दौरा पाँच मिनट से लंबा हो, दोबारा आए, या पहली बार हो, तो एक सौ बारह पर कॉल करो!"),
    ("NARRATOR", "Agli paheli ke liye follow karo! Aur ye video apne doston ko bhejo!",
     "अगली पहेली के लिए फ़ॉलो करो! और ये वीडियो अपने दोस्तों को भेजो!"),
]
WINNERS = ["@aryankodare", "@its_egoistic_rv", "@veenabhairwani"]  # answered 2 under Part 1 (creator's screenshot)
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PRIYA": ["Kore", ""], "ROHAN": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 1.0},
             "PRIYA": {"speaker": "B", "pitch": 0.5, "tempo": 1.0},
             "ROHAN": {"speaker": "A", "pitch": 2, "tempo": 0.95}},
    "style": "Aman tells the answer like an urgent, confident quiz host; his line that starts with Main is a young man waking up, "
             "weak and tired, then thankful. Riya is a calm, firm, quick nursing student giving first-aid orders.",
    # the automatic split put "Shukriya, Priya" into line 7; these cuts were checked by transcribing each clip
    "cuts": [[0.02, 3.75], [4.26, 9.10], [9.57, 15.16], [15.67, 21.19], [21.60, 25.56], [26.15, 29.42], [30.10, 35.27], [35.81, 39.46]],
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PRIYA": ["hi+f4", 185, 60], "ROHAN": ["hi+m1", 160, 40]}
CAPTION = ("Mirgi ka daura pade toh kya karein? Sahi jawaab: 2 ✅\n\n"
           "✅ 2. Nokeeli cheezein hatao, sar ke neeche kuch naram rakho, karwat par litao. Muh mein kuch mat daalo, "
           "time dekho, aur hosh aane tak saath raho.\n"
           "❌ 1. Chammach ya joota: chammach se daant toot sakte hain, joota ya pyaaz sunghane se kuch nahi hota.\n"
           "❌ 3. Haath-pair pakadna: haddi ya maaspeshi mein chot lag sakti hai; chehre par paani saans mein ja sakta hai.\n\n"
           "⚠️ Daura 5 minute se lamba ho, dobara aaye, ya pehli baar ho, toh 112 par call karo.")


def main():
    p = {
        "id": "p_gyan09p2", "name": "Gyan #9 Part 2 · Mirgi Ka Daura: Sahi Jawaab", "created": "2026-12-25T00:00:00Z",
        "series": dict(G3["series"], look="real", world3d="projects/gyan-09-part2/scene.js", captionColors=dict(COLORS, PRIYA="#7fe6dc", ROHAN="#ffd08a")),
        "ideas": [{"title": "Seizure first aid: the answer", "feeling": "panic then relief", "structure": "wrong 1, wrong 3, right 2, warning",
                   "pain": "everyone has seen the shoe-to-the-nose remedy", "sendTo": "friends group", "hero": "Priya", "twist": "doing less (no spoon, no holding) is the right help", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #9 Part 2 · Mirgi Ka Daura: Sahi Jawaab", "limit": 45, "wps": 3.0,
                   "frame0": "3D drawing room: Rohan shaking on the rug, Chacha with the spoon, Bunty with the glass, Priya kneeling, Tum hands on head",
                   "feeling": "panic then relief", "hookText": "", "ending": "All relieved, SHOUTOUT card, follow + send, end card, loop to frame 0.",
                   "drift": "Script approved by the creator. Timing the seizure, staying until awake and when to call 112 added to the Part 1 answer.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": REAL,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [], "winners": WINNERS,
        "post": {"title": "Mirgi ka daura pade toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 2. #gyan #firstaid #mirgi", "hashtags": "#mirgi #epilepsy #firstaid #gyan #hindireels",
                 "ask": "Ye video apne doston ko bhejo!", "pinned": "Kal nayi paheli aayegi! Follow karo 👇 Kya tumne kabhi kisi ko daura padte dekha hai?", "coverTime": 0},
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


def build(p, tmp):
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    last = len(words[7]) - 1
    card_at = R2(end_t + 0.35)
    loop_at = R2(card_at + 1.5)
    # every moment the 3D scene reacts to: seconds of the real spoken word
    q = dict(l1=0, dekho=at(0, W(0, "Dekho")),
             l2=at(1, 0), chammach=at(1, W(1, "chammach")), galat1=at(1, W(1, "Galat")), daant=at(1, W(1, "daant")), joota=at(1, W(1, "joota", 1)),
             l3=at(2, 0), pakad=at(2, W(2, "pakadna")), galat2=at(2, W(2, "Galat")), haddi=at(2, W(2, "haddi")), paani=at(2, W(2, "paani")),
             l4=at(3, 0), two=at(3, W(3, "2")), nokeeli=at(3, W(3, "Nokeeli")), hatao=at(3, W(3, "hatao")), sar=at(3, W(3, "sar")), naram=at(3, W(3, "naram")),
             karwat=at(3, W(3, "karwat")), lita=at(3, W(3, "lita")),
             l5=at(4, 0), ghadi=at(4, W(4, "Ghadi")), hosh=at(4, W(4, "hosh")), saath=at(4, W(4, "saath")),
             l6=at(5, 0), shukriya=at(5, W(5, "Shukriya")),
             l7=at(6, 0), paanch=at(6, W(6, "paanch")), dobara=at(6, W(6, "dobara")), pehli=at(6, W(6, "pehli")), call=at(6, W(6, "112")),
             l8=at(7, 0), follow=at(7, W(7, "follow")), aur=at(7, W(7, "Aur")), card=card_at, loop=loop_at)
    p["series"]["cues"] = {k: R2(v) for k, v in q.items()}

    def shot(offset, place, action):
        p["shots"].append(dict(id=f"s{len(p['shots']) + 1}", trigger=dict(line=7 if offset else 0, word=last if offset else 0), offset=R2(offset - at(7, last)) if offset else 0,
                               place=place, angle="medium", move="drift", chars=[], prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual="",
                               fg="", bg="", light="day"))
    shot(0, "world3d", "one continuous 3D scene, see scene.js"); shot(card_at, "mascot", "end card"); shot(loop_at, "world3d", "loop back to frame 0")
    p["voice"]["audioDuration"] = R2(loop_at + 0.3)
    a = q
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #9 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="SAHI JAWAAB KYA HAI?", **{"from": -1}),
        meter=dict(label="KHATRA", keys=[[0, 85], [R2(a["l4"]), 85], [R2(a["hatao"]), 65], [R2(a["naram"]), 50], [R2(a["karwat"]), 35], [R2(a["l6"]), 12],
                                         [loop_at - 0.01, 12], [loop_at, 85], [loop_at + 5, 85]]),
        options=[dict(n=1, text="CHAMMACH + JOOTA", at=R2(a["l2"]), mark=dict(at=R2(a["galat1"]), ok=False)),
                 dict(n=2, text="KARWAT PAR LITAO", at=R2(a["l4"]), hi=[[R2(a["two"]), R2(a["two"] + 1.2)]], mark=dict(at=R2(a["two"]), ok=True)),
                 dict(n=3, text="HAATH-PAIR PAKDO", at=R2(a["l3"]), mark=dict(at=R2(a["galat2"]), ok=False))],
        cards=[dict(lines=["MIRGI KA DAURA:", "SAHI JAWAAB?"], accent="#ff4d4d", **{"from": -1}, to=R2(a["l2"]), y=330, size=84),
               dict(lines=["CHAMMACH? GALAT!"], accent="#ff4d4d", **{"from": R2(a["galat1"])}, to=R2(a["joota"]), y=340, size=88),
               dict(lines=["JOOTA BEKAAR!"], accent="#ff4d4d", **{"from": R2(a["joota"])}, to=R2(a["l3"]), y=340, size=96),
               dict(lines=["PAKADNA? GALAT!"], accent="#ff4d4d", **{"from": R2(a["galat2"])}, to=R2(a["l4"]), y=340, size=88),
               dict(lines=["SAHI JAWAAB: 2"], accent="#7ee08a", **{"from": R2(a["two"])}, to=R2(a["nokeeli"]), y=340, size=100),
               dict(lines=["NOKEELI CHEEZEIN HATAO"], accent="#7ee08a", **{"from": R2(a["nokeeli"])}, to=R2(a["sar"]), y=290, size=72),
               dict(lines=["SAR KE NEECHE NARAM"], accent="#7ee08a", **{"from": R2(a["sar"])}, to=R2(a["karwat"]), y=290, size=76),
               dict(lines=["KARWAT PAR LITAO"], accent="#7ee08a", **{"from": R2(a["karwat"])}, to=R2(a["l5"]), y=300, size=84),
               dict(lines=["MUH MEIN KUCH NAHI!"], accent="#ff4d4d", **{"from": R2(a["l5"])}, to=R2(a["ghadi"]), y=300, size=80),
               dict(lines=["TIME DEKHO"], accent="#ffd23f", **{"from": R2(a["ghadi"])}, to=R2(a["hosh"]), y=300, size=96),
               dict(lines=["HOSH AANE TAK", "SAATH RAHO"], accent="#7ee08a", **{"from": R2(a["hosh"])}, to=R2(a["l6"]), y=320, size=84),
               dict(lines=["5 MIN SE LAMBA?", "DOBARA? PEHLI BAAR?"], accent="#ffd23f", **{"from": R2(a["paanch"])}, to=R2(a["call"]), y=330, size=76),
               dict(lines=["112 PAR", "CALL KARO!"], accent="#ff4d4d", **{"from": R2(a["call"])}, to=R2(a["l8"]), y=340, size=96),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": R2(a["l8"])}, to=card_at, y=480, size=108)],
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
        snd("a_breath", "Strained breathing", "cue", 0.05, "breath", until=a["dekho"], under=15),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=a["l4"], under=19),
        snd("a_whip1", "Camera whips to Chacha", "cue", a["l2"] - 0.25, "whoosh", under=17),
        snd("a_spoon", "Spoon clinks", "cue", a["chammach"], "lid", under=15),
        snd("a_x1", "Wrong: thud", "cue", a["galat1"], "thud", under=9),
        snd("a_shoe", "Shoe lands on the floor", "cue", a["joota"] + 0.45, "thud", under=14),
        snd("a_whip2", "Camera whips to Bunty", "cue", a["l3"] - 0.25, "whoosh", under=17),
        snd("a_x2", "Wrong: thud", "cue", a["galat2"], "thud", under=9),
        snd("a_water", "Glass spills", "cue", a["paani"], "splash", under=12),
        snd("a_ok", "Right answer ding", "cue", a["two"], "sting", under=8),
        snd("a_table", "Table scrapes away", "cue", a["hatao"] - 0.1, "thud", under=17),
        snd("a_pillow", "Soft pillow", "cue", a["naram"] - 0.1, "whoosh", under=19),
        snd("a_tick", "Watch ticking", "cue", a["ghadi"], "tick", until=a["l6"], under=13),
        snd("a_breath2", "Rohan breathes out", "cue", a["l6"] - 0.3, "breath", until=a["l6"] + 0.9, under=17),
        snd("a_dial", "Phone keys", "cue", a["call"] - 0.2, "click", under=12),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #9 Part 2 · Mirgi Ka Daura: Sahi Jawaab", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
