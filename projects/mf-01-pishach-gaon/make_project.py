#!/usr/bin/env python3
"""mohframe #1 · पिशाच गाँव (Part 1). The creator's own voice + audio (mf-01-pishach-gaon.mp3, from their reel), new pictures
in the "folk" night look (js/draw/folk.js, js/draw/pishach.js). Builds mf-01-pishach-gaon.json.

Run: python3 projects/mf-01-pishach-gaon/make_project.py   (words.json = Whisper word clock from the Word clock workflow)
Local use only: not for posting (creator's note).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); NAME = "mf-01-pishach-gaon"
sys.path.insert(0, os.path.join(ROOT, "render")); import align_words  # noqa: E402
CAST = json.load(open(os.path.join(HERE, "cast.json")))

N, MU, AM, PU = "NARRATOR", "MUKHIYA", "AMMA", "PUJARI"
LINES = [
 (N, "पूरे गाँव की थाली में मांस था, सिर्फ मेरी थाली में रोटी।"),                       # 0
 (N, "अम्मा ने मेरे कान में कहा, पलक मत झपकाना,"),                                     # 1
 (N, "क्योंकि पिशाच पलक नहीं झपकाते, झपटते हैं।"),                                     # 2
 (N, "और उस पूरे गाँव में इंसान सिर्फ मैं था।"),                                         # 3
 (N, "दस साल से अम्मा मुझे छुपा रही थी, रोज़ मेरे शरीर पर राख मलती, ताकि किसी को मेरी गंध न आए।"),  # 4
 (N, "पर उस रात मुखिया मेरे सामने रुक गया।"),                                           # 5
 (MU, "यहाँ इंसान की गंध है।"),                                                         # 6
 (N, "उसने जलता दिया मेरी आँखों के पास किया।"),                                         # 7
 (N, "एक, दो, तीन, मेरी आँख से एक आँसू गिर गया।"),                                      # 8
 (N, "मुखिया मुस्कुराया।"),                                                             # 9
 (MU, "पिशाच रोते नहीं।"),                                                              # 10
 (N, "अम्मा ने दिया बुझा दिया।"),                                                       # 11
 (N, "उसने मेरे हाथ में एक चाँदी का कंगन रखा।"),                                         # 12
 (AM, "मंदिर तक मत रुकना!"),                                                            # 13
 (N, "मैं भागा, और पीछे पूरा गाँव चारों हाथ-पैरों पर दौड़ रहा था।"),                    # 14
 (N, "मैंने मंदिर की घंटी बजाई। सब वहीं रुक गए।"),                                      # 15
 (N, "पुजारी ने कंगन देखा और उसके हाथ काँपने लगे।"),                                     # 16
 (PU, "ये तो मेरी बेटी का है! दस साल पहले उसे एक पिशाचनी खा गई थी।"),                  # 17
 (N, "अम्मा?"),                                                                        # 18
 (N, "पुजारी दिया मेरे चेहरे के पास लाया और पीछे हट गया।"),                              # 19
 (PU, "बेटा, तू पलक क्यों नहीं झपका रहा?"),                                             # 20
 (N, "तब मुझे याद आई वो रोटी। दस साल से अम्मा उसमें क्या मिला रही थी?"),               # 21
 (N, "तभी मंदिर के बाहर आवाज़ आई।"),                                                    # 22
 (AM, "बेटा, भूख लगी है ना?"),                                                          # 23
 (N, "अम्मा ने मुझे खाया क्यों नहीं? ये राज़ खुलेगा भाग दो में। फॉलो कर लो, और तब तक पलक मत झपकाना।"),  # 24
]
P = dict(id=NAME, name="mohframe #1 · पिशाच गाँव (भाग 1)",
         script=dict(title="पिशाच गाँव · भाग 1", limit=130, wps=2.6, lines=[dict(speaker=s, text=t, voiceText=t, punch=False, beatAfter=0, gap="") for s, t in LINES],
                     frame0="Raghu sits among grey villagers at the night feast, staring at his plate: they eat meat, he has one roti.", feeling="dread", hookText="", ending="Amma in the temple door: 'बेटा, भूख लगी है ना?' — Part 2 hook.", drift="none: creator's own audio, unchanged"),
         voice=dict(source="whisper", clock=[], heard=[], audioName=NAME + ".mp3", offset=0, engine="creator's own track"))
P["voice"]["clock"], P["voice"]["heard"] = align_words.align(P, json.load(open(os.path.join(HERE, "words.json"))))
clock = P["voice"]["clock"]
words = [t.split() for _, t in LINES]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
def spread(line, t0, t1, first=0, n=None):  # Whisper lost 7-19 s under the music: words by length inside the stretch Gemini heard
    ws = words[line][first:first + n if n else None]; i0 = tokens.index((line, first)); tot = sum(len(w) + 1 for w in ws); t = t0
    for k, w in enumerate(ws):
        d = (t1 - t0) * (len(w) + 1) / tot; clock[i0 + k]["t"] = round(t, 3); clock[i0 + k]["end"] = round(t + d * 0.9, 3); t += d
spread(1, 6.9, 10.3); spread(2, 10.9, 14.4); spread(3, 14.9, 18.9)
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; AUDIO = 126.9

# ---------- shots ----------
shots = []
def sc(cid, **kw): d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0, fx={}); d.update(kw); return d
def shot(line, word, place, angle, move, chars=(), offset=0, **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=0, action="", visual="", fg="", bg="", light="night"); s.update(kw); shots.append(s)
def cam(a, b, dur, at_=0.05): return [dict(x=a[0], y=a[1], z=a[2]), dict(at=at_, x=b[0], y=b[1], z=b[2], dur=round(dur, 2))]
g = lambda l, w, l2, w2: round(at(l2, w2) - at(l, w), 2)  # noqa: E731
NIGHT = dict(warm="#ffb070", cool="#101a40", coolAmt=0.42, warmAmt=0.2, bloom=0.2, shafts=0, dust=8, vignette=0.6)
HUT = dict(warm="#ffb060", cool="#2a1408", coolAmt=0.18, warmAmt=0.34, bloom=0.22, shafts=0.05, dust=26, vignette=0.5)
TEMPLE = dict(warm="#ffb060", cool="#1a1428", coolAmt=0.3, warmAmt=0.3, bloom=0.24, shafts=0, dust=18, vignette=0.55)
FIRE = dict(x=-700, col="255,140,60", amt=0.8, night=0.5)
PL = [[-760, 150, "meat", 1], [-420, 230, "meat", 1.05], [0, 250, "roti", 1.1], [420, 230, "meat", 1.05], [760, 150, "meat", 1]]
BOY, AMMA, MUKH, PUJ, PIS = "c_boy", "c_amma", "c_mukhiya", "c_pujari", "c_pis"
SIT = dict(pose="sit")

# 1 frame 0: Raghu sits at the feast between grey villagers, staring at his roti; push in
shot(0, 0, "feast", "medium", "push-in", [sc(PIS, x=-0.4, dy=-50, scale=0.95, view="three", facing=1, expr="creepy", arm="eat", fx=dict(SIT, smile=0.7)), sc(BOY, x=0, expr="scared", fx=SIT, lit=0.2),
     sc(PIS, x=0.4, dy=-50, scale=0.95, view="three", facing=-1, expr="neutral", arm="eat", fx=SIT, phase=1.3)], key=FIRE, grade=NIGHT,
     set=dict(fireX=-900, plates=[[-310, 90, "meat", 0.8], [0, 110, "roti", 0.9], [310, 90, "meat", 0.8]], fgPlates=False), path=cam((0, -330, 1.2), (0, -420, 2.1), g(0, 0, 0, 7) * 0.8), action="frame 0: meat on every plate, roti on his", visual="sirf meri thali mein roti")
# 2 the row of plates: grey hands in the meat ... his roti
shot(0, 7, "feast", "macro", "push-in", [sc(BOY)], prop=dict(kind="platerow", text="", dur=g(0, 7, 0, 11) + 0.4), action="plates: meat, meat, meat, roti", visual="roti")
# 3 Amma leans to his ear
shot(1, 0, "feast", "closeup", "dolly-in", [sc(AMMA, x=-0.42, view="three", facing=1, arm="whisper", expr="neutral", fx=SIT), sc(BOY, x=0.38, view="three", facing=-1, expr="scared", fx=SIT)], key=FIRE, grade=NIGHT,
     set=dict(fireX=-1500, fgPlates=False), action="Amma whispers: don't blink", visual="palak mat jhapkana")
# 4 a pishach chewing, staring, never blinking
shot(2, 1, "feast", "closeup", "push-in", [sc(PIS, x=0, expr="creepy", arm="eat", fx=dict(SIT, smile=0.9, glow=1))], key=dict(FIRE, x=900), grade=NIGHT, set=dict(fireX=1400, fgPlates=False),
     action="pishach don't blink", visual="pishach")
# 5 ... they pounce: one lunges at the camera
shot(2, 5, "feast", "medium", "push-in", [sc(PIS, x=0.1, expr="angry", arm="claw", fx=dict(pose="hunch", glow=1))], key=dict(FIRE, x=900), grade=NIGHT, set=dict(fireX=1300, fgPlates=False), fx=dict(shake=0.05, punch=0.05),
     zoom=1.15, action="they pounce", visual="jhapatte hain")
# 6 from above: the circle round the fire, one human among them
shot(3, 0, "feast", "top", "crane", [sc(PIS, x=-1.35, dy=-160, scale=0.8, view="three", facing=1, arm="eat", expr="creepy", fx=SIT), sc(PIS, x=-0.75, dy=-260, scale=0.72, arm="eat", fx=SIT, phase=2), sc(BOY, x=0.05, dy=40, expr="scared", fx=SIT, lit=0.3),
     sc(AMMA, x=0.55, dy=40, view="three", facing=-1, fx=SIT), sc(PIS, x=1.0, dy=-240, scale=0.74, arm="eat", fx=SIT, phase=4), sc(PIS, x=1.45, dy=-140, scale=0.82, view="three", facing=-1, arm="eat", fx=SIT, phase=5)],
     key=dict(FIRE, x=-200), grade=NIGHT, set=dict(fireX=-200, plates=PL, fgPlates=False), path=cam((0, -420, 0.7), (0, -560, 0.55), g(3, 0, 4, 0)), action="the only human in the village", visual="insaan sirf main")
# 7 flashback: the hut, ten years of hiding
shot(4, 0, "hut", "medium", "drift", [sc(AMMA, x=-0.4, view="three", facing=1, arm="rub", expr="sad"), sc(BOY, x=0.35, view="three", facing=-1, expr="sad", scale=0.9)], key=dict(x=-1300, col="255,150,60", amt=0.9, night=0.15), grade=HUT,
     action="ten years Amma hid him", visual="das saal se chhupa rahi thi")
# 8 ash rubbed on his arm, every day
shot(4, 8, "hut", "closeup", "dolly-in", [sc(AMMA, x=-0.3, view="three", facing=1, arm="rub", expr="neutral"), sc(BOY, x=0.3, view="three", facing=-1, expr="sad", scale=0.9)], key=dict(x=-1300, col="255,150,60", amt=0.9, night=0.15), grade=HUT,
     camX=0, action="ash on his skin", visual="raakh malti")
# 9 back at the feast: a pishach sniffs the air near him
shot(4, 14, "feast", "medium", "orbit", [sc(PIS, x=-0.4, view="three", facing=1, expr="sniff", fx=dict(pose="hunch", sniff=1)), sc(BOY, x=0.45, view="three", facing=-1, expr="scared", fx=SIT)], key=FIRE, grade=NIGHT, set=dict(fireX=-1200, fgPlates=False),
     action="so no one smells him", visual="gandh na aaye")
# 10 low angle: the Mukhiya walks up and stops in front of him
shot(5, 0, "feast", "low", "rise", [sc(MUKH, x=0.1, enterFrom=0.9, view="three", facing=-1, expr="neutral"), sc(BOY, x=-0.55, view="three", facing=1, expr="scared", fx=SIT)], key=dict(FIRE, x=-300), grade=NIGHT,
     set=dict(fireX=-300, fgPlates=False), focus=MUKH, action="the Mukhiya stops in front of him", visual="mukhiya ruk gaya")
# 11 he sniffs
shot(6, 0, "feast", "closeup", "push-in", [sc(MUKH, x=0, view="three", facing=-1, expr="sniff", fx=dict(sniff=1))], key=dict(FIRE, x=-900), grade=NIGHT, set=dict(fireX=-900, fgPlates=False),
     action="'here is the smell of a human'", visual="insaan ki gandh")
# 12 the burning diya at his eyes
shot(7, 0, "feast", "medium", "dolly-in", [sc(MUKH, x=-0.35, view="three", facing=1, arm="diyaFace", expr="neutral"), sc(BOY, x=0.5, view="three", facing=-1, expr="scared", lit=0.8, fx=SIT)], key=dict(x=0, col="255,170,80", amt=1, night=0.6), grade=NIGHT,
     set=dict(fireX=-1500, fgPlates=False), camX=60, camY=-560, action="he holds the diya to his eyes", visual="jalta diya")
# 13 the eye: one, two, three ... a tear
t13 = at(8, 2) - at(8, 0)
shot(8, 0, "feast", "macro", "push-in", [sc(BOY)], prop=dict(kind="eyeclose", text="", tearAt=round(t13 - 0.2, 2)), fx=dict(punch=[0, round(at(8, 1) - at(8, 0), 2), round(t13, 2)]), action="1, 2, 3 — a tear", visual="aansoo")
# 14 the Mukhiya smiles: pishach don't cry
shot(9, 0, "feast", "closeup", "push-in", [sc(MUKH, x=0, view="three", facing=-1, expr="creepy", fx=dict(smile=1, glow=1))], key=dict(x=200, col="255,170,80", amt=0.9, night=0.6), grade=NIGHT, set=dict(fireX=-900, fgPlates=False),
     action="the Mukhiya smiles", visual="pishach rote nahin")
# 15 Amma blows the diya out: dark
shot(11, 0, "feast", "medium", "push-in", [sc(AMMA, x=-0.1, view="three", facing=1, arm="diya", expr="neutral", lit=0.6, fx=dict(diyaLit=1))], key=dict(x=150, col="255,170,80", amt=1, night=0.6), grade=NIGHT,
     set=dict(fireX=-1500, fgPlates=False), setAnim=dict(dark=dict(**{"from": 0}, to=1, at=round(at(11, 3) - at(11, 0), 2), dur=0.35)), action="Amma blows out the diya", visual="diya bujha diya")
# 16 in the dark: the silver kangan into his palm
shot(12, 0, "feast", "macro", "push-in", [sc(BOY)], prop=dict(kind="kanganpalm", text="", drop=True, giver=True, ash=True), action="a silver kangan in his hand", visual="chandi ka kangan")
# 17 'don't stop till the temple'
shot(13, 0, "feast", "closeup", "dolly-in", [sc(AMMA, x=0, view="three", facing=1, arm="whisper", expr="scared")], key=dict(x=-600, col="150,170,220", amt=0.6, night=0.7), grade=NIGHT, set=dict(fireX=-1500, fgPlates=False, dark=0.55),
     action="'run, don't stop till the temple'", visual="mandir tak mat rukna")
# 18 he runs
shot(14, 0, "gali", "medium", "follow", [sc(BOY, x=0, view="side", facing=1, expr="scared", arm="run", running=True, fx=dict(run=1, pant=1))], key=dict(x=0, col="150,170,220", amt=0.4, night=0.55), grade=NIGHT, set=dict(rush=2.2), zoom=1.35, tilt=-5, action="he runs", visual="main bhaaga")
# 19 behind him the whole village on all fours
shot(14, 3, "gali", "low", "push-in", [sc(PIS, x=-0.55, dy=-60, scale=1.2, view="side", facing=1, expr="angry", running=True, fx=dict(pose="crawl", glow=1)), sc(PIS, x=0.4, scale=1.35, view="side", facing=1, expr="angry", running=True, phase=1.6, fx=dict(pose="crawl", glow=1)),
     sc(PIS, x=-0.05, dy=-150, scale=1.0, view="side", facing=1, expr="angry", running=True, phase=0.7, fx=dict(pose="crawl", glow=1))], key=dict(x=0, col="150,170,220", amt=0.4, night=0.55), grade=NIGHT, set=dict(rush=2.6), camY=-300, zoom=1.1, tilt=6,
     action="the village runs on all fours", visual="chaaron haath-pairon par")
# 20 both in one frame: the chase
shot(14, 6, "gali", "wide", "follow", [sc(PIS, x=-0.4, enterFrom=-1.2, scale=1.25, view="side", facing=1, expr="angry", running=True, fx=dict(pose="crawl", glow=1)), sc(PIS, x=-1.0, dy=-90, scale=1.05, view="side", facing=1, running=True, phase=2.1, fx=dict(pose="crawl", glow=1)),
     sc(BOY, x=0.45, view="side", facing=1, expr="scared", arm="run", running=True, fx=dict(run=1, pant=1))], key=dict(x=0, col="150,170,220", amt=0.4, night=0.55), grade=NIGHT, set=dict(rush=2.4), tilt=-4, zoom=1.3, camY=-420, camX=0, action="the chase", visual="daud raha tha")
# 21 he rings the temple bell
shot(15, 0, "mandir", "medium", "dolly-in", [sc(BOY, x=0.05, view="three", facing=1, arm="bell", expr="scared", fx=dict(pant=1))], key=dict(x=0, col="255,160,70", amt=0.8, night=0.3), grade=TEMPLE, set=dict(bellX=300),
     fx=dict(bell=round(at(15, 3) - at(15, 0), 2), shake=round(at(15, 3) - at(15, 0), 2)), camX=150, action="he rings the bell", visual="ghanti bajai")
# 22 outside the door, they all stop
shot(15, 5, "mandir", "wide", "push-in", [], set=dict(door=True, crowd=1), grade=NIGHT, camY=-420, zoom=1.7, action="they all stop", visual="sab ruk gaye")
# 23 the pujari sees the kangan
shot(16, 0, "mandir", "medium", "drift", [sc(PUJ, x=-0.4, view="three", facing=1, arm="tremble", held="kangan", expr="scared"), sc(BOY, x=0.42, view="three", facing=-1, expr="scared")], key=dict(x=0, col="255,160,70", amt=0.8, night=0.3), grade=TEMPLE,
     action="the pujari sees the kangan", visual="kangan dekha")
# 24 his hands shake
shot(16, 6, "mandir", "macro", "push-in", [sc(PUJ)], prop=dict(kind="kanganpalm", text="", holder=PUJ, tremble=True, warm=True), action="his hands shake", visual="haath kaanpne lage")
# 25 'this is my daughter's!'
shot(17, 0, "mandir", "closeup", "push-in", [sc(PUJ, x=0, view="three", facing=1, expr="shocked")], key=dict(x=0, col="255,160,70", amt=0.8, night=0.3), grade=TEMPLE, action="'it is my daughter's'", visual="meri beti ka")
# 26 ten years ago a pishachni ate her
shot(17, 6, "mandir", "reaction", "dolly-in", [sc(PUJ, x=0, view="three", facing=1, expr="sad")], key=dict(x=0, col="255,160,70", amt=0.8, night=0.3), grade=dict(TEMPLE, coolAmt=0.4), camY=-620,
     action="a pishachni ate her ten years ago", visual="pishachni kha gayi")
# 27 Amma?
shot(18, 0, "mandir", "closeup", "push-in", [sc(BOY, x=0, view="three", facing=-1, expr="shocked")], key=dict(x=-400, col="255,160,70", amt=0.8, night=0.35), grade=TEMPLE, fx=dict(punch=0.1), action="'Amma?'", visual="amma?")
# 28 the pujari brings the diya to his face ... and steps back
shot(19, 0, "mandir", "medium", "dolly-in", [sc(PUJ, x=-0.35, view="three", facing=1, arm="diyaFace", expr="neutral"), sc(BOY, x=0.45, view="three", facing=-1, expr="scared", lit=0.8)], key=dict(x=0, col="255,170,80", amt=1, night=0.4), grade=TEMPLE,
     camX=40, action="the diya near his face", visual="diya chehre ke paas")
shot(19, 8, "mandir", "low", "pull-out", [sc(PUJ, x=-0.6, view="three", facing=1, arm="diyaFace", expr="shocked"), sc(BOY, x=0.55, view="three", facing=-1, expr="neutral", lit=0.8)], key=dict(x=0, col="255,170,80", amt=1, night=0.4), grade=TEMPLE,
     action="the pujari steps back", visual="peechhe hat gaya")
# 30 his eye does not blink
shot(20, 0, "mandir", "macro", "push-in", [sc(BOY)], prop=dict(kind="eyeclose", text=""), action="'why don't you blink?'", visual="palak kyon nahin")
# 31 he remembers the roti
shot(21, 0, "mandir", "closeup", "dolly-in", [sc(BOY, x=0, view="front", expr="neutral", lit=0.5)], key=dict(x=0, col="255,160,70", amt=0.8, night=0.4), grade=TEMPLE, action="he remembers the roti", visual="wo roti")
# 32 what was Amma mixing into it for ten years?
shot(21, 4, "hut", "macro", "push-in", [sc(AMMA)], prop=dict(kind="rotimemory", text=""), action="what did Amma mix in it?", visual="kya mila rahi thi")
# 33 a voice outside
shot(22, 0, "mandir", "wide", "push-in", [], set=dict(door=True, crowd=0.9), grade=NIGHT, camY=-420, zoom=1.7, action="a voice outside", visual="aawaaz aayi")
# 34 Amma in the door with a thali
shot(23, 0, "mandir", "medium", "dolly-in", [sc(AMMA, x=0, expr="smile", arm="thali", held="thali", fx=dict(smile=0.5))], key=dict(x=300, col="255,170,80", amt=0.7, night=0.6), grade=NIGHT, set=dict(door=True, crowd=0.9),
     path=cam((0, -520, 1.05), (0, -640, 2.3), g(23, 0, 24, 0) - 0.2), action="'beta, are you hungry?'", visual="bhookh lagi hai na")
# 35 why did Amma not eat me?
shot(24, 0, "mandir", "closeup", "push-in", [sc(BOY, x=0, view="three", facing=1, expr="scared")], key=dict(x=-400, col="255,160,70", amt=0.8, night=0.4), grade=TEMPLE, action="why did she not eat me?", visual="khaya kyon nahin")
# 36 Amma's smile
shot(24, 6, "mandir", "closeup", "push-in", [sc(AMMA, x=0, expr="creepy", arm="thali", held="thali", fx=dict(smile=1, yellow=True, glow=0.8))], key=dict(x=300, col="255,170,80", amt=0.7, night=0.6), grade=NIGHT, set=dict(door=True, crowd=0.9), camY=-660,
     action="the secret in part 2", visual="bhaag do")
# 37 follow: the yard full of eyes behind Amma
shot(24, 12, "mandir", "wide", "push-in", [sc(AMMA, x=0, dy=-60, scale=0.8, expr="creepy", arm="thali", held="thali", fx=dict(smile=1, yellow=True))], set=dict(door=True, crowd=1), grade=NIGHT, camY=-480, zoom=1.5,
     action="follow", visual="follow")
# 38 ... and don't blink till then: his own eye turns yellow, push in, cut to black
d38 = AUDIO - at(24, 18)
shot(24, 18, "mandir", "macro", "push-in", [sc(BOY)], prop=dict(kind="eyeclose", text="", diya=0, turnAt=round(at(24, 20) - at(24, 18) + 0.3, 2), darkAt=round(end_t - at(24, 18) + 3.2, 2)),
     path=cam((0, -500, 1.0), (0, -500, 1.9), d38 - 1, 0.2), fx=dict(punch=[round(at(24, 20) - at(24, 18) + 0.3, 2)]), action="his eye turns: the roti made him one of them", visual="palak mat jhapkana")

P["shots"] = shots; P["voice"]["audioDuration"] = AUDIO
P["series"] = dict(CAST["series"], grade=NIGHT); P["characters"] = CAST["characters"]
P["series"]["captionColors"] = {N: "#f3ead8", MU: "#ffd23f", AM: "#9fe3a8", PU: "#ffb36b"}
def card(lines, a, b, size=84, y=330, accent="#ffd23f"): return dict(lines=lines, accent=accent, stroke="#1a0606", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(follow=dict(handle="@mohframe", **{"from": round(at(24, 12) - 0.1, 2)}, to=round(end_t + 3, 2), tapAt=round(at(24, 13), 2), y=1480),
                cards=[card(["पिशाच गाँव"], 0.1, at(1, 0) - 0.1, size=96, y=300), card(["भाग 2 में..."], at(24, 9), end_t + 3, size=88, y=300)])
P["post"] = dict(title="पिशाच गाँव · भाग 1", caption="local use only", hashtags="", ask="", pinned="", coverTime=round(at(9, 0) + 0.5, 2))
P["ideas"] = []; P["chosenIdea"] = 0; P["score"] = {}; P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False); P["sounds"] = []
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice ends {end_t:.1f}s, audio {AUDIO}s")
for (l, w) in [(0, 0), (4, 0), (8, 0), (12, 0), (14, 0), (17, 0), (21, 0), (23, 0), (24, 12)]: print(l, w, words[l][w], at(l, w))
