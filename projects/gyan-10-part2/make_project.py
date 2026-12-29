#!/usr/bin/env python3
"""Gyan #10 Part 2 · Phone Paani Mein Gir Gaya: Sahi Jawaab (real look, bathroom set of Part 1).

Answer: 2, Didi. Switch it off, SIM tray out, charging port down, dry in open moving air; no charger until fully dry;
service centre if it still does not turn on. Rice does not draw the water out and its grains / starch dust get into the
port; hot air from a hair dryer pushes the water deeper and can harm the seals.
Sources: Apple Support "If you get liquid on your iPhone" (no external heat source, no rice, no charging until dry),
Samsung Support "What to do if my phone gets wet". Script approved by the creator; shoutout said in the voice (creator's ask).

Run:  python3 projects/gyan-10-part2/make_project.py               (Gemini voice: ONE request, cached)
      python3 projects/gyan-10-part2/make_project.py --voice-only  (voice + clock only)
      python3 projects/gyan-10-part2/make_project.py --no-voice    (keep the voice, apply words.json, rebuild shots)
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-10-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
REAL = json.load(open(os.path.join(ROOT, "projects", "real-style", "cast.json")))["characters"]  # locked cast, real look
COLORS = json.load(open(os.path.join(ROOT, "projects", "gyan-08", "cast.json")))["series"]["captionColors"]

LINES = [
    ("NARRATOR", "Phone paani mein gira, screen blink kar rahi hai! Dekho, kiski salah sahi thi!",
     "फ़ोन पानी में गिरा, स्क्रीन ब्लिंक कर रही है! देखो, किसकी सलाह सही थी!"),
    ("NARRATOR", "Number 1, chawal ka dabba? Galat! Chawal paani nahi kheenchta, ulta uske daane port mein phans jaate hain!",
     "नंबर एक, चावल का डब्बा? गलत! चावल पानी नहीं खींचता, उल्टा उसके दाने पोर्ट में फँस जाते हैं!"),
    ("NARRATOR", "Number 3, hair dryer? Galat! Garam hawa paani ko aur andar dhakelti hai, aur phone ki seal kharab ho sakti hai!",
     "नंबर तीन, हेयर ड्रायर? गलत! गरम हवा पानी को और अंदर धकेलती है, और फ़ोन की सील ख़राब हो सकती है!"),
    ("DIDI", "Sahi jawaab, number 2! Turant switch off, SIM tray bahar, aur port neeche karke khuli hawa mein rakho!",
     "सही जवाब, नंबर दो! तुरंत स्विच ऑफ़, सिम ट्रे बाहर, और पोर्ट नीचे करके खुली हवा में रखो!"),
    ("DIDI", "Aur jab tak poora na sookhe, charger mat lagaana!", "और जब तक पूरा न सूखे, चार्जर मत लगाना!"),
    ("TUM", "Phew! Phone bach gaya!", "फ़्यू! फ़ोन बच गया!"),
    ("NARRATOR", "Phir bhi phone on na ho, toh service centre le jao!", "फिर भी फ़ोन ऑन न हो, तो सर्विस सेंटर ले जाओ!"),
    ("NARRATOR", "Sahi jawaab dene ke liye shoutout, Gungun aur Aryan Kodare ko!", "सही जवाब देने के लिए शाउटआउट, गुनगुन और आर्यन कोडारे को!"),
    ("NARRATOR", "Agli paheli ke liye follow karo! Aur ye video us dost ko bhejo jiska phone hamesha girta hai!",
     "अगली पहेली के लिए फ़ॉलो करो! और ये वीडियो उस दोस्त को भेजो जिसका फ़ोन हमेशा गिरता है!"),
]
WINNERS = ["@gungun.23215", "@aryankodare"]  # answered 2 (aryankodare wrote "B") under Part 1, creator's choice
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "DIDI": ["Kore", ""], "TUM": ["Puck", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 1.0}, "DIDI": {"speaker": "B", "pitch": 1.5, "tempo": 1.0},
             "TUM": {"speaker": "A", "pitch": 1.5, "tempo": 1.0}},
    # the automatic split cut line 4 short; these cuts were checked by transcribing each clip
    "cuts": [[0.15, 5.30], [5.70, 12.28], [12.68, 19.88], [20.29, 26.68], [27.05, 29.94], [30.38, 32.63], [33.05, 35.54], [35.97, 39.86], [40.35, 45.36]],
    "style": "Aman tells the answer like an urgent, confident quiz host; his line that starts with Sahi jawaab dene is a warm, proud shoutout; "
             "his line that starts with Phew is a young man breathing out with huge relief. "
             "Riya's lines are a firm, quick, confident teenage girl giving clear orders.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "DIDI": ["hi+f4", 185, 70], "TUM": ["hi+m3", 182, 55]}
CAPTION = ("Phone paani mein gir jaaye toh kya karein? Sahi jawaab: 2 ✅\n\n"
           "✅ 2. Turant switch off, SIM tray bahar, charging port neeche karke khuli hawa mein sukhao. Poora sookhne tak charger mat lagao.\n"
           "❌ 1. Chawal: paani nahi kheenchta, ulta daane aur dhool port mein phans jaati hai.\n"
           "❌ 3. Hair dryer: garam hawa paani ko aur andar dhakelti hai, seal kharab ho sakti hai.\n\n"
           "⚠️ Phir bhi phone on na ho, toh service centre le jao.")


def main():
    p = {
        "id": "p_gyan10p2", "name": "Gyan #10 Part 2 · Sahi Jawaab", "created": "2026-12-27T00:00:00Z",
        "series": dict(G3["series"], look="real", engine="v2", captionColors=dict(COLORS, TUM="#9fd8ff")),
        "ideas": [{"title": "Wet phone: the answer", "feeling": "panic then relief", "structure": "wrong 1, wrong 3, right 2, warning, shoutout",
                   "pain": "everyone has dropped a phone in water", "sendTo": "the friend who always drops his phone", "hero": "Didi",
                   "twist": "the famous rice trick is wrong", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #10 Part 2 · Phone Paani Mein Gir Gaya: Sahi Jawaab", "limit": 45, "wps": 3.0,
                   "frame0": "Bathroom: Tum holds the dripping phone, its screen blinking; the family behind, three answers",
                   "feeling": "panic then relief", "hookText": "", "ending": "Family happy, SHOUTOUT, follow + share, end card with the tap on Follow.",
                   "drift": "Script approved by the creator. No charger until dry and the service centre warning added to the Part 1 answer; "
                            "shoutout line added in the voice (creator's ask).",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": [c for c in REAL if c["id"] in ("c_tum", "c_bunty", "c_mummy", "c_didi")],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [], "winners": WINNERS,
        "post": {"title": "Phone paani mein gir jaaye toh kya karein? Sahi jawaab", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 2. #gyan #phonetips #lifehacks", "hashtags": "#phonetips #lifehacks #paheli #gyan #hindireels",
                 "ask": "Ye video us dost ko bhejo jiska phone hamesha girta hai! 📱", "pinned": "Kal nayi paheli aayegi! Follow karo 👇 Tumhara phone kabhi paani mein gira hai?",
                 "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    if "--no-voice" in sys.argv:  # keep the voice and word clock already made (no request, no speech-to-text)
        old = json.load(open(tmp))["voice"]
        p["voice"].update({k: old[k] for k in ("source", "clock", "heard", "audioName", "offset", "engine", "audioDuration") if k in old})
        clock_fix(p)
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
    else:
        json.dump(p, open(tmp, "w"), ensure_ascii=False)
        voice(tmp)
    if "--voice-only" in sys.argv:
        return
    build(json.load(open(tmp)), tmp)


def voice(tmp):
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
        # Whisper puts each line ~0.3 s early; the batch track places every line clip exactly (0.25 s lead, 0.22 s gaps,
        # clip lengths from the voice report), so each line is moved to start on its clip
        durs, t, starts = [4.81, 6.26, 6.89, 5.94, 2.67, 2.00, 2.27, 3.69, 4.79], 0.25, []
        for d in durs:
            starts.append(t + 0.03); t += d + 0.22
        c, i = p["voice"]["clock"], 0
        for li, l in enumerate(p["script"]["lines"]):  # map the line's heard span onto its clip, linearly
            n = len(l["text"].split()); a, b = c[i]["t"], max(c[i + n - 1]["end"], c[i + n - 1]["t"] + 0.15)
            A, B = starts[li], starts[li] + durs[li] - 0.08
            for w in c[i:i + n]:
                w["t"], w["end"] = (round(A + (w[k] - a) * (B - A) / (b - a), 3) for k in ("t", "end"))
            i += n
        for k in range(len(c) - 1):
            c[k]["end"] = min(c[k]["end"], c[k + 1]["t"] - 0.01)


def build(p, tmp):
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="bathroom", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 noKadhai=True)
        s.update(kw)
        shots.append(s)

    # real look: adult faces at world y about -646, Bunty's at -491, Didi's at -625; F() puts that face in the picture
    def F(x, face, z, screen=740, to=None):
        z2 = to or z * 1.08  # engine v2: the framing holds still here, the camera wrapper adds the slow 3.5 % push-in
        return [dict(x=x, y=round(face + (960 - screen) / z2), z=round(z2, 2))]

    who = lambda cid: lambda e, x, f=1, **kw: sc(cid, **dict(dict(x=x, view="three", facing=f, expr=e), **kw))  # noqa: E731
    BU, MU, DI, TU = (who(c) for c in ("c_bunty", "c_mummy", "c_didi", "c_tum"))
    wet = dict(arm="reach", reach=dict(x=165, y=-640), held="wetphone")
    dry = dict(arm="reach", reach=dict(x=165, y=-660), held="phone")
    mac = lambda k, **kw: dict(chars=[], prop=dict(kind=k, text="", noHand=True, **kw))  # noqa: E731
    L = len(words) - 1

    # 1 frame 0: Tum holds the dripping, blinking phone; Didi and Bunty lean in
    shot(0, 0, "closeup", "drift", [DI("shocked", -0.42, 1, arm="point", armNow=True), TU("scared", 0.02, 1, armNow=True, **wet), BU("shocked", 0.52, -1, arm="head", armNow=True)],
         path=[dict(x=60, y=-545, z=1.66)], action="Tum holds the wet, blinking phone", visual="phone paani gira screen blink")
    # 2 wide: the whole family, three answers
    shot(0, W(0, "Dekho"), "wide", "drift", [MU("smug", -0.68, 1, arm="point"), DI("angry", -0.27, 1), TU("scared", 0.2, 1, armNow=True, **wet), BU("smug", 0.72, -1, arm="point")],
         path=F(14, -640, 1.1, 720, 1.18), action="whose advice was right", visual="kiski salah sahi")
    # 3-5 rice: wrong
    shot(1, 0, "macro", "push-in", action="option 1: the rice box", visual="number 1 chawal dabba", **mac("realrice"))
    shot(1, W(1, "Galat"), "closeup", "drift", [MU("shocked", 0, 1, arm="head")], tilt=3, path=F(-20, -646, 2.2, 740, 2.45), action="Mummy is shocked", visual="galat")
    shot(1, W(1, "ulta"), "macro", "push-in", action="rice grains stuck in the port", visual="ulta daane port phans", **mac("realriceport"))
    # 6-8 hair dryer: wrong
    shot(2, 0, "low", "drift", [BU("smug", 0.0, 1, arm="shrug")], tilt=4, path=F(40, -491, 2.2, 760, 2.45), action="Bunty, still sure", visual="number 3 hair dryer")
    shot(2, W(2, "Galat"), "macro", "push-in", action="the dryer blows into the port", visual="galat garam hawa", **mac("realdryer"))
    shot(2, W(2, "aur", 1), "macro", "drift", action="water pushed inside, the seal fails", visual="paani andar dhakelti seal kharab", **mac("realheat"))
    # 9-12 the answer
    shot(3, 0, "closeup", "drift", [DI("happy", -0.32, 1, arm="point"), TU("scared", 0.34, -1, armNow=True, **wet)], path=F(-10, -625, 1.8, 760, 1.88), action="Didi: sahi jawaab 2", visual="didi sahi jawaab number 2")
    shot(3, W(3, "Turant"), "macro", "push-in", action="switch off, SIM tray out", visual="turant switch off sim tray bahar",
         **mac("realoff", simAt=rel(3, W(3, "SIM"), 3, W(3, "Turant"))))
    shot(3, W(3, "aur"), "macro", "drift", action="port down, open air", visual="port neeche khuli hawa", **mac("realport"))
    # 13 no charger until dry
    shot(4, 0, "macro", "push-in", action="no charger until it is dry", visual="jab tak sookhe charger mat", **mac("realcharger", stopAt=rel(4, W(4, "charger"), 4, 0)))
    # 14 relief
    shot(5, 0, "medium", "drift", [DI("happy", -0.36, 1), TU("happy", 0.12, 1, armNow=True, **dry)], offset=-0.1, path=F(20, -640, 1.75, 780, 1.95), action="Tum breathes out, the phone works", visual="phew phone bach gaya")
    # 15 service centre
    shot(6, 0, "macro", "drift", action="still dead: service centre", visual="phone on na service centre", **mac("realservice"))
    # 16 shoutout over the happy family
    shot(7, 0, "wide", "drift", [MU("happy", -0.68, 1), DI("happy", -0.27, 1, arm="wave"), TU("happy", 0.17, 1, armNow=True, arm="reach", reach=dict(x=128, y=-600), held="phone"), BU("happy", 0.76, -1, arm="wave")],
         path=F(20, -640, 1.02, 900, 1.06), action="shoutout", visual="shoutout gungun aryan")
    # 17 follow + share, Tum close
    shot(8, 0, "closeup", "drift", [TU("happy", 0, 1, armNow=True, **dry)], tilt=-3, path=F(10, -646, 1.7, 950, 1.75), action="follow, share", visual="agli paheli follow dost bhejo")
    shot(8, W(8, "Aur"), "medium", "drift", [BU("shocked", -0.38, 1, armNow=True, arm="reach", reach=dict(x=200, y=-800), held="wetphone"), TU("happy", 0.4, -1, arm="point")], path=F(0, -646, 1.6, 930, 1.66), action="the friend who always drops his phone", visual="dost phone hamesha girta")
    last = len(words[L]) - 1
    card_off = round(end_t - at(L, last) + 0.35, 2)
    shot(L, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    # how each scene comes in (js/draw/motion.js): a new topic slides or wipes in 200 ms, the rest are hard cuts with a spring settle
    for sid, kind in dict(s3="slide-left", s6="slide-left", s9="wipe-left", s13="wipe-left", s14="slide-left", s15="slide-left", s16="slide-up", s18="wipe-left").items():
        shots[int(sid[1:]) - 1]["trans"] = kind

    p["shots"] = shots
    card_t = at(L, last) + card_off
    total = round(round(card_t + 1.5, 2) + 0.3, 2)  # same length as the first version
    p["voice"]["audioDuration"] = total
    R2 = lambda x: round(x, 2)  # noqa: E731
    g1, g3, two = at(1, W(1, "Galat")), at(2, W(2, "Galat")), at(3, W(3, "number"))
    tu, ch, phew, sv, so, fo = at(3, W(3, "Turant")), at(4, 0), at(5, 0), at(6, 0), at(7, 0), at(8, 0)
    saved = clock[tokens.index((5, len(words[5]) - 1))]["end"]  # "Phone bach gaya!" is over
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #10 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!",
        # scenePhase: decides which overlays are mounted (MOUNTED_IN in js/draw/motion.js)
        phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": R2(at(1, 0))}), dict(phase="REVEAL_CORRECT", **{"from": R2(at(3, 0))}),
                dict(phase="EXTRA_TIP", **{"from": R2(saved)}), dict(phase="SHOUTOUT", **{"from": R2(so)}), dict(phase="CTA", **{"from": R2(fo)}), dict(phase="OUTRO", **{"from": R2(card_t)})],
        objective=dict(text="SAHI JAWAAB KYA HAI?"),
        meter=dict(label="SHORT CIRCUIT", targets=[dict(at=0, to=90), dict(at=R2(g1), to=95), dict(at=R2(g3), to=99), dict(at=R2(tu), to=60), dict(at=R2(at(3, W(3, "port"))), to=35), dict(at=R2(ch), to=10)]),
        options=[dict(n=1, text="CHAWAL MEIN DAAL DO", hi=[[R2(at(1, 0) + 0.4), R2(g1)]], mark=dict(at=R2(g1), ok=False)),
                 dict(n=2, text="SWITCH OFF + PORT NEECHE", hi=[[R2(two), R2(tu)]], mark=dict(at=R2(two), ok=True)),
                 dict(n=3, text="HAIR DRYER SE SUKHAO", hi=[[R2(at(2, 0)), R2(g3)]], mark=dict(at=R2(g3), ok=False))],
        cards=[dict(lines=["PHONE PAANI MEIN", "GIRA!"], accent="#ff4d4d", **{"from": -1}, to=R2(at(1, 0)), y=400, size=88),
               dict(lines=["CHAWAL? GALAT!"], accent="#ff4d4d", **{"from": R2(g1)}, to=R2(at(2, 0)), y=365, size=96),
               dict(lines=["HAIR DRYER?", "GALAT!"], accent="#ff4d4d", **{"from": R2(g3)}, to=R2(at(2, W(2, "aur", 1))), y=400, size=92),
               dict(lines=["SAHI JAWAAB: 2"], accent="#7ee08a", **{"from": R2(two)}, to=R2(tu), y=365, size=100),
               dict(lines=["OFF + SIM TRAY BAHAR"], accent="#7ee08a", **{"from": R2(tu)}, to=R2(at(3, W(3, "aur"))), y=345, size=76),
               dict(lines=["PORT NEECHE, KHULI HAWA"], accent="#7ee08a", **{"from": R2(at(3, W(3, "aur")))}, to=R2(ch), y=335, size=68),
               dict(lines=["SOOKHNE TAK", "CHARGER MAT!"], accent="#ff4d4d", **{"from": R2(ch)}, to=R2(phew), y=400, size=84),
               dict(lines=["PHONE BACH GAYA!"], accent="#7ee08a", **{"from": R2(phew)}, to=R2(sv), y=365, size=96),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": R2(so)}, to=R2(fo), y=480, size=108),
               dict(lines=["FOLLOW KARO!"], accent="#7ee08a", **{"from": R2(fo)}, to=R2(card_t), y=335, size=106)],
        followCta=dict(y=615, tapAt=R2(at(8, W(8, "karo")))),
    )
    p["sounds"] = sounds(at, W, end_t, card_t)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total:.2f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t, card_t):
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
        snd("a_flicker", "Wet screen flickers and buzzes", "cue", 0.05, "flicker", until=at(0, W(0, "Dekho")), under=12),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=at(3, 0), under=19),
        snd("a_rice", "Rice pours over the phone", "cue", at(1, 0) + 0.1, "rice", until=at(1, W(1, "Galat")), under=13),
        snd("a_x1", "Wrong: thud", "cue", at(1, W(1, "Galat")), "thud", under=9),
        snd("a_dryer", "Hair dryer blowing", "cue", at(2, W(2, "Galat")), "dryer", until=at(3, 0) - 0.1, under=13),
        snd("a_x3", "Wrong: thud", "cue", at(2, W(2, "Galat")), "thud", under=9),
        snd("a_ok", "Right answer ding", "cue", at(3, W(3, "number")), "sting", under=8),
        snd("a_off", "Power switches off", "cue", at(3, W(3, "off")) + 0.15, "click", gain=-4),
        snd("a_sim", "SIM tray clicks out", "cue", at(3, W(3, "SIM")) + 0.3, "click", gain=-6),
        snd("a_whoosh", "Air moves past the phone", "cue", at(3, W(3, "aur")), "whoosh", under=17),
        snd("a_x4", "Charger stopped: thud", "cue", at(4, W(4, "charger")) + 0.1, "thud", under=10),
        snd("a_breath", "Relief", "cue", at(5, 0) - 0.2, "breath", until=at(6, 0), under=13),
        snd("a_tick", "Shoutout ding", "cue", at(7, 0), "sting", under=10),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=5),
    ]
    credits = ["# CREDITS · Gyan #10 Part 2", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
