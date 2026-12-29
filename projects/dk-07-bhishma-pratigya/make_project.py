#!/usr/bin/env python3
"""dharam.gita.gyan #7 · श्रीकृष्ण ने अपनी ही कसम क्यों तोड़ी? Builds dk-07-bhishma-pratigya.json from the voice + word clock.

Run:  python3 fetch_sfx.py ; python3 voice_stage.py ; python3 fix_lines78.py 22.16 27.98 11.7 ; (pause trim, see script.md) ; python3 make_project.py
Source: Mahabharata, Bhishma Parva (Krishna rushes at Bhishma on day 3 with the discus and on day 9 with a whip; Bhishma welcomes him;
Arjuna clasps his legs and stops him at the tenth step); Krishna's vow not to fight: Udyoga Parva. Popular tradition: Bhishma's vow
(Surdas, "आजु जो हरिहिं न सस्त्र गहाऊँ"), the chariot wheel, Bhishma laying his bow down. The voice says "कथा है कि".
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-07-bhishma-pratigya"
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
# Speech between pauses (silencedetect -32 dB, 0.12 s, on the final track); which words each piece holds was checked against the
# Whisper words (words.json, right to ~0.3 s up to line 7, then it skipped a line) and a Gemini transcript of the whole track.
PIECES = [(0, 0, 9, 0.27, 2.73), (0, 9, 5, 3.00, 3.96),
          (1, 0, 10, 4.21, 6.41),
          (2, 0, 3, 6.66, 7.70), (2, 3, 3, 8.05, 9.59), (2, 6, 1, 9.89, 10.27), (2, 7, 4, 10.46, 12.30),
          (3, 0, 3, 12.57, 13.35), (3, 3, 5, 13.48, 14.79),
          (4, 0, 9, 15.06, 17.43),
          (5, 0, 4, 17.70, 18.84), (5, 4, 2, 19.35, 20.03), (5, 6, 3, 20.31, 21.29),
          (6, 0, 4, 21.88, 22.99), (6, 4, 6, 23.32, 24.98),
          (7, 0, 4, 25.33, 26.43), (7, 4, 4, 26.78, 27.57),
          (8, 0, 5, 28.14, 29.11), (8, 5, 7, 29.33, 30.79)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।—'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; total = round(end_t + 1.2, 2)

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="rathbhumi", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)
KR = lambda x, **kw: sc("c_krishna", **{**dict(x=x), **kw})  # noqa: E731
AR = lambda x, **kw: sc("c_arjun", **{**dict(x=x, held="bow"), **kw})  # noqa: E731
BH = lambda x, **kw: sc("c_bhishma", **{**dict(x=x), **kw})  # noqa: E731
ON = dict(y=-330, clipY=-598)  # standing in the chariot: nothing below the rail
WHEEL = dict(held="wheel", arm="lift", armNow=True)
def cam(*keys):  # (x, y, z[, at, dur]) world point at the frame centre
    out = [dict(x=keys[0][0], y=keys[0][1], z=keys[0][2])]
    for k in keys[1:]: out.append(dict(x=k[0], y=k[1], z=k[2], at=k[3] if len(k) > 3 else 0.1, dur=k[4] if len(k) > 4 else 2.0))
    return out
g = lambda l, w, l2, w2: round(at(l2, w2) - at(l, w), 2)  # noqa: E731
r = lambda l, w, l0, w0: round(at(l, w) - at(l0, w0), 2)  # noqa: E731  (time of word l,w inside a shot that starts at l0,w0)
T = lambda a, b, at_, dur: {"from": a, "to": b, "at": round(at_, 2), "dur": round(dur, 2)}  # noqa: E731
BATTLE = dict(warm="#ffb070", cool="#3a1c30", coolAmt=0.16, warmAmt=0.22, bloom=0.14, shafts=0.0, dust=22, vignette=0.42)
STORM = dict(BATTLE, warm="#ff9a50", warmAmt=0.28, bloom=0.2, dust=34, vignette=0.5)
GOLD = dict(warm="#ffcf8f", cool="#24406b", coolAmt=0.06, warmAmt=0.26, bloom=0.2, shafts=0.12, dust=30, vignette=0.32)
# world (the ground ends at x ±3200): Arjun's chariot at x -1500 facing right (its horses -520..-350); Bhishma's at 2300 facing left
# (horses 1150..1320). In a car: Arjun -1656 (x -3.18), Krishna -1313 (-2.525), Bhishma 2456 (4.72). Krishna lands at 0, charges to 1000 (1.92).
FOE = dict(x=2300); KX, KX2, BX, AX, KC = 0, 1.92, 4.72, -3.18, -2.525
RATH = dict(x=-1500, horses=1, han=1, foe=FOE)

# 1 frame 0: Krishna on the field, a broken chariot wheel raised over his head, Bhishma's chariot behind; low angle push-in
shot(0, 0, "low", "push-in", [KR(KX, facing=1, expr="resolute", **WHEEL)], grade=STORM, offset=0, fx=dict(punch=0.06),
     rath=dict(RATH, volley=0.4), roll=dict(**{"from": -6, "to": 0, "at": 0, "dur": 1.4}), path=cam((30, -800, 0.96), (0, -815, 1.06, 0.1, 2.9)), action="Krishna lifts the broken wheel like a chakra", visual="shastra / kasam")
# 2 'फिर खुद क्यों तोड़ दी?': his face under the wheel
shot(0, 9, "closeup", "dolly-in", [KR(KX, facing=1, expr="resolute", **WHEEL)], grade=STORM, rath=dict(RATH, volley=0.3),
     path=cam((10, -880, 1.12), (0, -875, 1.22, 0.1, g(0, 9, 1, 0))), action="why did he break it?", visual="khud kyon todi")
# 3 'कथा है कि भीष्म पितामह ने भी प्रतिज्ञा ली थी': wide on Bhishma in his chariot under the palm-tree flag, arrows flying from him
shot(1, 0, "wide", "crane", [BH(BX, facing=-1, expr="thinking", arm="aim", **ON)], grade=BATTLE, rath=dict(RATH, volley=1),
     path=cam((2150, -1250, 0.5), (2250, -1050, 0.62, 0.1, g(1, 0, 2, 0))), action="Bhishma, the old warrior, also took a vow", visual="bhishm pitamah")
# 4 the vow, in his own voice: close, low, his hand raised
shot(2, 0, "closeup", "push-in", [BH(BX, facing=-1, expr="thinking", arm="abhay", **ON)], grade=BATTLE, rath=dict(RATH, volley=0.6),
     path=cam((2440, -1000, 1.7), (2445, -1010, 1.85, 0.1, r(2, 5, 2, 0) - 0.1), (2448, -1060, 2.45, r(2, 5, 2, 0), 0.16)), action="'I will defeat Arjun...'", visual="arjun ko haraunga")
# 5 '...या कृष्ण से शस्त्र उठवाऊँगा!': he draws and looses; the camera swings with the arrows toward Arjun
shot(2, 6, "medium", "pan-left", [BH(BX, facing=-1, expr="thinking", arm="aim", **ON)], grade=STORM, rath=dict(RATH, volley=1), fx=dict(shake=0.4), roll=dict(**{"from": 0, "to": -3, "at": 0.6}),
     path=cam((2400, -1050, 1.25), (2050, -980, 1.0, 0.6, g(2, 6, 3, 0) - 0.6)), action="'...or make Krishna take up a weapon!'", visual="shastra uthwaunga")
# 6 'अर्जुन घायल हुए': arrows strike Arjun's chariot; it shakes; Arjun reels, the bow low; Krishna turns
shot(3, 0, "medium", "drift", [AR(AX, facing=1, expr="weary", **ON), KR(KC, facing=-1, expr="resolute", **ON)], grade=STORM, fx=dict(shake=0.05, punch=0.05),
     rath=dict(RATH, volley=1, tremble=T(28, 6, 0, 1.0)), path=cam((-1540, -960, 1.3), (-1500, -940, 1.42, 0.1, g(3, 0, 3, 3))), action="Arjun is wounded, the chariot shakes", visual="arjun ghayal")
# 7 'श्रीकृष्ण रथ से कूदे': the one whip; Krishna leaps off the chariot and lands on the field, the camera tracks him
shot(3, 3, "wide", "follow", [KR(KX, facing=1, expr="resolute", y=-330, clipY=-598, enterFrom=-1313 / 700, hop=dict(at=0.0, dur=0.9, h=230, drop=330)),
     AR(AX, facing=1, expr="weary", **ON)], grade=STORM, wipe="whip", fx=dict(shake=0.9, punch=0.9), roll=dict(**{"from": -8, "to": 2, "at": 0, "dur": 1.0}),
     rath=dict(RATH, volley=0.7), path=cam((-1050, -900, 0.82), (-80, -800, 0.9, 0.0, 0.95)), action="Krishna leaps down from the chariot", visual="rath se kude")
# 8 'टूटा पहिया उठाया': close-up, his hand closes on a broken wheel in the dust and lifts it
shot(4, 0, "macro", "push-in", [KR(KX)], prop=dict(kind="dkgrab", text=""), grade=STORM, rath=dict(RATH, volley=0.3), action="he lifts a broken wheel", visual="toota pahiya")
# 9 'और भीष्म की ओर दौड़ पड़े!': he charges with the wheel raised; low tracking shot, dust from his feet
shot(4, 3, "low", "follow", [KR(KX, facing=1, expr="resolute", runTo=1000 / 1300, runAt=0.05, **WHEEL)], grade=STORM, fx=dict(shake=0.3),
     rath=dict(RATH, volley=0.5), path=cam((60, -650, 0.92), (1050, -700, 0.88, 0.1, g(4, 3, 5, 0) - 0.1)), action="he runs at Bhishma", visual="daud pade")
# 10 'पर भीष्म डरे नहीं…': from behind Krishna, the wheel high; Bhishma on his chariot, bow in hand, calm
shot(5, 0, "medium", "dolly-in", [KR(KX2, facing=1, expr="resolute", **WHEEL), BH(BX, facing=-1, expr="serene", held="bow", **ON)], grade=BATTLE, focus="c_bhishma",
     vertigo=dict(k=0.9, at=0.2), rath=dict(RATH, volley=0), path=cam((1720, -950, 0.62), (1760, -960, 0.64, 0.1, g(5, 0, 5, 4))), action="Bhishma is not afraid", visual="dare nahin")
# 11 'धनुष रखकर, हाथ जोड़ मुस्कुराए।': he lays the bow down, joins his palms and smiles; the camera moves in to the smile and holds (feeling beat)
shot(5, 4, "reaction", "dolly-in", [BH(BX, facing=-1, expr="serene", arm="pranam", held="bowdrop", **ON)], grade=GOLD, calm=0.35, calmAnim={"from": 0.4, "dur": 1.8, "to": 0.7, "base": 0.2},
     rath=dict(RATH, volley=0, halo=dict(x=2456, y=-1080, r=520, a=T(0, 1, 0.8, 1.4))), path=cam((2450, -930, 1.45), (2456, -1010, 1.9, 0.2, g(5, 4, 6, 0) - 0.3)), action="he puts the bow down and smiles with folded hands", visual="dhanush rakhkar, haath jod")
# 12 'प्रभु ने अपनी नहीं…': golden wide: Krishna and Bhishma face each other; Arjun runs in from the left
shot(6, 0, "wide", "crane", [KR(KX2, facing=1, expr="serene", **WHEEL), BH(BX, facing=-1, expr="serene", arm="pranam", armNow=True, **ON), AR(KX2 - 0.75, facing=1, expr="sad", enterFrom=-1.2)], grade=GOLD, calm=0.8, petals=0.3,
     rath=dict(RATH, volley=0, halo=dict(x=1700, y=-900, r=900, a=0.8)), path=cam((1650, -1000, 0.56), (1700, -880, 0.62, 0.1, g(6, 0, 6, 4))), action="Krishna and Bhishma in golden light; Arjun runs in", visual="prabhu ne apni nahin")
# 13 '…अपने भक्त की प्रतिज्ञा सच्ची की।': Arjun clasps Krishna's feet
shot(6, 4, "macro", "push-in", [AR(0)], prop=dict(kind="dkfeet", text=""), grade=GOLD, calm=0.8, rath=dict(RATH, volley=0), action="Arjun holds Krishna's feet", visual="bhakt ki pratigya")
# 14 'सच्चे भक्त की लाज, भगवान हमेशा रखते हैं।': Krishna close, his face softens, the wheel comes down
shot(7, 0, "closeup", "pull-out", [KR(KX2, facing=1, expr="serene", held="wheel", arm="lift", armNow=True, armTo=dict(at=0.5, dur=1.6, to=0.0))], grade=GOLD, calm=0.9, petals=0.4,
     rath=dict(RATH, volley=0, halo=dict(x=1000, y=-760, r=560, a=0.9)), vertigo=dict(k=-0.3, at=0.3), path=cam((1000, -820, 1.35), (1000, -580, 1.3, 0.4, g(7, 0, 8, 0) - 0.5)), action="God keeps his devotee's honour", visual="laaj")
# 15 'किसी अपने को Share करो…': warm two-shot: Krishna smiling, wheel lowered; Arjun with joined palms beside him
shot(8, 0, "medium", "orbit", [KR(KX2, facing=1, expr="happy", held="wheel", arm="lift", armNow=True, armTo=dict(at=0, dur=0.1, to=0.0)), AR(KX2 - 0.7, facing=1, expr="serene", arm="pranam", held="none")],
     grade=GOLD, calm=1, petals=0.8, rath=dict(RATH, volley=0, halo=dict(x=870, y=-760, r=760, a=0.85)), path=cam((750, -560, 1.12), (800, -570, 1.22, 0.1, g(8, 0, 8, 5))), action="share it", visual="share karo")
# 16 '…Follow करो!': Krishna's warm smile, slow pull-out to the end (the wheel lowered: frame 0 returned, changed)
shot(8, 5, "closeup", "pull-out", [KR(KX2, facing=1, expr="happy", held="wheel", arm="lift", armNow=True, armTo=dict(at=0, dur=0.1, to=0.0))], grade=GOLD, calm=1, petals=1.0,
     rath=dict(RATH, volley=0, halo=dict(x=1000, y=-760, r=560, a=0.9)), roll=dict(**{"from": 0, "to": 2}), path=cam((920, -600, 1.45), (1080, -560, 1.2, 0.1, total - at(8, 5))), action="follow", visual="follow karo")

P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #7 · श्रीकृष्ण ने अपनी ही कसम क्यों तोड़ी?"
P["series"] = dict(CAST["series"], grade=BATTLE); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=32, wps=2.7, frame0="Krishna on the battlefield at dusk, a broken chariot wheel raised over his head (resolute). Problem: he had vowed not to take up a weapon (hook text).",
    feeling="shock, goosebumps, warmth", hookText="", ending="Krishna smiles, the wheel lowered; follow pill to the last frame.", drift="See script.md.")
P["ideas"] = [dict(title="कृष्ण ने अपनी कसम क्यों तोड़ी", feeling="shock → warmth", structure="question → two vows → the charge → the smile → lesson", pain="keeping one's word; being protected", sendTo="parents, a friend who keeps faith", hero="Bhishma", twist="Krishna broke his own vow to keep his devotee's", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "twist", "specific", "length") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=80, y=420, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(total - 6.0, 2)}, to=round(total, 2), tapAt=round(at(8, 10), 2), y=1480), loopAt=total + 5,
    cards=[card(["कृष्ण ने अपनी", "कसम क्यों तोड़ी?"], -0.5, at(1, 0) - 0.1, size=88),
           card(["भीष्म की", "भीषण प्रतिज्ञा!"], at(1, 3), at(3, 0) - 0.1),
           card(["रथ का पहिया", "बना शस्त्र!"], at(4, 0), at(5, 0) - 0.1),
           card(["भीष्म डरने के बजाय", "मुस्कुराए!"], at(5, 6), at(6, 0) - 0.1, size=74),
           card(["भक्त के लिए", "खुद हार गए प्रभु"], at(6, 4), at(8, 0) - 0.1),
           card(["Share करो"], at(8, 0), total, size=84)])
TAGS = "#Mahabharat #ShriKrishna #BhishmaPitamah #BhagavadGita #SanatanDharma #DharamGitaGyan"
P["post"] = dict(title="श्रीकृष्ण ने अपनी ही कसम क्यों तोड़ी? भीष्म प्रतिज्ञा | महाभारत",
    caption=("श्रीकृष्ण ने अपनी ही कसम क्यों तोड़ी? भीष्म पितामह की प्रतिज्ञा | महाभारत की कथा\n\n"
             "Comment में जय श्री कृष्ण 🙏 लिखें!\n\n"
             "कथा के अनुसार, जब बात भक्त के मान की हो, तो भगवान अपनी ही प्रतिज्ञा भूल जाते हैं। "
             "अगर ये कथा दिल को छू गई, तो इसे अपने परिवार या दोस्तों के साथ Share ज़रूर करें।\n\n"
             "📖 स्रोत: महाभारत, भीष्म पर्व (भीष्म की प्रतिज्ञा और रथ का पहिया: लोक-परंपरा)\n\n" + TAGS),
    description="श्रीकृष्ण ने अपनी कसम क्यों तोड़ी | महाभारत, भीष्म पर्व", hashtags=TAGS, ask="Comment में जय श्री कृष्ण लिखें",
    pinned="क्या आपको पता था कि भीष्म पितामह ने श्रीकृष्ण से शस्त्र उठवाने की प्रतिज्ञा ली थी? हाँ या ना Comment करें 👇 (कल की कथा के लिए Follow करना न भूलें!)",
    coverTime=1.0)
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
    leap = at(3, 3)
    P["sounds"] = [
        snd("a_thunder", "Thunder as the wheel goes up", "cue", 0.0, "thunder", until=3.4, under=9),
        snd("a_whoosh0", "Whoosh: the wheel", "cue", 0.0, "whoosh", under=12),
        snd("a_wind", "Wind over the field", "ambience", 0.0, "wind", until=at(5, 4), under=24),
        snd("a_gallop", "Chariot horses", "ambience", 0.0, "gallop", until=at(5, 0), under=25),
        snd("a_tabla", "Tabla under the battle", "music", at(1, 0) - 0.2, "tabla", until=at(5, 0) - 0.2, under=20),
        snd("a_conch", "Conch: Bhishma", "cue", at(1, 3) - 0.1, "conch", until=at(2, 0) + 0.4, under=17),
        snd("a_arrows", "Arrows flying", "cue", at(1, 0) + 0.1, "arrows", until=at(3, 3), under=16),
        snd("a_arrows2", "Arrows: Arjun hit", "cue", at(2, 6) + 0.2, "arrows", until=at(4, 0), under=14),
        snd("w1", "Whip: Krishna leaps", "cue", leap - 0.25, "whoosh", under=11),
        snd("a_land", "Krishna lands on the field", "cue", leap + 0.85, "thud", under=13),
        snd("a_steps", "Running", "cue", at(4, 3), "steps", until=at(5, 0), under=17),
        snd("a_flute", "Bansuri: Bhishma smiles", "music", at(5, 4) - 0.2, "flute", until=total, under=19),
        snd("a_chime", "Chime: the palms join", "cue", at(5, 6) + 0.1, "chime", under=15),
        snd("a_birds", "Evening birds", "ambience", at(6, 0), "birds", until=total, under=27),
        snd("a_bell", "Temple bell: the lesson", "cue", at(7, 0), "bell", until=at(8, 0), under=18)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py); lines 7-8 made again in one request (fix_lines78.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: Mahabharata, Bhishma Parva and Udyoga Parva; Bhishma's vow and the chariot wheel from popular tradition (Surdas)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
