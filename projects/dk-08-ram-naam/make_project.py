#!/usr/bin/env python3
"""dharam.gita.gyan #8 · हनुमान जी श्रीराम के सामने क्यों खड़े हुए? Builds dk-08-ram-naam.json from the voice + word clock.

Run:  python3 fetch_sfx.py ; python3 voice_stage.py ; python3 make_project.py
Source: folk tale (लोककथा, "राम से बड़ा राम का नाम"); not in the Valmiki Ramayana or the Ramcharitmanas. The voice says "कथा है कि".
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-08-ram-naam"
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
PIECES = [(0, 0, 6, 0.27, 2.19), (0, 6, 2, 2.50, 3.09), (0, 8, 4, 3.22, 3.87),
          (1, 0, 12, 4.15, 7.62), (2, 0, 10, 7.86, 10.53),
          (3, 0, 7, 10.82, 12.61), (3, 7, 7, 12.87, 14.68),
          (4, 0, 4, 14.92, 16.07), (4, 4, 5, 16.37, 18.20), (4, 9, 2, 18.20, 18.84),
          (5, 0, 2, 19.08, 19.85), (5, 2, 4, 20.10, 21.32), (5, 6, 3, 21.64, 22.27),
          (6, 0, 2, 23.18, 24.22), (6, 2, 5, 24.55, 25.90), (6, 7, 3, 26.23, 27.28),
          (7, 0, 6, 27.57, 28.96), (7, 6, 6, 29.27, 30.53)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।—'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; total = round(end_t + 1.2, 2)

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="ayodhya", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)
RAM = lambda x, **kw: sc("c_ram", **{**dict(x=x, facing=1), **kw})  # noqa: E731
VIS = lambda x, **kw: sc("c_vishwamitra", **{**dict(x=x), **kw})  # noqa: E731
YAY = lambda x, **kw: sc("c_yayati", **{**dict(x=x, facing=-1), **kw})  # noqa: E731
HAN = lambda x, **kw: sc("c_hanuman", **{**dict(x=x, facing=-1, scale=0.95), **kw})  # noqa: E731
SIT = dict(pose="sit", gadaRest=True)
def cam(*keys):  # (x, y, z[, at, dur]) world point at the frame centre
    out = [dict(x=keys[0][0], y=keys[0][1], z=keys[0][2])]
    for k in keys[1:]: out.append(dict(x=k[0], y=k[1], z=k[2], at=k[3] if len(k) > 3 else 0.1, dur=k[4] if len(k) > 4 else 2.0))
    return out
g = lambda l, w, l2, w2: round(at(l2, w2) - at(l, w), 2)  # noqa: E731
r = lambda l, w, l0, w0: round(at(l, w) - at(l0, w0), 2)  # noqa: E731  (time of word l,w inside a shot that starts at l0,w0)
T = lambda a, b, at_, dur: {"from": a, "to": b, "at": round(at_, 2), "dur": round(dur, 2)}  # noqa: E731
DUSK = dict(warm="#ffb070", cool="#3a1c30", coolAmt=0.14, warmAmt=0.2, bloom=0.14, shafts=0.0, dust=18, vignette=0.4)
COURT = dict(warm="#ffd09a", cool="#3a1c30", coolAmt=0.08, warmAmt=0.18, bloom=0.14, shafts=0.08, dust=16, vignette=0.36)
GOLD = dict(warm="#ffcf8f", cool="#24406b", coolAmt=0.05, warmAmt=0.22, bloom=0.2, shafts=0.1, dust=26, vignette=0.3)
# the ghat (world px = x * 520): Shri Ram at -1.0 facing right, Hanuman ji at 0.95 facing left, the king behind him at 1.62
RX, HX, YX = -1.0, 0.95, 1.62
FLIGHT = {"from": dict(x=-290, y=-640), "to": dict(x=494, y=-400), "bloomR": 270, "heapX": 494, "groundY": 10}
GADA = dict(x=230, y=70)
AY = lambda **kw: dict(FLIGHT, **kw)  # noqa: E731
COURTAY = lambda **kw: dict(scene="sabha", **kw)  # noqa: E731

# 1 frame 0: Shri Ram's drawn bow, Hanuman ji in front of it with joined palms, the frightened king behind him, the gada unused on the stone
shot(0, 0, "wide", "push-in", [RAM(-0.74, arm="aim", armNow=True), YAY(1.12, expr="scared", arm="down", scale=0.94), HAN(0.62, arm="pranam", armNow=True, expr="serene")], grade=DUSK, calm=0.15, fx=dict(punch=0.05),
     ay=AY(gada=dict(x=60, y=110)), roll=dict(**{"from": -3, "to": 0, "at": 0, "dur": 1.3}), path=cam((40, -470, 0.86), (10, -490, 0.97, 0.1, 2.2)), action="Ram's bow drawn at Hanuman", visual="prabhu ke saamne")
# 2 'हनुमान जी क्यों खड़े हो गए?': his calm face, the king peeping from behind
shot(0, 6, "closeup", "dolly-in", [YAY(1.5, expr="scared"), HAN(HX, arm="pranam", armNow=True, expr="serene")], grade=DUSK, calm=0.2, ay=AY(gada=GADA),
     path=cam((580, -600, 1.2), (560, -620, 1.42, 0.1, g(0, 6, 1, 0))), action="why does he stand here?", visual="Hanuman ji")
# 3 'कथा है कि राजा ययाति से': the royal court; the king walks in past the sage
shot(1, 0, "wide", "crane", [VIS(0.75, facing=-1, expr="neutral"), YAY(-0.35, facing=1, expr="happy", enterFrom=-1.4)], grade=COURT, calm=0.6, ay=COURTAY(),
     path=cam((0, -780, 0.62), (90, -600, 0.86, 0.1, g(1, 0, 1, 6))), action="the king walks into the court", visual="raja Yayati")
# 4 'ऋषि विश्वामित्र का अपमान हो गया': the sage's face turns stern while the king looks away
shot(1, 6, "closeup", "push-in", [YAY(-0.1, facing=-1, expr="happy"), VIS(0.75, facing=-1, expr="stern")], grade=COURT, calm=0.45, focus="c_vishwamitra", ay=COURTAY(),
     path=cam((330, -600, 1.2), (375, -640, 1.62, 0.2, g(1, 6, 2, 0) - 0.3)), action="Vishwamitra is insulted", visual="Vishwamitra, apmaan")
# 5 'विश्वामित्र ने श्रीराम से राजा को': before the throne he asks Ram for justice
shot(2, 0, "medium", "orbit", [VIS(-0.5, facing=1, expr="stern", arm="abhay"), RAM(0.58, facing=-1, held="bow", expr="neutral")], grade=COURT, calm=0.45, ay=COURTAY(),
     path=cam((-30, -540, 0.96), (0, -560, 1.04, 0.1, g(2, 0, 2, 6))), action="he asks Ram to punish the king", visual="Vishwamitra aur Shri Ram")
# 6 'दंड देने को कहा।': Ram, bound by his word, low angle; the bow comes up
shot(2, 6, "low", "push-in", [RAM(0.1, facing=1, expr="neutral", arm="aim")], grade=COURT, calm=0.35, ay=COURTAY(), fx=dict(punch=0.05),
     path=cam((90, -560, 1.15), (110, -600, 1.35, 0.1, g(2, 6, 3, 0))), action="Ram solemnly lifts the bow", visual="dand, dhanush")
# 7 'राजा हनुमान जी की शरण में पहुँचे…': the king runs up to Hanuman ji on the ghat
shot(3, 0, "medium", "pan-right", [HAN(0.55, facing=-1, expr="neutral"), YAY(-0.55, facing=1, expr="scared", arm="pranam", enterFrom=-1.5)], grade=DUSK, calm=0.35, ay=AY(gada=dict(x=520, y=90)),
     path=cam((-160, -540, 0.92), (10, -530, 1.04, 0.1, g(3, 0, 3, 7))), action="the king comes for shelter", visual="sharan")
# 8 'और उन्होंने रक्षा का वचन दे दिया!': the raised hand of protection
shot(3, 7, "closeup", "dolly-in", [HAN(0.2, facing=-1, arm="abhay", expr="serene", fx=dict(aura={"from": 0.2, "to": 0.9, "at": 0.4, "dur": 1.0})), YAY(1.0, facing=-1, expr="sad", arm="pranam", armNow=True)], grade=DUSK, calm=0.45, ay=AY(),
     path=cam((170, -590, 1.12), (150, -610, 1.38, 0.1, g(3, 7, 4, 0))), action="his promise", visual="raksha ka vachan")
# 9 'श्रीराम ने बाण चलाए…': low angle on Ram, the arrows leave
shot(4, 0, "low", "pan-right", [RAM(RX, arm="aim", armNow=True, expr="neutral")], grade=DUSK, calm=0.15, fx=dict(shake=r(4, 2, 4, 0)), ay=AY(volley=T(0, 1, r(4, 2, 4, 0) - 0.1, 0.12)),
     path=cam((-420, -560, 1.2), (-330, -590, 1.02, 0.25, 1.1)), roll=dict(**{"from": 3, "to": -1, "at": 0, "dur": 1.2}), action="arrows leave the bow", visual="baan")
# 10 'पर हनुमान जी बस "राम-राम" जपते रहे।': seated, eyes closed, the aura growing; the first arrows become flowers
shot(4, 4, "medium", "dolly-in", [YAY(1.75, expr="scared"), HAN(HX, arm="pranam", armNow=True, expr="serene", fx=dict(SIT, aura={"from": 0.3, "to": 1, "at": 0.2, "dur": 1.4}))], grade=DUSK, calm=0.35, focus="c_hanuman",
     ay=AY(volley=0.75, heap=T(0, 0.35, 0.4, 2.2), ring=T(0, 0.8, 0.5, 1.0)), path=cam((400, -500, 0.92), (450, -470, 1.22, 0.1, g(4, 4, 5, 0))), action="only Ram's name", visual="Ram-naam")
# 11 'हर बाण,': wide profile, arrows cross from bow to aura
shot(5, 0, "wide", "follow", [RAM(RX, arm="aim", armNow=True), HAN(HX, arm="pranam", armNow=True, expr="serene", fx=dict(SIT, aura=1))], grade=DUSK, calm=0.45,
     ay=AY(volley=1, heap=T(0.35, 0.5, 0, 1), ring=0.8), path=cam((-160, -560, 0.86), (120, -520, 0.8, 0.0, g(5, 0, 5, 2))), action="every arrow", visual="har baan")
# 12 'उनके पास पहुँचते ही,': close at the rim of the aura, an arrow touches the light
shot(5, 2, "closeup", "push-in", [HAN(HX, arm="pranam", armNow=True, expr="serene", fx=dict(SIT, aura=1))], grade=GOLD, calm=0.6,
     ay=AY(volley=1, heap=0.5, ring=1), path=cam((330, -500, 1.35), (385, -470, 1.55, 0.1, g(5, 2, 5, 6))), action="the arrow touches the aura", visual="paas pahunchte hi")
# 13 'फूल बन गया!' and the silence: it rains flowers, the camera rises
shot(5, 6, "wide", "crane", [HAN(HX, arm="pranam", armNow=True, expr="serene", fx=dict(SIT, aura=1)), YAY(1.72, expr="serene", arm="pranam", armNow=True)], grade=GOLD, calm=0.85, petals=1.3, focus="c_hanuman",
     ay=AY(volley=T(1, 0, 0.2, 0.5), heap=T(0.5, 1, 0, 1.2), ring=T(1, 0.3, 0.3, 1)), path=cam((480, -420, 1.05), (520, -520, 0.86, 0.1, g(5, 6, 6, 0))), action="flowers", visual="phool")
# 14 'श्रीराम मुस्कुराए…': he lowers the bow and smiles
shot(6, 0, "reaction", "dolly-in", [RAM(RX, facing=1, held="bow", expr="tender")], grade=GOLD, calm=0.95, petals=0.6, ay=AY(heap=1, halo=dict(x=-520, y=-700, r=460, a=T(0, 0.9, 0.1, 0.9))),
     path=cam((-500, -640, 1.4), (-510, -665, 1.72, 0.1, g(6, 0, 6, 2))), action="Ram smiles", visual="muskuraye")
# 15 'श्रीराम से भी बड़ा है,': Hanuman ji stands before him, palms joined
shot(6, 2, "medium", "orbit", [RAM(-0.6, facing=1, held="bow", expr="tender"), HAN(0.55, facing=-1, arm="pranam", armNow=True, expr="serene", fx=dict(aura=0.5))], grade=GOLD, calm=1, petals=0.7,
     ay=AY(heap=0.6, heapX=0, halo=dict(x=-312, y=-660, r=620, a=0.8)), path=cam((-60, -540, 0.98), (20, -560, 1.08, 0.1, g(6, 2, 6, 7))), action="the devotee before his Lord", visual="Ram aur Hanuman")
# 16 '…श्रीराम का नाम!': the name itself lights up over Hanuman ji
shot(6, 7, "closeup", "pull-out", [HAN(0, facing=-1, arm="pranam", armNow=True, expr="serene", fx=dict(aura=0.7))], grade=GOLD, calm=1, petals=0.9,
     ay=AY(naam=dict(x=0, y=-1160, s=280, a=T(0, 1, 0.1, 0.6)), halo=dict(x=0, y=-1140, r=640, a=T(0.3, 1, 0, 0.8))), path=cam((0, -760, 1.3), (0, -820, 1.02, 0.0, g(6, 7, 7, 0))), action="the name of Ram glows", visual="Ram ka naam")
# 17 'सच्चे राम भक्त को Share करो…': all together, the king calm, the sage's anger gone
shot(7, 0, "wide", "orbit", [VIS(-1.02, facing=1, expr="serene"), RAM(-0.36, facing=1, held="bow", expr="tender"), HAN(0.38, facing=-1, arm="pranam", armNow=True, expr="serene"), YAY(1.04, facing=-1, expr="serene", arm="pranam", armNow=True)],
     grade=GOLD, calm=1, petals=0.9, ay=AY(heap=0.7, heapX=0, halo=dict(x=-230, y=-660, r=700, a=0.7)), path=cam((-20, -500, 0.76), (10, -510, 0.8, 0.1, g(7, 0, 7, 6))), action="share it", visual="Share")
# 18 '…Follow करो!': Ram and Hanuman ji, slow pull-out to the last frame
shot(7, 6, "medium", "pull-out", [RAM(-0.5, facing=1, held="bow", expr="tender"), HAN(0.5, facing=-1, arm="pranam", armNow=True, expr="serene")], grade=GOLD, calm=1, petals=1.0,
     ay=AY(gada=dict(x=250, y=110), halo=dict(x=-100, y=-680, r=760, a=0.8)), path=cam((10, -540, 1.12), (0, -520, 0.9, 0.1, total - at(7, 6))), action="follow", visual="Follow")

P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #8 · हनुमान जी श्रीराम के सामने क्यों खड़े हुए?"
P["series"] = dict(CAST["series"], grade=DUSK); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=32, wps=2.7, frame0="Shri Ram's bow is drawn; Hanuman ji stands in front of it with joined palms, the frightened king behind him.",
    feeling="tension, wonder, warmth", hookText="", ending="Shri Ram and Hanuman ji together, flowers falling; follow pill to the last frame.", drift="See script.md.")
P["ideas"] = [dict(title="हनुमान जी श्रीराम के सामने क्यों खड़े हुए", feeling="tension → wonder", structure="question → insult → promise → arrows → flowers → lesson", pain="torn between love and a promise", sendTo="a Ram bhakt in the family", hero="Hanuman ji", twist="every arrow becomes a flower", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "twist", "specific", "length") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=80, y=400, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(total - 6.0, 2)}, to=round(total, 2), tapAt=round(at(7, 10), 2), y=1480), loopAt=total + 5,
    cards=[card(["हनुमान जी", "vs श्रीराम?"], -0.5, at(1, 0) - 0.1, size=96),
           card(["राजा ययाति", "की शरण!"], at(3, 3), at(3, 7) - 0.05),
           card(["वचन और धर्म", "का टकराव!"], at(3, 9), at(4, 0) - 0.05),
           card(["शस्त्र नहीं,", "सिर्फ राम नाम!"], at(4, 6), at(5, 0) - 0.1),
           card(["राम से बड़ा", "राम का नाम!"], at(6, 2), at(6, 7) - 0.05),
           card(["Share करो"], at(7, 0), total, size=84)])
TAGS = "#HanumanJi #ShriRam #RamNaam #SanatanDharma #DharamGitaGyan #HindiStories"
P["post"] = dict(title="हनुमान जी श्रीराम के सामने क्यों खड़े हुए? | राम से बड़ा राम का नाम",
    caption=("हनुमान जी श्रीराम के सामने क्यों खड़े हुए? राम से बड़ा राम का नाम\n\n"
             "Comment में जय श्री राम 🙏 लिखें!\n\n"
             "जब भक्ति सच्ची हो, तो प्रभु का नाम खुद ढाल बन जाता है। आज मुश्किल में एक बार मन से राम नाम लो। "
             "इस कथा को अपने परिवार या दोस्तों के साथ Share ज़रूर करें।\n\n"
             "📖 यह एक प्रचलित लोककथा है (वाल्मीकि रामायण या रामचरितमानस का प्रसंग नहीं)।\n\n" + TAGS),
    description="राम से बड़ा राम का नाम | हनुमान जी और राजा ययाति की लोककथा", hashtags=TAGS, ask="Comment में जय श्री राम लिखें",
    pinned="क्या आप हनुमान जी और राजा ययाति की ये कथा पहले से जानते थे? हाँ या ना Comment करें 👇 (ऐसी और कथाओं के लिए Follow कर लें!)", coverTime=1.0)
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
    P["sounds"] = [
        snd("a_draw", "Bow string drawn", "cue", 0.0, "bowdraw", until=1.6, under=9),
        snd("a_whoosh0", "Whoosh: the hook", "cue", 0.0, "whoosh", under=14),
        snd("a_river", "The Sarayu", "ambience", 0.0, "river", until=at(1, 0), under=24),
        snd("a_crowd", "Court murmur", "ambience", at(1, 0) - 0.2, "crowd", until=at(3, 0), under=27),
        snd("a_tabla", "Tabla under the story", "music", at(1, 0) - 0.2, "tabla", until=at(5, 6), under=21),
        snd("a_bell0", "Bell: the insult", "cue", at(1, 9), "bell", until=at(2, 0) + 0.6, under=17),
        snd("a_draw2", "The bow comes up", "cue", at(2, 6), "bowdraw", until=at(3, 0), under=13),
        snd("a_river2", "The Sarayu", "ambience", at(3, 0) - 0.1, "river", until=total, under=26),
        snd("a_steps", "The king runs", "cue", at(3, 0) - 0.1, "steps", until=at(3, 0) + 1.1, under=17),
        snd("a_conch", "Conch: the promise", "cue", at(3, 9), "conch", until=at(4, 0) + 0.3, under=18),
        snd("a_shot", "Arrow released", "cue", at(4, 2), "bowshot", under=8),
        snd("a_arrows", "Arrows flying", "cue", at(4, 2) + 0.2, "arrows", until=at(5, 2), under=15),
        snd("a_spark1", "Chime: an arrow touches the light", "cue", at(5, 5), "sparkle", under=13),
        snd("a_chime", "Chime: flowers", "cue", at(5, 6), "chime", under=11),
        snd("a_flute", "Bansuri", "music", at(5, 6), "flute", until=total, under=17),
        snd("a_birds", "Evening birds", "ambience", at(6, 0), "birds", until=total, under=27),
        snd("a_bell", "Temple bell: the name", "cue", at(6, 9), "bell", until=at(7, 0) + 0.8, under=14)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: popular folk tale (लोककथा), राम से बड़ा राम का नाम."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
