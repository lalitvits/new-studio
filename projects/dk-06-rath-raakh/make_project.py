#!/usr/bin/env python3
"""dharam.gita.gyan #6 · श्रीकृष्ण के उतरते ही अर्जुन का रथ राख क्यों हो गया? Builds dk-06-rath-raakh.json from the voice + word clock.

Run:  python3 projects/dk-06-rath-raakh/fetch_sfx.py ; .../voice_stage.py ; .../fix_line11.py 32.01 35.00 ; .../make_project.py
Source: Mahabharata, Shalya Parva (Gada-yuddha Parva), ch. 62 in the Ganguli translation: Krishna has Arjuna alight first with Gandiva
and the quivers, alights after him, the ape on the banner vanishes, the car burns; Krishna: it was burnt before by the celestial weapons
of Drona and Karna and held together because he sat on it. (Not checked against the text in this session; the creator chose to go on.)
Hanuman ji as guardian of the chariot: belief (line 11 says "मान्यता है").
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-06-rath-raakh"
P = json.load(open(os.path.join(HERE, NAME + ".json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))
SFXP = os.path.join(HERE, "sfx", "sources.json"); SFX = json.load(open(SFXP)) if os.path.exists(SFXP) else {}
clock = P["voice"]["clock"]
words = [l["text"].split() for l in P["script"]["lines"]]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
if len(clock) != len(tokens):  # line 11 was made again with one word more: every word gets its time from PIECES below
    clock = P["voice"]["clock"] = [{"t": 0, "end": 0} for _ in tokens]
def spread(line, first, n, t0, t1):  # words spread by length inside one stretch of speech (between two pauses)
    i0 = tokens.index((line, first)); ws = words[line][first:first + n]; tot = sum(len(w) + 1 for w in ws); t = t0
    for k, w in enumerate(ws):
        d = (t1 - t0) * (len(w) + 1) / tot; clock[i0 + k]["t"] = round(t, 3); clock[i0 + k]["end"] = round(t + d * 0.9, 3); t += d
# the pieces of speech between pauses (silencedetect -32 dB, 0.1 s), each transcribed on its own to know which words it holds
PIECES = [(0, 0, 1, 0.28, 0.55), (0, 1, 2, 0.68, 1.56), (0, 3, 8, 1.87, 3.95),
          (1, 0, 5, 4.20, 6.10), (1, 5, 1, 6.42, 6.54), (1, 6, 5, 6.64, 7.88),
          (2, 0, 2, 8.46, 9.07), (2, 2, 3, 9.40, 10.51),
          (3, 0, 1, 10.99, 11.24), (3, 1, 4, 11.70, 13.31), (3, 5, 1, 13.64, 13.89), (3, 6, 2, 14.00, 14.41),
          (4, 0, 3, 14.67, 15.61), (4, 3, 5, 15.92, 17.05),
          (5, 0, 3, 17.34, 18.49), (5, 3, 6, 18.83, 20.95),
          (6, 0, 6, 21.24, 23.27),
          (7, 0, 1, 23.58, 23.82), (7, 1, 2, 24.72, 25.07), (7, 3, 2, 25.24, 25.66), (7, 5, 4, 25.76, 26.71),
          (8, 0, 7, 27.00, 28.88),
          (9, 0, 5, 29.20, 30.30), (9, 5, 4, 30.67, 31.75),
          (10, 0, 10, 32.04, 34.42),
          (11, 0, 3, 35.29, 36.00), (11, 3, 5, 36.31, 37.34),
          (12, 0, 6, 37.61, 39.60), (12, 6, 3, 39.80, 40.36),
          (13, 0, 4, 40.65, 41.51), (13, 4, 1, 41.85, 42.03), (13, 5, 4, 42.17, 43.15),
          (14, 0, 3, 43.46, 44.33), (14, 3, 2, 44.67, 45.08), (14, 5, 3, 45.40, 46.15), (14, 8, 2, 46.48, 47.09), (14, 10, 1, 47.21, 47.42)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="rathbhumi", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)
KR = lambda x, **kw: sc("c_krishna", **{**dict(x=x), **kw})  # noqa: E731
AR = lambda x, **kw: sc("c_arjun", **{**dict(x=x, held="bow"), **kw})  # noqa: E731
ON = dict(y=-330, clipY=-598)  # standing in the chariot: nothing below the rail
def cam(*keys):  # (x, y, z[, at, dur]) world point at the frame centre
    out = [dict(x=keys[0][0], y=keys[0][1], z=keys[0][2])]
    for k in keys[1:]: out.append(dict(x=k[0], y=k[1], z=k[2], at=k[3] if len(k) > 3 else 0.1, dur=k[4] if len(k) > 4 else 2.0))
    return out
g = lambda l, w, l2, w2: round(at(l2, w2) - at(l, w), 2)  # noqa: E731
r = lambda l, w, l0, w0: round(at(l, w) - at(l0, w0), 2)  # noqa: E731  (time of word l,w inside a shot that starts at l0,w0)
T = lambda a, b, at_, dur: {"from": a, "to": b, "at": round(at_, 2), "dur": round(dur, 2)}  # noqa: E731
DUSK = dict(warm="#ffb070", cool="#3a1c30", coolAmt=0.16, warmAmt=0.22, bloom=0.14, shafts=0.0, dust=10, vignette=0.42)
FIRE = dict(DUSK, warm="#ff9a50", warmAmt=0.3, bloom=0.2, vignette=0.48)
PAST = dict(warm="#ffd59a", cool="#4a3020", coolAmt=0.14, warmAmt=0.34, bloom=0.22, shafts=0.1, dust=26, vignette=0.5)  # the flashback: warm and soft
GOLD = dict(warm="#ffcf8f", cool="#24406b", coolAmt=0.06, warmAmt=0.26, bloom=0.2, shafts=0.12, dust=30, vignette=0.32)

# 1 frame 0: the war is over; Arjun looks at his chariot, smoke already rising from it; Krishna calm behind him
shot(0, 0, "medium", "push-in", [KR(-1.0, facing=1, expr="serene"), AR(-0.38, facing=1, expr="thinking")], grade=DUSK, offset=0,
     rath=dict(x=330, han=0, burn=T(0.3, 0.45, 0, 3.2)), path=cam((-20, -860, 0.8), (-160, -760, 1.02, 0.1, 3.3)), action="Arjun stares at the smoking chariot", visual="yuddh khatm")
# 2 'jal utha': the fire bursts; his face
shot(0, 9, "closeup", "drift", [AR(-0.4, facing=1, expr="scared", noBlink=True)], grade=FIRE, fx=dict(shake=0.05, punch=0.05),
     rath=dict(x=380, han=0, burn=T(0.45, 1, 0, 0.5)), path=cam((-150, -700, 1.85), (-170, -690, 2.05, 0.1, 0.7)), action="the chariot bursts into flames", visual="jal utha")
# 3 eighteen days it did not break: wide, the whole chariot ablaze
shot(1, 0, "wide", "crane", [KR(-1.9, facing=1, expr="serene"), AR(-1.25, facing=1, expr="scared")], grade=FIRE, rath=dict(x=380, han=0, burn=1),
     path=cam((60, -1100, 0.5), (120, -880, 0.6, 0.2, g(1, 0, 1, 7))), action="18 days of war and it never broke", visual="atharah din")
# 4 'raakh': it falls into ash
shot(1, 8, "low", "drift", [AR(-0.95, facing=1, expr="scared")], grade=FIRE, rath=dict(x=380, han=0, burn=1, ash=T(0, 1, 0.05, 1.5)),
     path=cam((220, -560, 0.82), (300, -460, 0.98, 0.1, g(1, 8, 2, 0) + 0.3)), action="in a moment, ash", visual="raakh kaise")
# 5 that evening (flashback): from Hanuman ji on the flag down to the two in the chariot
d5 = g(2, 0, 3, 0)
shot(2, 0, "wide", "crane", [AR(-0.3, facing=1, expr="neutral", **ON), KR(0.36, facing=-1, expr="serene", **ON)], grade=PAST, calm=0.35,
     rath=dict(x=0, han=1, hanGlow=0.3, glow=0.25), path=cam((-330, -2000, 1.05), (-40, -1100, 0.72, 0.4, d5 - 0.4)), action="that evening, in the chariot", visual="us shaam")
# 6 'Parth, ... utaro': Krishna turns to Arjun
shot(3, 0, "medium", "dolly-in", [AR(-0.3, facing=1, expr="thinking", **ON), KR(0.36, facing=-1, expr="serene", arm="give", **ON)], grade=PAST, calm=0.35,
     rath=dict(x=0, han=1, glow=0.25), path=cam((20, -1080, 1.2), (150, -1060, 1.5, 0.2, g(3, 0, 3, 1))), action="Arjun, you get down first", visual="parth")
# 7 'Gandiv aur tarkash': Arjun holds his bow, puzzled
shot(3, 1, "closeup", "drift", [AR(-0.3, facing=1, expr="thinking", **ON), KR(0.36, facing=-1, expr="serene", arm="give", **ON)], grade=PAST, calm=0.35, focus="c_arjun",
     rath=dict(x=0, han=1, glow=0.25), path=cam((-210, -1000, 1.65), (-170, -1030, 1.95, 0.1, g(3, 1, 4, 0))), action="Gandiva and the quivers", visual="gandiv aur tarkash")
# 8 Arjun is surprised: low angle from the ground
shot(4, 0, "low", "rise", [AR(-0.3, facing=1, expr="thinking", **ON), KR(0.36, facing=-1, expr="happy", **ON)], grade=PAST, calm=0.35,
     rath=dict(x=0, han=1, glow=0.25), path=cam((120, -760, 0.86), (40, -900, 0.98, 0.1, g(4, 0, 4, 3))), action="Arjun wonders why", visual="chakit hue")
# 9 he obeys and gets down: walks off the chariot
shot(4, 3, "medium", "follow", [AR(0.55, facing=1, expr="neutral", enterFrom=-0.75)], grade=PAST, calm=0.35,
     rath=dict(x=-420, han=1, glow=0.25), path=cam((-60, -720, 1.0), (240, -740, 1.12, 0.1, g(4, 3, 5, 0))), action="he gets down", visual="utar gaye")
# 10 then Krishna gets down
shot(5, 0, "medium", "drift", [KR(-0.05, facing=1, expr="serene", enterFrom=-0.7), AR(0.8, facing=-1, expr="neutral")], grade=PAST, calm=0.35,
     rath=dict(x=-560, han=1, glow=0.25), path=cam((80, -800, 0.92), (220, -760, 1.0, 0.1, g(5, 0, 5, 3))), action="Krishna gets down", visual="shri krishna utare")
# 11 up the flag: Hanuman ji goes into light
d11 = g(5, 3, 6, 0); ta = r(5, 7, 5, 3)
shot(5, 3, "low", "rise", [], grade=PAST, calm=0.35, rath=dict(x=0, han=T(1, 0, ta - 0.1, 1.0), hanGlow=T(0.3, 1, ta - 0.6, 0.6), glow=0.25),
     path=cam((-330, -1450, 0.95), (-330, -2080, 1.55, 0.1, ta - 0.1)), action="Hanuman ji vanishes from the flag", visual="dhwaj se hanuman ji")
# 12 'dhu-dhu kar jal utha': the chariot bursts into flames; both step back
tb = r(6, 2, 6, 0)
shot(6, 0, "wide", "pull-out", [KR(-1.3, facing=1, expr="serene"), AR(-0.7, facing=1, expr="scared", noBlink=True)], grade=FIRE, wipe="whip", fx=dict(shake=tb, punch=tb),
     rath=dict(x=380, han=0, burn=T(0, 1, tb - 0.1, 0.5)), path=cam((-40, -980, 0.72), (20, -950, 0.62, tb, g(6, 0, 7, 0) - tb)), action="the chariot burns", visual="dhoo-dhoo kar")
# 13 Krishna smiles: 'it burned long ago'
shot(7, 0, "closeup", "dolly-in", [KR(-0.4, facing=1, expr="happy", arm="abhay")], grade=FIRE, rath=dict(x=500, han=0, burn=1),
     path=cam((-200, -730, 1.75), (-215, -735, 2.1, 0.1, g(7, 0, 8, 0))), action="Krishna smiles: it was burnt long ago", visual="bahut pehle jal chuka")
# 14 flashback: the astras of Drona and Karna break on the golden shield
shot(8, 0, "wide", "drift", [KR(0.36, facing=1, expr="serene", arm="give", **ON), AR(-0.3, facing=-1, expr="neutral", arm="aim", held="none", **ON)], grade=PAST, wipe="whip", calm=0.2,
     rath=dict(x=0, horses=1, han=1, hanGlow=0.7, shield=1, astras=1, glow=0.4), path=cam((240, -1050, 0.5), (140, -980, 0.58, 0.1, g(8, 0, 9, 0))), action="weapons of Drona and Karna hit the chariot", visual="drona aur karna")
# 15 'I sat on it': Krishna glowing in the chariot; pull out at 'tika raha'
tc = r(9, 7, 9, 0)
shot(9, 0, "medium", "pull-out", [AR(-0.3, facing=-1, expr="neutral", arm="aim", held="none", **ON), KR(0.36, facing=1, expr="serene", arm="abhay", **ON)], grade=PAST, calm=0.3, focus="c_krishna",
     rath=dict(x=0, horses=1, han=1, hanGlow=0.7, shield=1, astras=T(0.4, 1, tc, 0.5), glow=T(0.4, 1, 0.2, 1.2)), path=cam((180, -1060, 1.5), (100, -1000, 0.62, tc - 0.4, g(9, 0, 10, 0) - tc + 0.3)), action="because I sat on it, it held", visual="main baitha tha")
# 16 belief: Hanuman ji on the flag, also its guardian
shot(10, 0, "low", "drift", [], grade=PAST, calm=0.3, rath=dict(x=0, horses=1, han=1, hanGlow=1, shield=1, astras=0.8, glow=0.6),
     path=cam((-330, -2060, 1.45), (-300, -1960, 1.2, 0.2, g(10, 0, 11, 0))), action="Hanuman ji on the flag, its guardian", visual="hanuman ji rakshak")
# 17 back to the present: the ash; we think we saved ourselves
shot(11, 0, "wide", "orbit", [KR(-1.3, facing=1, expr="serene"), AR(-0.6, facing=1, expr="sad")], grade=DUSK, calm=0.15, wipe="dust",
     rath=dict(x=250, han=0, burn=0.6, ash=1), path=cam((-160, -800, 0.82), (-40, -760, 0.92, 0.1, g(11, 0, 12, 0))), action="all that is left is ash", visual="apne dam par")
# 18 the unseen grace: Arjun turns to Krishna; the golden light comes round him
shot(12, 0, "closeup", "dolly-in", [AR(-0.25, facing=-1, expr="neutral"), KR(-1.0, facing=1, expr="serene")], grade=GOLD, focus="c_arjun", calmAnim={"from": 0.1, "dur": 1.6, "to": 0.5, "base": 0.15},
     rath=dict(x=600, han=0, burn=0.45, ash=1, halo=dict(x=-130, y=-700, r=560, a=T(0, 1, 0.3, 1.4))), path=cam((-140, -720, 1.7), (-130, -720, 2.05, 0.1, g(12, 0, 13, 0))), action="God's unseen grace is with us", visual="andekhi kripa")
# 19 thank him once today: Arjun bows with joined palms
shot(13, 0, "medium", "orbit", [AR(-0.25, facing=-1, expr="serene", arm="pranam", held="none"), KR(-1.0, facing=1, expr="happy", arm="abhay")], grade=GOLD, calm=0.75, petals=0.4,
     rath=dict(x=600, han=0, burn=0.45, ash=1, halo=dict(x=-130, y=-700, r=560, a=1)), path=cam((-330, -760, 1.12), (-300, -740, 1.3, 0.1, g(13, 0, 14, 0))), action="say thank you, from the heart", visual="dhanyavaad kaho")
# 20-21 follow; Jai Shri Krishna
shot(14, 0, "wide", "crane", [KR(-1.0, facing=1, expr="happy", arm="abhay"), AR(-0.25, facing=-1, expr="serene", arm="pranam", held="none")], grade=GOLD, calm=1, petals=0.8,
     rath=dict(x=650, han=0, burn=0.5, ash=1, halo=dict(x=-300, y=-700, r=800, a=0.8)), path=cam((-300, -900, 0.85), (-260, -800, 0.95, 0.1, g(14, 0, 14, 5))), action="follow karo", visual="follow")
shot(14, 5, "closeup", "dolly-in", [KR(-0.4, facing=1, expr="happy", arm="abhay")], grade=GOLD, calm=1, petals=1.0,
     rath=dict(x=650, han=0, burn=0.3, ash=1, halo=dict(x=-210, y=-720, r=520, a=0.9)), path=cam((-210, -730, 1.6), (-210, -740, 1.95, 0.1, 2.4)), action="jai shri krishna", visual="jai shri krishna")
last = len(words[14]) - 1
card_off = round(end_t - at(14, last) + 0.45, 2)
shot(14, last, "medium", "drift", [], place="verse", offset=card_off, action="source card", visual="")
card_t = at(14, last) + card_off; total = round(card_t + 4.6, 2)

P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #6 · श्रीकृष्ण के उतरते ही अर्जुन का रथ राख क्यों हो गया?"
P["series"] = dict(CAST["series"], grade=DUSK); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=56, wps=2.5, frame0="Arjun with his bow, staring at his chariot as smoke rises from it at sunset; Krishna calm behind him. Problem: the chariot is about to burn by itself.",
    feeling="suspense, goosebumps, gratitude", hookText="", ending="Arjun bows to Krishna in golden light beside the ash; source card.", drift="See script.md.")
P["ideas"] = [dict(title="अर्जुन का रथ राख", feeling="suspense → gratitude", structure="shock → flashback → reveal → lesson", pain="we think we made it on our own", sendTo="parents, a friend who just came through a hard time", hero="Arjun", twist="the chariot had burnt long ago", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "twist", "specific") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=84, y=300, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(at(14, 3) - 0.1, 2)}, to=round(total, 2), tapAt=round(at(14, 4), 2), y=1480), loopAt=total + 5,
    verse=dict(title="महाभारत · शल्य पर्व", lines=["जो दिखता नहीं,", "वही बचाता है।"], meaning="कथा के अनुसार, युद्ध के बाद श्रीकृष्ण के उतरते ही अर्जुन का रथ भस्म हो\u00a0गया।", handle="@dharam.gita.gyan"),
    cards=[card(["युद्ध खत्म होते ही", "रथ राख क्यों हुआ?"], -0.5, at(1, 8) - 0.1, size=82),
           card(["श्रीकृष्ण की अजीब ज़िद"], at(3, 0), at(4, 3) - 0.1, size=76),
           dict(card(["रथ पहले ही", "जल चुका था!"], at(7, 5), at(8, 0) - 0.1, size=90), glow=False),
           card(["द्रोण · कर्ण के", "दिव्य अस्त्र"], at(8, 0) + 0.1, at(9, 0) - 0.1, size=76),
           card(["जो दिखता नहीं,", "वही बचाता है"], at(12, 3), at(13, 0) - 0.1, size=84),
           card(["कमेंट करें:", "जय श्री कृष्ण"], at(14, 5) + 0.05, card_t - 0.1, size=78, y=250)])
TAGS = "#Mahabharat #ShriKrishna #Arjun #HanumanJi #SanatanDharma #DharamGitaGyan"
P["post"] = dict(title="श्रीकृष्ण के उतरते ही अर्जुन का रथ राख क्यों हो गया? 🔥",
    caption=("श्रीकृष्ण के उतरते ही अर्जुन का रथ राख क्यों हो गया? 🔥 महाभारत की कथा\n\n👇 कमेंट में लिखें: जय श्री कृष्ण 🙏\n\n"
             "कथा के अनुसार, युद्ध के बाद श्रीकृष्ण ने अर्जुन को पहले उतरने को कहा। फिर वे उतरे, ध्वज से हनुमान जी अंतर्धान हुए और रथ जलकर भस्म हो गया। "
             "श्रीकृष्ण ने बताया कि द्रोण और कर्ण के दिव्य अस्त्रों से रथ बहुत पहले ही जल चुका था; वह केवल इसलिए टिका था क्योंकि वे उस पर बैठे थे। "
             "मान्यता है कि ध्वज पर विराजे हनुमान जी भी उसकी रक्षा करते थे।\n"
             "सीख: जो दिखता नहीं, वही बचाता है। आज एक बार भगवान को दिल से धन्यवाद कहें। ✨\n\n"
             "📖 स्रोत: महाभारत, शल्य पर्व\n\n"
             "🔔 ऐसी कथाएँ रोज़ पाने के लिए @dharam.gita.gyan को Follow करें, और भेजें उसे जो अभी किसी मुश्किल से निकला है।\n\n" + TAGS),
    description="अर्जुन का रथ राख क्यों हुआ | महाभारत, शल्य पर्व", hashtags=TAGS, ask="कमेंट में लिखें: जय श्री कृष्ण",
    pinned="आपको किस मुश्किल से भगवान ने बचाया, जो तब दिखा नहीं? एक शब्द में लिखो 🙏", coverTime=round(at(0, 10), 2))
P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
P["sounds"] = []
if SFX:
    vl = lufs(os.path.join(HERE, NAME + ".wav"))
    def snd(sid, name, kind, t0, key, until="", under=10, **kw):
        m = SFX[key]; kw.setdefault("gain", max(-24, min(6, round(vl - under - max(-60, lufs(os.path.join(HERE, "sfx", key + ".mp3"))), 1))))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, t0), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
             "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}; d.update(kw); return d
    burst2 = at(6, 0) + tb
    P["sounds"] = [
        snd("a_wind", "Wind over the field", "ambience", 0.0, "wind", until=at(2, 0), under=24),
        snd("a_fire1", "Fire crackling", "ambience", 0.0, "fire", until=at(2, 0) - 0.2, under=17),
        snd("a_burst1", "Fire bursts up", "cue", at(0, 9) - 0.08, "fireburst", until=at(0, 9) + 2.2, under=9),
        snd("a_flute", "Bansuri", "music", at(2, 0) - 0.3, "flute", until=at(6, 0), under=21),
        snd("a_wind2", "Evening wind", "ambience", at(2, 0), "wind", until=at(6, 0), under=26),
        snd("a_steps1", "Arjun steps down", "cue", at(4, 3) + 0.05, "steps", until=at(4, 3) + 1.3, under=20),
        snd("a_steps2", "Krishna steps down", "cue", at(5, 0) + 0.05, "steps", until=at(5, 0) + 1.2, under=20),
        snd("a_chime", "Chime: Hanuman ji goes into light", "cue", at(5, 7) - 0.1, "chime", under=15),
        snd("a_burst2", "Fire bursts up", "cue", burst2 - 0.08, "fireburst", until=burst2 + 2.5, under=8),
        snd("a_fire2", "Fire roaring", "ambience", at(6, 0), "fire", until=at(8, 0), under=15),
        snd("w1", "Whip: into the battle", "cue", at(8, 0) - 0.3, "whoosh", under=13),
        snd("a_arrows", "Arrows flying", "cue", at(8, 0), "arrows", until=at(11, 0) - 0.2, under=17),
        snd("a_conch", "Conch", "cue", at(8, 0) + 0.1, "conch", until=at(9, 0), under=16),
        snd("a_tabla", "Tabla under the battle", "music", at(8, 0), "tabla", until=at(11, 0) - 0.3, under=19),
        snd("a_chime2", "Chime: Hanuman ji, the guardian", "cue", at(10, 0) + 0.1, "chime", under=16),
        snd("a_embers", "Embers", "ambience", at(11, 0), "fire", until=at(13, 0), under=24),
        snd("a_flute2", "Bansuri: the lesson", "music", at(11, 0), "flute", until=total, under=19),
        snd("a_birds", "Evening birds", "ambience", at(12, 0), "birds", until=total, under=27),
        snd("a_bell", "Temple bell, source card", "cue", card_t + 0.05, "bell", until=total, under=16)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py); line 11 made again on its own (fix_line11.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: Mahabharata, Shalya Parva (ch. 62 in the Ganguli translation)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
