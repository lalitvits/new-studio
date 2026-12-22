#!/usr/bin/env python3
"""dharam.gita.gyan #4 · गणेश जी ने अपना ही दाँत क्यों तोड़ा? Builds dk-04-ganesh-dant.json from the cached voice + word clock.

Run:  python3 projects/dk-04-ganesh-dant/fetch_sfx.py ; .../voice_stage.py ; .../make_project.py
Source: the scribe episode, Mahabharata, Adi Parva (popular editions; reported to be a late addition). The tusk used as the pen is popular tradition.
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-04-ganesh-dant"
P = json.load(open(os.path.join(HERE, NAME + ".json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))
SFX = json.load(open(os.path.join(HERE, "sfx", "sources.json")))
clock = P["voice"]["clock"]
words = [l["text"].split() for l in P["script"]["lines"]]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
if len(P["voice"].get("heard", [])) == len(clock):
    for c_, h_ in zip(clock, P["voice"]["heard"]): c_["t"] = round(h_["start"], 3); c_["end"] = round(h_["end"], 3)
def spread(line, first, n, t0, t1):  # words spread by length inside a stretch of speech found with silencedetect
    i0 = tokens.index((line, first)); ws = words[line][first:first + n]; tot = sum(len(w) + 1 for w in ws); t = t0
    for k, w in enumerate(ws):
        d = (t1 - t0) * (len(w) + 1) / tot; clock[i0 + k]["t"] = round(t, 3); clock[i0 + k]["end"] = round(t + d * 0.9, 3); t += d
# the aligner bunches the words of lines 5 and 6 after the pauses: pin the phrases to the real pauses
for a in ((4, 0, 4, 16.54, 17.81), (4, 4, 4, 18.03, 19.10), (4, 8, 2, 19.41, 19.87), (4, 10, 3, 20.14, 21.03),
          (5, 0, 2, 21.61, 22.23), (5, 2, 2, 22.49, 23.27), (5, 4, 4, 23.57, 24.79), (5, 8, 3, 25.08, 26.04), (5, 11, 3, 26.34, 27.27)): spread(*a)
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="ashram", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)
GX, VX = 0.46, -0.52  # Ganesha on the right, Vyasa on the left under the tree
gx, vx = round(GX * 520), round(VX * 520)
GA = lambda fx=None, **kw: sc("c_ganesh", **{**dict(x=GX, arm="write", held="kalam", fx=fx or {}), **kw})  # noqa: E731
VY = lambda fx=None, **kw: sc("c_vyas", **{**dict(x=VX, view="three", facing=1, arm="speak", fx=fx or {}), **kw})  # noqa: E731
def cam(*k, dur=2.0, at_=0.1): a, b = k; return [dict(x=a[0], y=a[1], z=a[2]), dict(at=at_, x=b[0], y=b[1], z=b[2], dur=round(dur, 2))]
DAY = dict(warm="#ffcf8f", cool="#24406b", coolAmt=0.1, warmAmt=0.26, bloom=0.14, shafts=0.1, dust=30, vignette=0.36)
NIGHT = dict(warm="#ffb060", cool="#101a48", coolAmt=0.26, warmAmt=0.34, bloom=0.22, shafts=0.0, dust=26, vignette=0.46)
g = lambda l, w, l2, w2: at(l2, w2) - at(l, w)  # noqa: E731

# 1 frame 0: he writes, the pen snaps in his hand
shot(0, 0, "closeup", "dolly-in", [GA(dict(fill=0.55, **{"break": 0.35}), expr="scared")], calm=0.9, grade=NIGHT, offset=0,
     path=cam((gx - 40, -225, 1.5), (gx - 40, -235, 1.8), dur=1.1), action="Ganesha writes, the pen snaps", visual="kalam tooti")
# 2 'टूटा क्यों है?': push to the broken tusk
shot(0, 4, "closeup", "dolly-in", [GA(dict(fill=0.6, broken=True, look=0.3), held="dant", expr="serene")], calm=0.9, grade=NIGHT, wipe="whip",
     path=cam((gx, -380, 1.5), (gx - 40, -430, 2.35), dur=g(0, 4, 0, 11)), action="one tusk is a stump", visual="ek daant toota")
# 3 'उन्होंने ख़ुद तोड़ा था!': the hand reaches for the tusk, cut before the snap
shot(0, 11, "closeup", "drift", [GA(dict(fill=0.6, reach=0.05, snap=9), expr="thinking")], calm=0.9, grade=NIGHT,
     path=cam((gx - 40, -390, 1.9), (gx - 60, -410, 2.2), dur=g(0, 11, 1, 0)), action="his own hand on the tusk", visual="khud toda tha")
# 4 the ashram, morning
shot(1, 0, "wide", "pull-out", [VY(expr="thinking", arm="down"), GA(dict(fill=0.0), x=GX, arm="down", held="none", expr="happy")], grade=DAY, wipe="whip",
     path=cam((-60, -560, 0.98), (0, -640, 0.76), dur=g(1, 0, 1, 3)), action="Vyasa's hermitage", visual="maharshi vyas")
shot(1, 3, "medium", "dolly-in", [VY(expr="happy"), GA(dict(fill=0.0, look=-0.7), arm="down", held="none", expr="happy")], grade=DAY,
     path=cam((vx + 50, -440, 1.25), (vx + 20, -460, 1.6), dur=g(1, 3, 2, 0)), action="he wants the Mahabharata written", visual="mahabharata likhwani")
# 6-7 Ganesha's condition
shot(2, 0, "closeup", "dolly-in", [VY(expr="neutral", arm="down"), GA(dict(fill=0.0, look=-0.6), arm="abhay", held="none", expr="happy")], grade=DAY,
     path=cam((gx - 30, -440, 1.4), (gx - 20, -460, 1.72), dur=g(2, 0, 2, 7)), action="I will write, but", visual="likhunga")
shot(2, 7, "medium", "drift", [VY(expr="thinking", arm="down"), GA(dict(fill=0.0, look=-0.8), expr="happy")], grade=DAY,
     path=cam((60, -470, 1.02), (gx - 120, -440, 1.28), dur=g(2, 7, 3, 0)), action="my pen will stop", visual="kalam ruk jayegi")
# 8 Vyasa agrees with his own condition
shot(3, 0, "closeup", "dolly-in", [VY(expr="happy"), GA(dict(fill=0.0, look=-0.8), expr="happy")], grade=DAY,
     path=cam((vx + 30, -450, 1.5), (vx + 24, -480, 1.9), dur=g(3, 0, 4, 0)), action="manzoor, samajhkar likhna", visual="manzoor")
# 9 dictation, the day runs into night
d9 = g(4, 0, 4, 4)
shot(4, 0, "medium", "drift", [VY(dict(talk=1), expr="happy"), GA(dict(fill=0.05, fillTo=0.45, fillDur=round(d9, 2), speed=2.2), expr="thinking")], wipe="whip", grade=DAY,
     calmAnim=dict(**{"from": 0.0}, dur=round(d9 + 0.1, 2), to=0.5), path=cam((-60, -470, 0.92), (20, -520, 0.86), dur=d9), action="Vyasa speaks and speaks", visual="bolte gaye")
# 10 the hand flies over the leaf
d10 = g(4, 4, 4, 8)
shot(4, 4, "closeup", "dolly-in", [GA(dict(fill=0.35, fillTo=0.95, fillDur=round(d10 + 0.3, 2), speed=3.2), expr="thinking")], grade=NIGHT,
     calmAnim=dict(**{"from": 0.0}, dur=0.9, to=0.45, base=0.5), path=cam((gx - 40, -250, 1.7), (gx - 40, -200, 2.3), dur=d10), action="Ganesha writes and writes", visual="likhte gaye")
# 11 'और तभी, कलम टूट गई!'
tb = g(4, 8, 4, 11)
shot(4, 8, "closeup", "drift", [GA({"fill": 0.9, "speed": 3.2, "break": round(tb, 2)}, expr="thinking")], calm=0.95, grade=NIGHT, fx=dict(shake=round(tb, 2)),
     path=cam((gx - 60, -215, 1.95), (gx - 70, -225, 2.15), dur=tb), action="the pen snaps", visual="kalam toot gayi")
# 12 'न रुके' Vyasa goes on, 13 'न घबराए' Ganesha calm
shot(5, 0, "medium", "drift", [VY(dict(talk=1), expr="happy"), GA({"fill": 0.9, "break": -2}, expr="neutral")], calm=0.95, grade=NIGHT,
     path=cam((vx + 90, -470, 1.2), (vx + 150, -460, 1.12), dur=g(5, 0, 5, 2)), action="Vyasa does not stop", visual="na ruke")
shot(5, 2, "closeup", "dolly-in", [GA({"fill": 0.9, "break": -2}, expr="serene")], calm=0.95, grade=NIGHT,
     path=cam((gx, -470, 1.7), (gx, -500, 2.2), dur=g(5, 2, 5, 4)), action="Ganesha calm", visual="na ghabraye")
# 14 the tusk
t_sn = g(5, 4, 5, 7) + 0.05
shot(5, 4, "closeup", "dolly-in", [GA(dict(fill=0.9, reach=0.05, snap=round(t_sn, 2)), expr="serene")], calm=0.95, grade=NIGHT, fx=dict(shake=round(t_sn, 2)),
     path=cam((gx - 30, -400, 1.5), (gx - 70, -410, 2.0), dur=t_sn), action="he breaks his own tusk", visual="apna hi daant toda")
# 15 dipped in ink  16 and goes on writing
d15 = g(5, 8, 5, 11)
shot(5, 8, "closeup", "drift", [GA(dict(fill=0.9, reach=-3, snap=-2, dip=0.5), expr="serene")], calm=0.95, grade=NIGHT,
     path=cam((gx - 120, -280, 1.8), (gx - 140, -205, 2.5), dur=d15), action="dips it in ink", visual="syahi mein duboya")
d16 = g(5, 11, 6, 0)
shot(5, 11, "medium", "pull-out", [VY(dict(talk=1), expr="happy"), GA(dict(fill=0.3, fillTo=0.95, fillDur=round(d16, 2), speed=2.6, broken=True), held="dant", expr="happy")], grade=NIGHT,
     calmAnim=dict(**{"from": 0.2}, dur=round(d16, 2), to=-0.5, base=0.95), path=cam((gx - 50, -210, 2.0), (10, -400, 0.95), dur=d16), action="and keeps writing; dawn comes", visual="likhte rahe")
# 17 finished
shot(6, 0, "medium", "dolly-in", [VY(expr="happy", arm="pranam"), GA(dict(fill=1, broken=True, granth=0.1, halo=0.2, look=-0.3), arm="abhay", held="none", expr="happy")], grade=DAY, petals=0.6, wipe="whip",
     path=cam((40, -330, 1.0), (gx - 60, -330, 1.3), dur=g(6, 0, 7, 0)), action="the Mahabharata is complete", visual="mahabharata poori hui")
# 18-19 the lesson
shot(7, 0, "closeup", "dolly-in", [GA(dict(fill=1, broken=True, halo=0.2), arm="abhay", held="none", expr="serene")], grade=DAY, petals=0.8,
     path=cam((gx, -450, 1.35), (gx, -480, 1.7), dur=g(7, 0, 7, 3)), action="lakshya bada ho", visual="lakshya bada ho")
shot(7, 3, "medium", "pull-out", [GA(dict(fill=1, fillTo=1, broken=True, halo=0.2), held="dant", expr="happy")], grade=DAY, petals=0.8,
     path=cam((gx - 40, -220, 1.8), (gx - 10, -330, 1.25), dur=g(7, 3, 8, 0)), action="bahana nahin, raasta", visual="raasta dhoondho")
# 20-21 follow, bappa
shot(8, 0, "medium", "drift", [VY(expr="happy", arm="down"), GA(dict(fill=1, broken=True, halo=0.2, look=0.1), arm="abhay", held="none", expr="happy")], grade=DAY, petals=1.0,
     path=cam((0, -400, 0.98), (20, -380, 0.93), dur=g(8, 0, 8, 5)), action="follow karo", visual="follow")
shot(8, 5, "medium", "dolly-in", [VY(expr="serene", arm="pranam"), GA(dict(fill=1, broken=True, halo=0.3), arm="abhay", held="none", expr="happy")], grade=DAY, petals=1.2,
     path=cam((20, -400, 0.95), (gx - 90, -390, 1.12), dur=2.4), action="ganpati bappa morya", visual="ganpati bappa")
last = len(words[8]) - 1
card_off = round(end_t - at(8, last) + 0.45, 2)
shot(8, last, "medium", "drift", [], place="verse", offset=card_off, action="source card", visual="")
card_t = at(8, last) + card_off; total = round(card_t + 4.2, 2)

P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #4 · गणेश जी ने अपना ही दाँत क्यों तोड़ा?"
P["series"] = dict(CAST["series"], grade=DAY); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=45, wps=2.4, frame0="Ganesha writing at night; the pen snaps in his hand. Problem: the pen is broken and the dictation cannot stop.", feeling="wonder", hookText="",
    ending="Dawn, the Mahabharata is complete, Ganesha blesses, petals; source card.", drift="See script.md.")
P["ideas"] = [dict(title="गणेश जी का दाँत", feeling="wonder", structure="secret → condition → crisis → sacrifice → lesson", pain="giving up when a tool breaks", sendTo="a student or friend with a big goal", hero="Ganesha", twist="he breaks his own tusk", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "twist") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=84, y=330, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(at(8, 0) - 0.1, 2)}, to=round(card_t, 2), tapAt=round(at(8, 3), 2), y=1480), loopAt=total + 5,
    verse=dict(title="महाभारत · आदि पर्व की प्रचलित कथा", lines=["बहाने नहीं,", "रास्ता निकालो!"], meaning="दाँत से लिखने का प्रसंग लोक-परंपरा से है।", handle="@dharam.gita.gyan"),
    cards=[card(["गणेश जी का दाँत", "कैसे टूटा?"], 0.1, at(0, 8) - 0.1, y=1560), card(["लिखने की शर्त"], at(2, 1), at(3, 0) - 0.1, size=80), card(["समझकर लिखना"], at(3, 1), at(4, 0) - 0.1, size=80),
           card(["कलम टूटी,", "पर संकल्प नहीं!"], at(5, 0), at(5, 4) - 0.1, size=80, y=1560), dict(card(["बहाना नहीं,", "रास्ता ढूँढो!"], at(7, 4), at(8, 0) - 0.15, size=96, y=1560), glow=True),
           card(["कमेंट करें:", "गणपति बप्पा मोरया"], at(8, 5) + 0.05, card_t - 0.1, size=78)])
TAGS = "#Ganesha #GaneshJi #Mahabharat #GanpatiBappaMorya #SanatanDharma #DharamGitaGyan"
P["post"] = dict(title="गणेश जी ने अपना ही दाँत क्यों तोड़ा? 🐘",
    caption=("गणेश जी ने अपना ही दाँत क्यों तोड़ा? 🐘 महाभारत की कथा\n\n👇 कमेंट में लिखें: गणपति बप्पा मोरया 🙏\n\n"
             "महर्षि व्यास बोलते गए, गणेश जी लिखते गए। कलम टूटी, तो रुके नहीं: अपना ही दाँत तोड़ा और उसी से लिखते रहे।\n"
             "सीख: लक्ष्य बड़ा हो, तो बहाना नहीं, रास्ता ढूँढो। ✨\n\n"
             "📖 कथा: महाभारत, आदि पर्व (प्रचलित संस्करण)। दाँत से लिखने का प्रसंग लोक-परंपरा से है; एक दूसरी कथा में यह दाँत परशुराम जी के फरसे से टूटा था।\n\n"
             "🔔 ऐसी कथाएँ रोज़ पाने के लिए @dharam.gita.gyan को Follow करें, और भेजें उसे जो बड़ा लक्ष्य लेकर चल रहा है।\n\n" + TAGS),
    description="गणेश जी का एक दाँत कैसे टूटा | महाभारत", hashtags=TAGS, ask="कमेंट में लिखें: गणपति बप्पा मोरया", pinned="आपका बड़ा लक्ष्य क्या है, जिसके लिए आप रास्ता ढूँढ रहे हैं? कमेंट में लिखो 🙏", coverTime=round(at(5, 7) + 0.6, 2))
P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
vl = lufs(os.path.join(HERE, NAME + ".wav"))
def snd(sid, name, kind, t0, key, until="", under=10, **kw):
    m = SFX[key]; kw.setdefault("gain", max(-24, min(6, round(vl - under - max(-60, lufs(os.path.join(HERE, "sfx", key + ".mp3"))), 1))))
    d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, t0), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
         "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}; d.update(kw); return d
P["sounds"] = [
    snd("a_night", "Night insects", "ambience", 0.0, "night", until=at(1, 0), under=26), snd("a_birds", "Morning birds", "ambience", at(1, 0), "birds", until=at(4, 4), under=26),
    snd("a_night2", "Night insects", "ambience", at(4, 4), "night", until=at(6, 0), under=26), snd("a_birds2", "Dawn birds", "ambience", at(6, 0), "birds", until=total, under=27),
    snd("a_flute", "Bansuri", "music", 0.0, "flute", until=total, under=20),
    snd("a_tabla", "Tabla pulse while he writes", "music", at(4, 0), "tabla", until=at(4, 11), under=17), snd("a_tabla2", "Tabla pulse returns", "music", at(5, 11), "tabla", until=at(6, 0), under=17),
    snd("a_w1", "Writing", "cue", at(4, 0), "write", until=at(4, 11), under=14), snd("a_w2", "Writing with the tusk", "cue", at(5, 11), "write", until=at(6, 0), under=14),
    snd("a_s0", "Pen snaps (hook)", "cue", 0.35, "snap", until=0.95, under=8), snd("a_s1", "Pen snaps", "cue", at(4, 11), "snap", until=at(4, 11) + 0.7, under=6), snd("a_s2", "The tusk breaks", "cue", at(5, 7) + 0.05, "snap", until=at(5, 7) + 0.7, under=7),
    snd("a_c1", "Chime: the tusk", "cue", at(5, 7) + 0.1, "chime", under=14), snd("a_dip", "Dipped in ink", "cue", at(5, 8) + 0.5, "dip", under=10),
    snd("w1", "Whip", "cue", at(0, 4) - 0.25, "whoosh", under=14), snd("w2", "Whip: morning", "cue", at(1, 0) - 0.3, "whoosh", under=13), snd("w3", "Whip: dictation", "cue", at(4, 0) - 0.3, "whoosh", under=13), snd("w4", "Whip: finished", "cue", at(6, 0) - 0.3, "whoosh", under=13),
    snd("a_c2", "Chime: the book", "cue", at(6, 0) + 0.2, "chime", under=14), snd("a_bell", "Temple bell", "cue", card_t + 0.05, "bell", until=total, under=16)]
credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).", "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: Mahabharata, Adi Parva (scribe episode, popular editions); the tusk as pen: popular tradition."]
open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
