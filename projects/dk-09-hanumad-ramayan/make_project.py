#!/usr/bin/env python3
"""dharam.gita.gyan #9 · हनुमान जी ने अपनी रामायण समुद्र में क्यों फेंकी? Builds dk-09-hanumad-ramayan.json from the voice + word clock.

Run:  python3 fetch_sfx.py ; python3 voice_stage.py ; python3 make_project.py
Source: folk tale (लोककथा, "हनुमद् रामायण"); not in the Valmiki Ramayana or the Ramcharitmanas. The voice says "कथा है कि".
"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-09-hanumad-ramayan"
P = json.load(open(os.path.join(HERE, NAME + ".json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))
SFXP = os.path.join(HERE, "sfx", "sources.json"); SFX = json.load(open(SFXP)) if os.path.exists(SFXP) else {}
words = [l["text"].split() for l in P["script"]["lines"]]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
clock = P["voice"]["clock"] = [{"t": 0, "end": 0} for _ in tokens]
def spread(line, first, n, t0, t1):  # words spread by length inside one stretch of speech (between two pauses)
    i0 = tokens.index((line, first)); ws = words[line][first:first + n]; tot = sum(len(w) + 1 for w in ws); t = t0
    for k, w in enumerate(ws):
        d = (t1 - t0) * (len(w) + 1) / tot; clock[i0 + k]["t"] = round(t, 3); clock[i0 + k]["end"] = round(t + d * 0.9, 3); t += d
# Speech between pauses (silencedetect -32 dB, 0.12 s); every piece was transcribed on its own, so its words are known.
PIECES = [(0, 0, 3, 0.27, 1.16), (0, 3, 4, 1.31, 2.46), (0, 7, 2, 2.70, 3.26), (0, 9, 3, 3.38, 3.92),
          (1, 0, 7, 4.19, 5.99), (1, 7, 2, 6.24, 6.87), (1, 9, 2, 7.03, 7.54),
          (2, 0, 4, 7.81, 9.31), (2, 4, 6, 9.60, 11.46),
          (3, 0, 5, 11.73, 13.16), (3, 5, 3, 13.48, 14.26), (3, 8, 3, 14.43, 15.03),
          (4, 0, 2, 15.31, 15.99), (4, 2, 4, 16.26, 17.21),
          (5, 0, 5, 17.48, 19.32), (5, 5, 2, 19.64, 20.39), (5, 7, 2, 20.53, 21.18),
          (6, 0, 3, 21.46, 22.61), (6, 3, 6, 22.95, 24.46), (6, 9, 2, 24.80, 25.46), (6, 11, 3, 25.65, 26.88),
          (7, 0, 2, 27.14, 27.96), (7, 2, 7, 28.22, 30.68),
          (8, 0, 2, 31.56, 32.40), (8, 2, 6, 32.72, 34.16),
          (9, 0, 5, 34.43, 35.49), (9, 5, 4, 35.81, 36.78),
          (10, 0, 3, 37.04, 37.81), (10, 3, 2, 38.13, 38.53), (10, 5, 3, 38.83, 39.47), (10, 8, 2, 39.79, 40.83)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।—'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; card_t = round(end_t + 0.45, 2); total = round(card_t + 5.0, 2)

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="himalaya", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=round(offset, 2), place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)
VAL = lambda x, **kw: sc("c_valmiki", **{**dict(x=x, facing=1, armNow=True, held="pothi"), **kw})  # noqa: E731
HAN = lambda x, **kw: sc("c_hanuman", **{**dict(x=x, facing=-1, armNow=True, expr="serene"), **kw})  # noqa: E731
def cam(*keys):  # (x, y, z[, at, dur]) world point at the frame centre
    out = [dict(x=keys[0][0], y=keys[0][1], z=keys[0][2])]
    for k in keys[1:]: out.append(dict(x=k[0], y=k[1], z=k[2], at=round(k[3], 2) if len(k) > 3 else 0.1, dur=round(k[4], 2) if len(k) > 4 else 2.0))
    return out
g = lambda l, w, l2, w2: round(at(l2, w2) - at(l, w), 2)  # noqa: E731
T = lambda a, b, at_, dur: {"from": a, "to": b, "at": round(at_, 2), "dur": round(dur, 2)}  # noqa: E731
SEA = dict(warm="#ffc489", cool="#24406b", coolAmt=0.05, warmAmt=0.16, bloom=0.16, shafts=0.05, dust=10, vignette=0.32)
DAWN = dict(warm="#ffd9a0", cool="#29456e", coolAmt=0.10, warmAmt=0.06, bloom=0.12, shafts=0.04, dust=8, vignette=0.3)
DAY = dict(warm="#ffd9a0", cool="#29456e", coolAmt=0.04, warmAmt=0.12, bloom=0.14, shafts=0.05, dust=10, vignette=0.3)
GOLD = dict(warm="#ffcf8f", cool="#24406b", coolAmt=0.03, warmAmt=0.18, bloom=0.2, shafts=0.08, dust=22, vignette=0.28)
RAMS = ["श्रीराम", "जय राम", "सीताराम"]
SLAB = dict(w=540, h=560, rows=3, size=98, text=["श्रीराम", "जय राम", " "], glow=0.75, tilt=-0.03)

# 1 frame 0: Hanuman ji on the sea cliff, his own carved stone over his head
shot(0, 0, "low", "push-in", [HAN(-0.1, facing=1, arm="overhead", expr="neutral", fx=dict(slab=SLAB, aura=0.4, wind=0.9))], place="sindhu", grade=SEA, calm=0.7, hm=dict(edge=230),
     path=cam((20, -640, 0.84), (10, -690, 0.98, 0.0, g(0, 0, 0, 7))), roll=dict(**{"from": -2, "to": 0.5, "at": 0, "dur": 2.4}), action="Hanuman ji holds his carved stone over the sea", visual="apni likhi Ramayan")
# 2 'समुद्र में क्यों फेंक दी?': the stone flies, the camera follows it down, the splash on 'दी'
fl = g(0, 7, 0, 10)
shot(0, 7, "wide", "follow", [HAN(-0.42, facing=1, arm="overhead", expr="neutral", armTo=dict(at=0.3, dur=0.5, to=0), fx=dict(aura=0.3, wind=1))], place="sindhu", grade=SEA, calm=0.7,
     hm=dict(edge=60, stones=[dict(x0=-190, y0=-1010, x1=560, y1=330, at=0.0, dur=round(fl + 0.1, 2), h=130, w=520, hh=540, size=98, text=SLAB["text"], seed=5, spin=1.3)]), fx=dict(shake=round(fl + 0.1, 2)),
     path=cam((60, -520, 0.72), (290, -120, 0.86, 0.1, fl + 0.3)), action="he throws it into the sea", visual="samudra, phenk di")
# 3 'कथा है कि लंका युद्ध के बाद': he comes flying over the peaks (flashback)
shot(1, 0, "wide", "crane", [HAN(0.15, enterFrom=-1.9, facing=1, y=-560, clipY=4000, scale=0.72, fx=dict(pose="fly", aura=0.5))], grade=DAWN, calm=0.25, wipe="dust", hm=dict(carve=0, snow=0.9),
     path=cam((-60, -1000, 0.66), (40, -860, 0.8, 0.0, g(1, 0, 1, 7))), action="after the war he flies to the Himalaya", visual="Himalaya, udaan")
# 4 'हनुमान जी हिमालय गए': he stands before the bare rock
shot(1, 7, "medium", "orbit", [HAN(0.0, facing=1, expr="serene")], grade=DAWN, calm=0.4, hm=dict(carve=0, snow=0.7),
     path=cam((-60, -600, 0.95), (90, -570, 1.08, 0.0, g(1, 7, 2, 0))), action="among the peaks, bare rocks", visual="Hanuman ji, Himalaya")
# 5 'वहाँ अपने': his hand goes to the rock
shot(2, 0, "low", "dolly-in", [HAN(-0.1, facing=1, arm="carve", expr="serene", armNow=False)], grade=DAY, calm=0.5, hm=dict(wall=dict(x=540, w=600, h=1000, rows=8, size=62), carve=dict(**{"from": 0.3, "to": 0.5, "at": 0, "dur": 1.0}), glow=0.5, chips=dict(x=262, y=-610), snow=0.5),
     path=cam((200, -560, 0.98), (240, -600, 1.08, 0.0, g(2, 0, 2, 2))), action="he touches the rock with a fingernail", visual="chattaan")
# 6 'नाखूनों से': the nail cuts "राम"
shot(2, 2, "macro", "push-in", [HAN(0)], grade=DAY, calm=0.5, prop=dict(kind="dkcarve", text="", dur=round(g(2, 2, 2, 6) - 0.25, 2)), action="the nail cuts Ram into stone", visual="naakhoon, Ram")
# 7 'उन्होंने राम-कथा लिख दी।': the whole rock wall is full
shot(2, 6, "wide", "pull-out", [HAN(-0.42, facing=1, arm="carve", scale=0.92)], grade=DAY, calm=0.6, hm=dict(big=True, bigX=80, carve=dict(**{"from": 0.45, "to": 1, "at": 0, "dur": 1.2}), glow=0.55, chips=dict(x=60, y=-560), snow=0.4),
     path=cam((60, -640, 1.0), (60, -840, 0.7, 0.0, g(2, 6, 3, 0))), action="the wall of verses", visual="Ram-katha")
# 8 'एक दिन महर्षि वाल्मीकि आए…': the sage arrives with his book
shot(3, 0, "medium", "pan-right", [VAL(-0.05, enterFrom=-1.1, expr="serene")], grade=DAY, calm=0.75, hm=dict(carve=1, snow=0.4),
     path=cam((-300, -470, 0.92), (60, -520, 1.02, 0.0, 1.5)), action="Valmiki arrives, his palm-leaf book under the arm", visual="maharshi Valmiki")
# 9 'पढ़ते ही उनकी': from behind, he reads the wall
shot(3, 5, "wide", "dolly-in", [VAL(-0.2, view="back", held="none")], grade=DAY, calm=0.75, hm=dict(big=True, bigX=80, carve=1, glow=0.7, snow=0.3),
     path=cam((60, -760, 0.72), (70, -790, 0.79, 0.0, g(3, 5, 3, 8))), action="he reads the verses", visual="padhte hi")
# 10 'आँखें भर आईं।': the tears
shot(3, 8, "closeup", "push-in", [VAL(-1.3, expr="sad")], grade=DAY, calm=0.75, hm=dict(slabs=False, snow=0.3),
     path=cam((-656, -620, 1.7), (-661, -640, 2.05, 0.0, g(3, 8, 4, 0))), action="his eyes fill", visual="aankhein")
# 11 'कारण पूछा, तो वाल्मीकि जी बोले:': Hanuman ji asks gently
shot(4, 0, "wide", "orbit", [VAL(-0.56, expr="sad"), HAN(0.52, arm="give", expr="sad", armNow=False)], grade=DAY, calm=0.75, hm=dict(carve=1, snow=0.3),
     path=cam((-50, -500, 0.86), (30, -520, 0.96, 0.0, g(4, 0, 5, 0))), action="Hanuman ji asks why", visual="kaaran poochha")
# 12 'इतनी सुंदर रामायण के आगे…'
shot(5, 0, "medium", "dolly-in", [VAL(-0.05, expr="sad", arm="give", speakAs="SUTRADHAR")], grade=DAY, calm=0.75, focus="c_valmiki", hm=dict(wall=dict(x=560, w=600, h=1100, rows=9, size=62), carve=1, glow=0.7, snow=0.3),
     path=cam((190, -560, 0.98), (170, -590, 1.12, 0.0, g(5, 0, 5, 5))), action="he points at the shining rocks", visual="itni sundar Ramayan")
# 13 'मेरी रामायण कौन पढ़ेगा?': the insert of his own book, then up to his face
shot(5, 5, "insert", "tilt-up", [VAL(-1.3, view="front", expr="sad", arm="pothi", held="none", speakAs="SUTRADHAR")], grade=DAY, calm=0.7, hm=dict(slabs=False, snow=0.3),
     path=cam((-676, -430, 2.7), (-676, -455, 2.6, 0.0, 0.5), (-676, -590, 1.75, 0.55, 0.9)), action="his own palm-leaf book", visual="meri Ramayan, pothi")
# 14 'मेरी रामायण तो': Hanuman ji answers, hand on the heart
shot(6, 0, "closeup", "push-in", [HAN(0, facing=-1, arm="heart", armNow=False)], grade=DAY, calm=0.85, hm=dict(wall=dict(x=330, w=640, h=1250, rows=10, size=66), carve=1, glow=0.5, snow=0.3),
     path=cam((-10, -640, 1.4), (-10, -665, 1.62, 0.0, g(6, 0, 6, 3))), action="hand on the heart", visual="meri Ramayan to")
# 15 'बस प्रभु राम के लिए थी।': palms joined before the glowing name
shot(6, 3, "low", "pull-out", [HAN(0, view="front", arm="pranam", fx=dict(aura=1))], grade=GOLD, calm=0.95, petals=0.4, hm=dict(big=True, bigX=0, carve=1, glow=0.6, snow=0.1),
     path=cam((0, -700, 1.05), (0, -780, 0.77, 0.0, g(6, 3, 6, 9))), action="for the love of Ram", visual="prabhu Ram")
# 16 'दुनिया को आपकी रामायण चाहिए।': he gives the honour to Valmiki
shot(6, 9, "medium", "orbit", [VAL(-0.52, expr="thinking"), HAN(0.5, arm="give", expr="happy")], grade=GOLD, calm=0.95, hm=dict(carve=1, glow=0.3, snow=0.2),
     path=cam((60, -540, 1.0), (-60, -560, 1.12, 0.0, g(6, 9, 7, 0))), action="the world needs your Ramayan", visual="aapki Ramayan")
# 17 'और मुस्कुराकर,': the smile, the stone goes up
shot(7, 0, "low", "push-in", [HAN(0, facing=1, arm="overhead", expr="happy", armNow=False, fx=dict(slab=SLAB, aura=0.6))], grade=GOLD, calm=0.95, hm=dict(slabs=False, snow=0.2),
     path=cam((10, -650, 1.2), (10, -720, 1.0, 0.0, g(7, 0, 7, 2))), action="smiling he lifts the stones", visual="muskurakar")
# 18 'उन्होंने सारी चट्टानें': flying to the sea, all the rocks on his palm
shot(7, 2, "wide", "follow", [HAN(-0.1, facing=1, y=-330, clipY=4000, scale=0.86, expr="happy", fx=dict(pose="fly", aura=0.7, carry=True))], place="gagan", grade=GOLD, calm=1,
     path=cam((-40, -760, 0.82), (30, -800, 0.92, 0.0, g(7, 2, 7, 5))), action="he carries all the rocks", visual="saari chattaanein")
# 19 'समुद्र में बहा दीं!': three stones, three splashes
shot(7, 5, "topdown", "pull-out", [HAN(-0.62, facing=1, arm="give", expr="happy", scale=0.9)], place="sindhu", grade=SEA, calm=0.9,
     hm=dict(edge=-90, stones=[dict(x0=-60, y0=-900, x1=170, y1=330, at=-0.1, dur=0.6, h=150, w=330, hh=320, seed=5, spin=0.9), dict(x0=-40, y0=-960, x1=600, y1=420, at=0.12, dur=0.75, h=210, w=380, hh=330, seed=37, spin=1.2), dict(x0=-40, y0=-1000, x1=360, y1=560, at=0.42, dur=0.8, h=230, w=430, hh=410, seed=23, spin=-0.8)]), fx=dict(shake=0.5),
     path=cam((100, -330, 0.74), (190, -120, 0.7, 0.0, 1.6)), action="all his work goes into the sea", visual="samudra mein baha di")
# 20 silence: the glowing names go down into the blue
shot(7, 8, "wide", "tilt-down", [], offset=0.42, place="sindhu", grade=dict(GOLD, warmAmt=0.04, vignette=0.36), calm=1, hm=dict(deep=True),
     path=cam((0, -900, 0.86), (0, -640, 0.98, 0.0, 1.4)), action="the stones sink, still glowing", visual="chattaanein doobti hain")
G = -1.75; GX = G * 520
# 21 'असली बड़प्पन…': Hanuman ji bows to the sage
shot(8, 0, "medium", "dolly-in", [VAL(G-0.52, expr="sad", held="none", arm="pranam"), HAN(G+0.5, arm="pranam", fx=dict(aura=0.8))], grade=GOLD, calm=1, petals=0.5, hm=dict(slabs=False, snow=0.1),
     path=cam((GX+0, -520, 0.92), (GX+0, -550, 1.06, 0.0, g(8, 0, 8, 2))), action="both bow to each other", visual="badappan")
# 22 'दूसरों का मान रखने में है।': his face, tears and a smile
shot(8, 2, "closeup", "push-in", [VAL(G+0, expr="happy", held="none", arm="pranam")], grade=GOLD, calm=1, petals=0.6, hm=dict(slabs=False, snow=0.1),
     path=cam((GX+20, -610, 1.55), (GX+15, -630, 1.85, 0.0, g(8, 2, 9, 0))), action="the sage smiles", visual="maan")
# 23 'आज किसी की मेहनत की,': the book opens again
shot(9, 0, "insert", "tilt-up", [VAL(G+0, view="front", expr="happy", arm="pothi", held="none")], grade=GOLD, calm=1, petals=0.6, hm=dict(slabs=False, snow=0.1),
     path=cam((GX+0, -440, 2.5), (GX+0, -580, 1.6, 0.25, 0.9)), action="he opens his book with a smile", visual="mehnat, pothi")
# 24 'दिल से तारीफ़ करो।': Hanuman ji praises the book
shot(9, 5, "medium", "orbit", [VAL(G-0.52, expr="happy", arm="pothi", held="none"), HAN(G+0.5, arm="give", expr="happy", fx=dict(aura=0.6))], grade=GOLD, calm=1, petals=0.7, hm=dict(slabs=False, snow=0.1),
     path=cam((GX+70, -540, 1.1), (GX-10, -550, 1.0, 0.0, g(9, 5, 10, 0))), action="Hanuman ji praises him", visual="taareef")
# 25 'ऐसी कथा रोज़? फ़ॉलो करो!': wide, both under the peaks
shot(10, 0, "wide", "crane", [VAL(G-0.5, expr="happy", arm="pothi", held="none"), HAN(G+0.48, arm="pranam", fx=dict(aura=0.8))], grade=GOLD, calm=1, petals=0.9, hm=dict(slabs=False, snow=0.1),
     path=cam((GX+0, -640, 0.84), (GX+0, -760, 0.7, 0.0, g(10, 0, 10, 5))), action="under the golden peaks", visual="katha, follow")
# 26 'कमेंट में लिखो: जय बजरंगबली!': Hanuman ji
shot(10, 5, "low", "push-in", [HAN(G+0, view="front", arm="pranam", fx=dict(aura=1))], grade=GOLD, calm=1, petals=1.0, hm=dict(slabs=False, snow=0),
     path=cam((GX+0, -560, 0.95), (GX+0, -590, 1.16, 0.0, card_t - at(10, 5))), action="Jai Bajrangbali", visual="Bajrangbali")
# 27 source card
shot(10, 9, "medium", "drift", [], place="verse", offset=card_t - at(10, 9), action="source card", visual="")

P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #9 · हनुमान जी ने अपनी रामायण समुद्र में क्यों फेंकी?"
P["series"] = dict(CAST["series"], grade=DAY); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=56, wps=2.5, frame0="Hanuman ji on a sea cliff holds the stone he carved over his head, about to throw it.",
    feeling="wonder, tenderness, humility", hookText="", ending="Hanuman ji with joined palms, source card, follow pill to the last frame.", drift="See script.md.")
P["ideas"] = [dict(title="हनुमान जी ने अपनी रामायण क्यों फेंकी", feeling="wonder → tears → humility", structure="question → flashback → tears → gift → lesson", pain="your best work makes someone else feel small", sendTo="a friend who worked hard and was not praised", hero="Hanuman ji", twist="he drowns his own work so another's can live", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=1 if k in ("escalation", "ending") else 2, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(at(10, 3) - 0.1, 2)}, to=round(total, 2), tapAt=round(at(10, 4), 2), y=1480), loopAt=total + 5,
    verse=dict(title="हनुमद् रामायण · लोककथा", lines=["असली बड़प्पन है,", "दूसरों का मान रखना"], meaning="यह प्रचलित लोककथा है, वाल्मीकि रामायण या रामचरितमानस का प्रसंग नहीं।", handle="@dharam.gita.gyan"),
    cards=[dict(lines=["हनुमान जी ने अपनी", "रामायण क्यों फेंकी?"], accent="#ffd24a", stroke="#3a0d0a", size=92, y=235, **{"from": -0.5}, to=round(at(1, 0) - 0.1, 2))])
TAGS = "#HanumanJi #Ramayan #Valmiki #SanatanDharma #DharamGitaGyan #HindiStories"
P["post"] = dict(title="हनुमान जी ने अपनी रामायण समुद्र में क्यों फेंकी? | हनुमद् रामायण",
    caption=("हनुमान जी ने अपनी रामायण समुद्र में क्यों फेंकी? हनुमद् रामायण की कथा\n\n"
             "पहली बार सुनी? Comment में जय बजरंगबली 🙏 लिखें!\n\n"
             "अपनी मेहनत से किसी और का मान बड़ा रखना, यही असली बड़प्पन है। आज किसी एक की मेहनत की दिल से तारीफ़ करो।\n\n"
             "📖 कथा के अनुसार: यह एक प्रचलित लोककथा है (वाल्मीकि रामायण या रामचरितमानस का प्रसंग नहीं)।\n\n" + TAGS),
    description="हनुमद् रामायण की लोककथा | हनुमान जी और महर्षि वाल्मीकि", hashtags=TAGS, ask="Comment में जय बजरंगबली लिखें",
    pinned="आज आप किसकी मेहनत की तारीफ़ करेंगे? नाम Comment करें 👇 (ऐसी और कथाओं के लिए Follow करें)", coverTime=1.6)
P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
P["sounds"] = []
if SFX:
    with ThreadPoolExecutor(4) as ex: LV = dict(zip(SFX, ex.map(lambda k: lufs(os.path.join(HERE, "sfx", k + ".mp3")), SFX)))
    vl = lufs(os.path.join(HERE, NAME + ".wav"))
    def snd(sid, name, kind, t0, key, until="", under=10, **kw):
        m = SFX[key]; kw.setdefault("gain", max(-24, min(6, round(vl - under - max(-60, LV[key]), 1))))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, t0), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
             "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}; d.update(kw); return d
    st = {s["id"]: at(s["trigger"]["line"], s["trigger"]["word"]) + s["offset"] for s in shots}
    P["sounds"] = [
        snd("a_sea", "The sea below the cliff", "ambience", 0.0, "sea", until=at(1, 0), under=17),
        snd("a_gulls", "Gulls", "ambience", 0.0, "gulls", until=at(1, 0), under=25),
        snd("a_whoosh", "The stone flies", "cue", at(0, 7), "whoosh", under=10),
        snd("a_splash", "Splash: the stone hits the sea", "cue", st["s2"] + fl + 0.05, "splash", under=7),
        snd("a_wind", "Mountain wind", "ambience", at(1, 0) - 0.1, "wind", until=at(7, 2), under=25),
        snd("a_tabla", "Tabla under the story", "music", at(1, 0), "tabla", until=at(3, 8), under=22),
        snd("a_scr1", "Nail on stone", "cue", at(2, 0) + 0.35, "scratch", until=at(2, 2), under=16),
        snd("a_scr2", "Nail cuts the stone", "cue", at(2, 2) + 0.05, "scratch", under=11),
        snd("a_spark", "Chime: the name glows", "cue", at(2, 9), "sparkle", under=17),
        snd("a_river", "River", "ambience", at(3, 0), "river", until=at(7, 2), under=27),
        snd("a_steps", "The sage walks up", "cue", at(3, 0), "steps", until=at(3, 0) + 1.2, under=20),
        snd("a_flute1", "Bansuri: the tears", "music", at(3, 8), "flute", until=at(6, 3), under=20),
        snd("a_bell", "Temple bell: for Ram", "cue", at(6, 4), "bell", until=at(6, 9) + 0.8, under=17),
        snd("a_stone", "He lifts the stone", "cue", at(7, 0), "stone", under=9),
        snd("a_rumble", "The rocks rise", "cue", at(7, 0) + 0.2, "rumble", until=at(7, 5), under=19),
        snd("a_whoosh2", "Over the sea", "cue", at(7, 2), "whoosh", under=12),
        snd("a_sea2", "The sea", "ambience", at(7, 2), "sea", until=st["s20"] + 0.1, under=18),
        snd("a_spl1", "Splash 1", "cue", st["s19"] + 0.48, "splash", under=8),
        snd("a_spl2", "Splash 2", "cue", st["s19"] + 0.86, "splash", under=10),
        snd("a_spl3", "Splash 3", "cue", st["s19"] + 1.2, "splash", until=st["s20"] + 0.9, under=9),
        snd("a_under", "Under the water", "ambience", st["s20"], "under", until=at(8, 0) + 0.2, under=18),
        snd("a_flute", "Bansuri", "music", at(8, 0) - 0.2, "flute", until=total, under=18),
        snd("a_birds", "Birds", "ambience", at(8, 0), "birds", until=total, under=27),
        snd("a_chime", "Chime: the book opens", "cue", at(9, 0), "chime", under=16),
        snd("a_bell2", "Temple bell: Jai Bajrangbali", "cue", at(10, 8), "bell", until=card_t + 2.2, under=15)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: popular folk tale (लोककथा), हनुमद् रामायण."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
