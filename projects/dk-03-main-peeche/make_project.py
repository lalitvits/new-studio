#!/usr/bin/env python3
"""dharma.katha #3 · मैं ही पीछे हूँ? Builds dk-03-main-peeche.json (shots, camera, cards, sounds) from the cached voice + word clock.

Run:  python3 projects/dk-03-main-peeche/fetch_sfx.py ; python3 projects/dk-03-main-peeche/voice_stage.py ; python3 projects/dk-03-main-peeche/make_project.py
Source: Bhagavad Gita 6.34 (Arjuna's question, "like the wind") and 6.35 (Krishna's answer: abhyasa + vairagya), Gita Press text.
Imagined visuals: the storm of glowing wind, thought bubbles and the calming are symbols, not scenes from the epic (caption says so).
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-03-main-peeche"
P = json.load(open(os.path.join(HERE, NAME + ".json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))
SFX = json.load(open(os.path.join(HERE, "sfx", "sources.json")))
clock = P["voice"]["clock"]
words = [l["text"].split() for l in P["script"]["lines"]]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
# Whisper put words 1-5 of line 1 before a pause (speech 1.12-3.82 s, then 4.17-5.67 s, found with silencedetect): spread them by length.
def spread(first, n, t0, t1):
    i0 = tokens.index((0, first)); ws = words[0][first:first + n]; tot = sum(len(w) + 1 for w in ws); t = t0
    for k, w in enumerate(ws):
        d = (t1 - t0) * (len(w) + 1) / tot; clock[i0 + k]["t"] = round(t, 3); clock[i0 + k]["end"] = round(t + d * 0.9, 3); t += d
# the aligner's per-word times ("heard") are exact when they cover every script word; the estimated clock is not
if len(P["voice"].get("heard", [])) == len(clock):
    for c_, h_ in zip(clock, P["voice"]["heard"]): c_["t"] = round(h_["start"], 3); c_["end"] = round(h_["end"], 3)
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="bedroom", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)

AR = lambda **kw: sc("c_arjun", **kw)    # noqa: E731
KR = lambda **kw: sc("c_krishna", **kw)  # noqa: E731
cx = lambda x: round(x * 520)            # character x → world x
NIGHT_G = dict(warm="#6f95ff", cool="#070b24", coolAmt=0.5, warmAmt=0.55, bloom=0.22, shafts=0.0, dust=10, vignette=0.55)
CALM_G = dict(warm="#ffb25a", cool="#1f2f6b", coolAmt=0.28, warmAmt=0.85, bloom=0.3, shafts=0.08, dust=34, vignette=0.4)


NE = lambda **kw: sc("c_neha", **kw)   # noqa: E731
MA = lambda **kw: sc("c_maa", **kw)    # noqa: E731
HALL_G = dict(warm="#ffb25a", cool="#10173a", coolAmt=0.4, warmAmt=0.8, bloom=0.26, shafts=0.04, dust=24, vignette=0.5)
BX = -0.12   # Neha, sitting up in bed
def Ne(**kw): return NE(x=kw.pop("x", BX), view=kw.pop("view", "front"), **kw)

# ---- the story, in shots: wide-to-close zooms, the room always visible; z = zoom (1.0 shows the whole window and door), (x, y) = frame centre ----
# 1 FRAME 0 (hook): Neha awake at 2 a.m., phone glow; the camera zooms OUT so the dark room appears behind her
shot(0, 0, "medium", "drift", [Ne(expr="sad", arm="type", held="phone", view="three", facing=1)], grade=NIGHT_G,
     path=[dict(x=cx(BX) + 20, y=-560, z=1.9), dict(at=0.1, x=cx(BX) + 30, y=-540, z=1.45, dur=at(0, 2) - 0.1)], action="2 a.m., Neha awake, sad, on her phone", visual="raat do baje")
# 2 INSERT 'दो बजे': the wall clock says 2:00, the window and moon beside it
shot(0, 2, "medium", "drift", [], grade=NIGHT_G, wipe="whip", camX=500, camY=-1380,
     path=[dict(x=330, y=-1400, z=1.7), dict(at=0.05, x=470, y=-1430, z=2.2, dur=at(0, 4) - at(0, 2) - 0.05)], action="the wall clock: 2:00; moon in the window", visual="clock 2:00")
# 3 'नेहा की नींद गायब': crane down from the window to the whole room, zoom out
shot(0, 4, "wide", "crane", [Ne(expr="weary", arm="type", held="phone", view="three", facing=1)], grade=NIGHT_G,
     path=[dict(x=-200, y=-1150, z=1.15), dict(at=0.05, x=cx(BX) + 60, y=-560, z=0.92, dur=at(1, 0) - at(0, 4) - 0.2)], action="crane down from the window: the whole dark room", visual="neend gayab")
# 4-5 PLANT: the phone feed, others' success
shot(1, 0, "macro", "push-in", [], grade=NIGHT_G, prop=dict(kind="phone", text="उसकी नई नौकरी", noHand=True), wipe="whip",
     action="phone feed: a friend's new job", visual="phone feed")
shot(1, 4, "macro", "push-in", [], grade=NIGHT_G, prop=dict(kind="phone", text="उसकी शादी, उसकी फ़ोटो", noHand=True),
     action="phone feed: wedding photos", visual="phone feed 2")
# 6 'और उसे लगा': medium, thought bubbles, slow zoom in; window and pillows around her
shot(2, 0, "medium", "drift", [Ne(expr="sad", arm="type", held="phone", view="three", facing=1)], grade=NIGHT_G, thoughts=True, thoughtX=cx(BX), thoughtY=-380, thoughtS=0.55, wipe="whip",
     path=[dict(x=cx(BX) + 20, y=-540, z=1.3), dict(at=0.1, x=cx(BX) + 30, y=-540, z=1.75, dur=at(2, 3) - at(2, 0) - 0.1)], action="everyone is ahead", visual="main hi peeche")
# 7 'बस मैं ही पीछे हूँ': long zoom OUT, she is small in a big dark room
shot(2, 3, "wide", "drift", [Ne(expr="weary", arm="head", view="three", facing=1)], grade=NIGHT_G, thoughts=True, thoughtX=cx(BX), thoughtY=-330, thoughtS=0.6,
     path=[dict(x=cx(BX) + 30, y=-540, z=1.7), dict(at=0.1, x=cx(BX) + 80, y=-600, z=0.9, dur=at(3, 0) - at(2, 3) - 0.1)], action="only I am behind: she is small in the room", visual="bas main hi")
# 8 'तभी माँ आईं': low camera, the door light spills over the floor, then Maa steps in
shot(3, 0, "wide", "drift", [Ne(expr="weary", arm="down", view="three", facing=1, x=-0.25), MA(x=1.2, view="three", facing=-1, expr="happy")], wipe="whip", grade=NIGHT_G,
     doorAnim=dict(**{"from": 0.1}, dur=0.9), phoneOff=True,
     path=[dict(x=420, y=-330, z=1.35), dict(at=0.2, x=260, y=-480, z=0.95, dur=at(4, 0) - at(3, 0) - 0.2)], action="low at the door: light spills, Maa; zoom out to the room", visual="maa aayin")
# 9 Maa speaks: medium on Maa, zoom out to show the door frame behind her
shot(4, 0, "medium", "drift", [MA(x=0.9, view="front", expr="happy")], grade=HALL_G, doorLight=1, phoneOff=True,
     path=[dict(x=cx(0.9) - 10, y=-470, z=1.7), dict(at=0.1, x=cx(0.9) - 40, y=-500, z=1.25, dur=at(4, 5) - at(4, 0) - 0.1)], action="ab tak jaag rahi hai?", visual="maa")
shot(4, 5, "medium", "orbit", [Ne(expr="neutral", arm="down", view="three", facing=1, x=-0.25), MA(x=0.75, view="three", facing=-1, expr="happy")], grade=HALL_G, doorLight=1, phoneOff=True,
     path=[dict(x=130, y=-450, z=1.25), dict(at=0.2, x=210, y=-450, z=1.05, dur=at(5, 0) - at(4, 5) - 0.2)], action="so ja beta: both in the room", visual="so ja beta")
# 11 Neha: 'माँ, मैं किसी लायक नहीं': medium, slow push-in, the room dim behind
shot(5, 0, "medium", "drift", [Ne(expr="sad", arm="down", view="three", facing=1)], grade=HALL_G, doorLight=1, phoneOff=True,
     path=[dict(x=cx(BX) + 30, y=-540, z=1.45), dict(at=0.1, x=cx(BX) + 20, y=-545, z=1.9, dur=at(6, 0) - at(5, 0) - 0.1)], action="ma, main kisi layak nahin", visual="layak nahin")
# 12 Maa: 'अगर यही बात तेरी सहेली कहती'
shot(6, 0, "medium", "drift", [MA(x=0.9, view="front", expr="thinking")], grade=HALL_G, doorLight=1, phoneOff=True, wipe="whip",
     path=[dict(x=cx(0.9) - 40, y=-480, z=1.35), dict(at=0.1, x=cx(0.9) - 30, y=-500, z=1.8, dur=at(6, 6) - at(6, 0) - 0.1)], action="agar teri saheli kehti", visual="saheli")
shot(6, 6, "medium", "drift", [Ne(expr="thinking", arm="down", view="three", facing=1)], grade=HALL_G, doorLight=1, phoneOff=True,
     path=[dict(x=cx(BX) + 30, y=-540, z=1.8), dict(at=0.1, x=cx(BX) + 60, y=-545, z=1.35, dur=at(7, 0) - at(6, 6) - 0.1)], action="Neha thinks: zoom out", visual="to?")
# 14 'तू उसे डाँटती? या गले लगाती?': two-shot track, then Maa close
shot(7, 0, "medium", "orbit", [Ne(expr="thinking", arm="down", view="three", facing=1, x=-0.25), MA(x=0.75, view="three", facing=-1, expr="happy", arm="give")], grade=HALL_G, doorLight=1, phoneOff=True,
     path=[dict(x=210, y=-450, z=1.05), dict(at=0.2, x=150, y=-450, z=1.35, dur=at(7, 3) - at(7, 0) - 0.2)], action="daantti? two-shot, tracking in", visual="daantti")
shot(7, 3, "medium", "drift", [MA(x=0.9, view="front", expr="happy", arm="give")], grade=HALL_G, doorLight=1, phoneOff=True,
     path=[dict(x=cx(0.9) - 30, y=-500, z=1.5), dict(at=0.1, x=cx(0.9) - 20, y=-510, z=1.95, dur=at(8, 0) - at(7, 3) - 0.1)], action="ya gale lagaati?", visual="gale lagaati")
# 16 feeling beat: Neha goes quiet (closer), then smiles as the room warms
shot(8, 0, "closeup", "dolly-in", [Ne(expr="neutral", arm="down", view="three", facing=1)], grade=HALL_G, doorLight=1, phoneOff=True, calmAnim=dict(**{"from": 0.2}, dur=3.0, to=0.5),
     path=[dict(x=cx(BX) + 20, y=-560, z=1.7), dict(at=0.1, z=2.3, dur=at(8, 4) - at(8, 0) - 0.1)], action="Neha goes quiet", visual="chup")
shot(8, 4, "medium", "drift", [Ne(expr="happy", arm="down", view="three", facing=1)], grade=CALM_G, doorLight=1, phoneOff=True, calm=0.5, calmAnim=dict(**{"from": 0}, dur=2.0, to=0.5, base=0.5),
     path=[dict(x=cx(BX) + 20, y=-550, z=2.2), dict(at=0.1, x=cx(BX) + 40, y=-540, z=1.5, dur=at(9, 0) - at(8, 4) - 0.1)], action="she smiles; zoom out, dawn comes", visual="muskurayi")
# 18 'गीता कहती है': the window at sunrise, crane down to the two of them
shot(9, 0, "wide", "crane", [Ne(expr="serene", arm="down", view="three", facing=1, x=-0.25), MA(x=0.75, view="three", facing=-1, expr="happy")], wipe="whip", grade=CALM_G, calm=1, petals=0.6,
     doorLight=0.4, phoneOff=True,
     path=[dict(x=-250, y=-1200, z=1.2), dict(at=0.05, x=170, y=-470, z=0.98, dur=at(9, 3) - at(9, 0) - 0.1)], action="sunrise in the window; crane down to Neha and Maa", visual="geeta kehti hai")
shot(9, 3, "medium", "drift", [Ne(expr="serene", arm="down", view="three", facing=1)], grade=CALM_G, calm=1, phoneOff=True,
     path=[dict(x=cx(BX) + 30, y=-540, z=1.3), dict(at=0.1, x=cx(BX) + 30, y=-545, z=1.85, dur=at(10, 0) - at(9, 3) - 0.1)], action="khud ko khud hi uthao", visual="khud ko uthao")
# 20 learning: talk to yourself like a friend; the phone returns changed
shot(10, 0, "medium", "drift", [Ne(expr="happy", arm="give", view="three", facing=1, x=-0.1)], grade=CALM_G, calm=1, petals=0.7, phoneOff=True,
     path=[dict(x=cx(-0.1) + 60, y=-520, z=1.15), dict(at=0.2, x=cx(-0.1) + 40, y=-530, z=1.55, dur=at(10, 7) - at(10, 0) - 0.2)], action="aaj raat khud se baat karo", visual="khud se baat")
shot(10, 7, "macro", "push-in", [], grade=CALM_G, calm=1, prop=dict(kind="phone", text="खुद से कहो: तू काफ़ी है", noHand=True),
     action="RETURN: the same phone now says tu kaafi hai", visual="tu kaafi hai")
shot(10, 11, "medium", "orbit", [Ne(expr="happy", arm="down", view="three", facing=1, x=-0.25), MA(x=0.7, view="three", facing=-1, expr="happy")], grade=CALM_G, calm=1, petals=0.9, phoneOff=True,
     path=[dict(x=100, y=-460, z=1.2), dict(at=0.2, x=220, y=-460, z=1.0, dur=at(11, 0) - at(10, 11) - 0.2)], action="friend ki tarah", visual="dost ki tarah")
# 23 follow ask, then the pull-out for the end
shot(11, 0, "medium", "drift", [Ne(expr="happy", arm="down", view="three", facing=1, x=-0.25), MA(x=0.7, view="three", facing=-1, expr="happy")], grade=CALM_G, calm=1, petals=1.0, phoneOff=True,
     path=[dict(x=170, y=-450, z=1.5), dict(at=0.2, x=170, y=-450, z=1.2, dur=at(11, 8) - at(11, 0) - 0.2)], action="follow karo", visual="follow")
shot(11, 8, "wide", "pull-out", [Ne(expr="happy", arm="pranam", view="front", x=-0.2), MA(x=0.7, view="three", facing=-1, expr="happy", arm="pranam")], grade=CALM_G, calm=1, petals=1.0, phoneOff=True,
     path=[dict(x=170, y=-450, z=1.35), dict(at=0.2, x=190, y=-480, z=0.95, dur=1.6)], action="jai shri krishna, zoom out to the room", visual="jai shri krishna")
card_off = round(end_t - at(11, 10) + 0.75, 2)
shot(11, 10, "medium", "drift", [], place="verse", offset=card_off, action="Gita 6.5", visual="")
card_t = at(11, 10) + card_off
total = round(card_t + 5.0, 2)

P["shots"] = shots
P["voice"]["audioDuration"] = total
P["name"] = "dharma.katha #3 · मैं ही पीछे हूँ?"
P["series"] = dict(CAST["series"], grade=NIGHT_G)
P["characters"] = CAST["characters"]
P["script"].update(title="dharma.katha #3 · मैं ही पीछे हूँ?", limit=62, wps=2.4,
    frame0="Neha, 22, awake in bed at 2 a.m., the blue phone glow on a sad face. Problem: comparing herself with everyone online.",
    feeling="relief", hookText="",
    ending="Neha smiles, dawn, the phone now says 'तू काफ़ी है'; verse card Gita 6.5.",
    drift="Approved script (12 lines, ~95 words). An imagined story (काल्पनिक कथा); only the verse is from the Gita. Narrator quotes 'गीता कहती है' with the meaning of 6.5.")
P["ideas"] = [dict(title="मैं ही पीछे हूँ?", feeling="relief", structure="2 a.m. hook → comparison → mother's question → turn → Gita 6.5 → lesson", pain="comparing yourself with others online",
                   sendTo="a friend who is stressed by social media", hero="Neha", twist="'what if your friend said it?'", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "ending", "specific", "twist") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=84, y=420, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(loopAt=total + 5, verse=dict(title="भगवद्गीता · अध्याय 6 · श्लोक 5",
    lines=["उद्धरेदात्मनात्मानं", "नात्मानमवसादयेत्।", "आत्मैव ह्यात्मनो बन्धु-", "रात्मैव रिपुरात्मनः॥"],
    meaning="अपने को खुद ऊपर उठाओ, गिराओ मत; आप ही अपने मित्र हैं और आप ही अपने शत्रु।", handle="@dharma.katha"),
    cards=[card(["रात 2 बजे", "नींद गायब"], 0.2, at(0, 4) - 0.1),
           card(["बस मैं ही पीछे हूँ?"], at(2, 3) + 0.1, at(3, 0) - 0.1, size=76, y=430),
           card(["अगर यही बात", "तेरी सहेली कहती?"], at(6, 0) + 0.1, at(6, 6) - 0.1, size=70, y=470),
           card(["आज की सीख", "खुद से दोस्त की तरह बात करो"], at(10, 0) + 0.1, at(10, 7) - 0.1, size=58, y=1560),
           card(["FOLLOW", "@dharma.katha"], at(11, 3) - 0.05, at(11, 5) - 0.1),
           card(["कमेंट करें:", "जय श्री कृष्ण"], at(11, 5) + 0.05, card_t - 0.2)])
P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
vl = lufs(os.path.join(HERE, NAME + ".wav"))
def snd(sid, name, kind, t0, key, until="", under=10, **kw):
    m = SFX[key]; kw.setdefault("gain", max(-24, min(6, round(vl - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))))
    d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, t0), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
         "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}; d.update(kw); return d
t_d = at(8, 4)   # the smile: night turns to morning
P["sounds"] = [
    snd("a_night", "Night room tone, crickets", "ambience", 0.0, "crickets", until=t_d + 2.0, under=22),
    snd("a_flute", "Bansuri, soft", "music", at(8, 0), "flute", until=total, under=22),
    snd("a_breeze", "Morning breeze", "ambience", t_d, "breeze", until=total, under=29),
    snd("a_birds", "Dawn birds", "ambience", at(9, 0), "birds", until=total, under=26),
    snd("w_a", "Whip: the feed", "cue", at(1, 0) - 0.3, "whoosh", under=13),
    snd("w_b", "Whip: Maa at the door", "cue", at(3, 0) - 0.3, "whoosh", under=13),
    snd("w_c", "Whip: the friend question", "cue", at(6, 0) - 0.3, "whoosh", under=13),
    snd("w_d", "Whip: dawn", "cue", at(9, 0) - 0.3, "whoosh", under=13),
    snd("w_e", "Whip: verse card", "cue", card_t - 0.3, "whoosh", under=13),
    snd("a_ch1", "Chime: the smile", "cue", t_d + 0.1, "chime", under=17),
    snd("a_ch2", "Chime: tu kaafi hai", "cue", at(10, 7) + 0.1, "chime", under=17),
    snd("a_bell", "Temple bell, verse card", "cue", card_t + 0.1, "bell", until=card_t + 5.0, under=17),
]
P["post"] = dict(
    title="मैं ही पीछे हूँ? सोशल मीडिया की तुलना और गीता 6.5 की सीख",
    caption=("रात को फ़ोन में सबकी तरक्की देखकर खुद को छोटा लगता है? गीता 6.5 की सीख | काल्पनिक कथा\n\n"
             "👇 कमेंट में लिखें: जय श्री कृष्ण 🙏 और बताएँ, आज आपने खुद से क्या अच्छा कहा?\n\n"
             "नेहा रात दो बजे फ़ोन में सबकी तरक्की देखकर खुद को पीछे समझ रही थी। माँ ने बस एक सवाल पूछा: यही बात तेरी सहेली कहती, तो तू क्या करती? "
             "सीख: खुद से भी वैसे ही बात करो जैसे अपने दोस्त से करते हो।\n\n"
             "📖 भगवद्गीता 6.5\nउद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥\n"
             "अर्थ: अपने को खुद ऊपर उठाओ, गिराओ मत; आप ही अपने मित्र हैं और आप ही अपने शत्रु।\n\n"
             "🔔 ऐसी कथाएँ रोज़ पाने के लिए @dharma.katha को Follow करें, और भेजें उसे जो आज खुद को दूसरों से तौल रहा है।\n"
             "(यह एक काल्पनिक कथा है; केवल श्लोक गीता से है।)\n\n"
             "#BhagavadGita #GitaGyan #SanatanDharma #DharmaKatha #SelfLove #MentalHealth"),
    description="मैं ही पीछे हूँ? | गीता 6.5", hashtags="#BhagavadGita #GitaGyan #SanatanDharma #DharmaKatha #SelfLove #MentalHealth",
    ask="कमेंट में लिखें: जय श्री कृष्ण", pinned="आज आपने खुद से क्या अच्छा कहा? एक लाइन में लिखिए, और ऐसी कथाओं के लिए Follow कीजिए 🙏", coverTime=round(at(0, 4) - 0.3, 2))
credits = ["# CREDITS · dharma.katha #3 · मैं ही पीछे हूँ?", "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""]
credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
            "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Verse: Bhagavad Gita 6.5, Gita Press text (to be checked letter by letter against the printed edition)."]
open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
