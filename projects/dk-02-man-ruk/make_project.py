#!/usr/bin/env python3
"""dharma.katha #2 · मन को कैसे रोकें. Builds dk-02-man-ruk.json (shots, camera, cards, sounds) from the cached voice + word clock.

Run:  python3 projects/dk-02-man-ruk/fetch_sfx.py ; python3 projects/dk-02-man-ruk/voice_stage.py ; python3 projects/dk-02-man-ruk/make_project.py
Source: Bhagavad Gita 6.34 (Arjuna's question, "like the wind") and 6.35 (Krishna's answer: abhyasa + vairagya), Gita Press text.
Imagined visuals: the storm of glowing wind, thought bubbles and the calming are symbols, not scenes from the epic (caption says so).
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-02-man-ruk"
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
def speech_segments(path, d=0.12):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", f"silencedetect=noise=-38dB:d={d}", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", out)]; en = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", out)]
    segs, prev = [], 0.0
    for a_, b_ in zip(st, en): 
        if a_ > prev + 0.02: segs.append((prev, a_))
        prev = b_
    return segs
t_line1 = clock[tokens.index((1, 0))]["t"]
segs = [sg for sg in speech_segments(os.path.join(HERE, NAME + ".wav")) if sg[1] < t_line1 + 0.05]
if len(segs) >= 3:   # word 0 = first segment; the rest is split at its longest gap (the comma after 'योद्धा')
    rest = segs[1:]; gi = max(range(len(rest) - 1), key=lambda i: rest[i + 1][0] - rest[i][1])
    A0, A1 = rest[0][0], rest[gi][1]; B0, B1 = rest[gi + 1][0], rest[-1][1]
    spread(1, 5, A0, A1); spread(6, 5, B0, B1)
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="storm", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)

AR = lambda **kw: sc("c_arjun", **kw)    # noqa: E731
KR = lambda **kw: sc("c_krishna", **kw)  # noqa: E731
cx = lambda x: round(x * 520)            # character x → world x
STORM_G = dict(warm="#8fb0ff", cool="#0a1030", coolAmt=0.5, warmAmt=0.7, bloom=0.2, shafts=0.0, dust=16, vignette=0.5)
CALM_G = dict(warm="#ffb25a", cool="#1f2f6b", coolAmt=0.28, warmAmt=0.85, bloom=0.3, shafts=0.08, dust=34, vignette=0.4)

# 1 frame 0: Arjun in the storm, reaching for the glowing gusts with bare hands, exhausted and frustrated
shot(0, 0, "medium", "drift", [AR(x=-0.15, view="three", facing=1, expr="weary", arm="reach")], grade=STORM_G, bow=True,
     path=[dict(x=cx(-0.15) + 20, y=-370, z=1.5), dict(at=0.2, x=cx(-0.15) + 50, y=-380, z=1.75, dur=3.8)], action="Arjun grabs at the wind and fails", visual="arjun toofan")
# 2 'एक चीज़ से हार गया': close on the exhausted face
shot(0, 6, "closeup", "dolly-in", [AR(x=-0.15, view="front", expr="weary", arm="down")], grade=STORM_G,
     path=[dict(x=cx(-0.15), y=-495, z=2.5), dict(at=0.1, z=2.8, dur=1.7)], action="exhausted", visual="haar gaya")
# 3 holding his head, thought-bubbles spinning around him
shot(1, 0, "closeup", "dolly-in", [AR(x=-0.15, view="front", expr="scared", arm="head")], grade=STORM_G, wipe="whip", thoughts=True, thoughtX=cx(-0.15), thoughtY=-360, thoughtS=0.42,
     path=[dict(x=cx(-0.15), y=-495, z=2.35), dict(at=0.1, z=2.6, dur=2.4)], action="chanchal man: thoughts spin", visual="man chanchal")
# 4 Krishna listens calmly
shot(1, 5, "reaction", "dolly-in", [KR(x=0.3, view="front", expr="neutral", arm="down", held="flute")], grade=STORM_G, calm=0.05,
     path=[dict(x=cx(0.3), y=-545, z=2.3), dict(at=0.1, z=2.6, dur=2.4)], action="Krishna listens, calm", visual="hawa mutthi")
# 5 'हमारा भी यही हाल': Arjun, hands on head, bubbles
shot(2, 0, "medium", "drift", [AR(x=-0.2, view="front", expr="weary", arm="head")], grade=STORM_G, thoughts=True, thoughtX=cx(-0.2), thoughtY=-420, thoughtS=0.62,
     path=[dict(x=cx(-0.2), y=-370, z=1.7), dict(at=0.2, x=cx(-0.2) + 20, z=1.9, dur=1.8)], action="hamara bhi yahi haal", visual="hamara haal")
# 6 'overthinking!': tight, bubbles everywhere
shot(2, 5, "closeup", "dolly-in", [AR(x=-0.2, view="front", expr="shocked", arm="head")], grade=STORM_G, thoughts=True, thoughtX=cx(-0.2), thoughtY=-360, thoughtS=0.46,
     path=[dict(x=cx(-0.2), y=-495, z=2.5), dict(at=0.1, z=2.9, dur=2.2)], action="overthinking", visual="overthinking")
# 7 Krishna raises his hand: the storm starts to calm, warm light comes in
d7 = round(at(3, 7) - at(3, 0), 2)
shot(3, 0, "low", "drift", [KR(x=0.1, view="front", expr="happy", arm="abhay", held="flute")], wipe="whip", grade=STORM_G,
     gradeTo=dict(CALM_G, **{"at": 0.2, "dur": round(d7 - 0.3, 2)}), calmAnim=dict(**{"from": 0.2}, dur=round(d7 - 0.3, 2), to=0.85),
     path=[dict(x=cx(0.1), y=-340, z=1.55), dict(at=0.1, x=cx(0.1), y=-400, z=1.8, dur=d7 - 0.1)], action="Krishna raises his hand; the storm calms", visual="sach hai arjun")
# 8 two-shot: the two glowing words
d8 = round(at(4, 0) - at(3, 7), 2)
shot(3, 7, "medium", "drift", [AR(x=-0.3, view="three", facing=1, expr="thinking", arm="down"), KR(x=0.32, view="three", facing=-1, expr="happy", arm="abhay", held="flute")],
     calmAnim=dict(**{"from": 0}, dur=d8, to=0.15, base=0.85),
     path=[dict(x=0, y=-340, z=1.4), dict(at=0.2, x=10, y=-340, z=1.55, dur=d8 - 0.2)], action="abhyas + vairagya appear", visual="abhyas vairagya")
# 9 Krishna smiles: daily dhyan
shot(4, 0, "closeup", "dolly-in", [KR(x=0.15, view="front", expr="happy", arm="down", held="flute")], calm=1,
     path=[dict(x=cx(0.15), y=-545, z=2.3), dict(at=0.1, z=2.6, dur=2.8)], petals=0.3, action="roz thoda dhyan, chhod do", visual="dhyan")
# 11 Arjun's deep breath: peaceful, golden
shot(5, 0, "closeup", "dolly-in", [AR(x=-0.15, view="front", expr="serene", arm="down")], wipe="whip", calm=1,
     path=[dict(x=cx(-0.15), y=-495, z=2.7), dict(at=0.1, z=3.0, dur=2.4)], action="deep breath, peace", visual="shaant arjun")
# 12 wide pull-out at dawn
shot(5, 4, "wide", "pull-out", [AR(x=-0.32, view="three", facing=1, expr="serene"), KR(x=0.25, view="three", facing=-1, expr="happy", held="flute")], calm=1, petals=0.8,
     path=[dict(x=-20, y=-320, z=1.2), dict(at=0.2, x=0, y=-340, z=0.9, dur=2.4)], action="pull out, dawn", visual="chhoti koshish")
# 13 follow ask: both calm
shot(6, 0, "medium", "drift", [AR(x=-0.3, view="three", facing=1, expr="happy"), KR(x=0.32, view="three", facing=-1, expr="happy", held="flute")], calm=1, petals=1.0,
     path=[dict(x=0, y=-340, z=1.4), dict(at=0.2, x=10, y=-340, z=1.55, dur=2.0)], action="follow karo", visual="follow")
# 14 Arjun folds his hands: Jai Shri Krishna
shot(6, 7, "medium", "drift", [AR(x=-0.2, view="front", expr="serene", arm="pranam"), KR(x=0.4, view="three", facing=-1, expr="happy", held="flute")], calm=1, petals=1.0,
     path=[dict(x=20, y=-350, z=1.5), dict(at=0.2, x=20, y=-350, z=1.65, dur=1.4)], action="jai shri krishna", visual="jai shri krishna")
# 15 the verse card
card_off = round(end_t - at(6, 9) + 0.75, 2)
shot(6, 9, "medium", "drift", [], place="verse", offset=card_off, action="Gita 6.35", visual="")
card_t = at(6, 9) + card_off
total = round(card_t + 5.0, 2)

P["shots"] = shots
P["voice"]["audioDuration"] = total
P["name"] = "dharma.katha #2 · मन को कैसे रोकें"
P["series"] = dict(CAST["series"], grade=CALM_G)
P["characters"] = CAST["characters"]
P["script"].update(title="dharma.katha #2 · मन को कैसे रोकें", limit=40, wps=2.4,
    frame0="Arjun in a storm of glowing wind, grabbing at the gusts with bare hands, exhausted and frustrated. Problem: the restless mind cannot be caught.",
    feeling="relief",
    hookText="",
    ending="Arjun breathes, the storm turns to golden dawn; verse card Gita 6.35.",
    drift="Source script ~150 words → 73 (limit 40 s). Dropped the repeated 'उसने श्रीकृष्ण से साफ़ कह दिया'; Krishna's formula kept as 'अभ्यास और वैराग्य'. Wind/thought-bubbles are symbols. Follow + comment ask moved into the voice. 'नामुमकिन' in the title is not Arjun's word (he says सुदुष्कर, very hard) → post title uses 'मेरे बस की बात नहीं'.")
P["ideas"] = [dict(title="मन को कैसे रोकें", feeling="relief", structure="defeat → why it hurts → formula → calm → verse", pain="overthinking at night",
                   sendTo="a friend who cannot sleep", hero="Arjun", twist="the storm calms when Krishna raises his hand", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "ending") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=84, y=420, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(loopAt=total + 5, verse=dict(title="भगवद्गीता · अध्याय 6 · श्लोक 35",
    lines=["असंशयं महाबाहो", "मनो दुर्निग्रहं चलम्।", "अभ्यासेन तु कौन्तेय", "वैराग्येण च गृह्यते॥"],
    meaning="मन चंचल है, पर अभ्यास और वैराग्य से वश में होता है।", handle="@dharma.katha"),
    cards=[card(["जब अर्जुन ने भी", "हार मान ली…"], 0.15, at(0, 6) - 0.2),
           card(["हवा को मुट्ठी में बंद करना", "= मन को रोकना"], at(1, 5) + 0.1, at(2, 0) - 0.1, size=66, y=470),
           card(["श्रीकृष्ण का", "2-शब्द फ़ॉर्मूला"], at(3, 0) + 0.4, at(3, 7) - 0.15, size=72, y=1580),
           dict(card(["अभ्यास", "वैराग्य"], at(3, 7) + 0.05, at(4, 0) + 0.1, size=120, y=400), glow=True),
           card(["FOLLOW", "@dharma.katha"], at(6, 0) - 0.05, at(6, 7) - 0.15),
           card(["कमेंट करें:", "जय श्री कृष्ण"], at(6, 7) + 0.05, card_t - 0.2)])
P["post"] = dict(
    title="अर्जुन ने कहा: 'ये मेरे बस की बात नहीं!' मन को कैसे रोकें? · गीता 6.35",
    caption=("अर्जुन ने कहा: 'ये मेरे बस की बात नहीं!' Overthinking कैसे रोकें? · गीता 6.35 | श्रीकृष्ण की सीख\n\n"
             "👇 आज मन अशांत है? कमेंट में लिखें: जय श्री कृष्ण 🙏\n\n"
             "अर्जुन ने कहा था कि मन को रोकना हवा को मुट्ठी में बांधने जैसा कठिन है (गीता 6.34)। श्रीकृष्ण ने डाँटा नहीं, मुस्कुराकर माना कि हाँ, मन चंचल है, पर दो चीज़ों से वश में आता है: अभ्यास (रोज़ थोड़ा ध्यान) और वैराग्य (सरल अर्थ: जो हमारे बस में नहीं, उसे पकड़कर न रखना)। 🌬️🪷\n\n"
             "📖 भगवद्गीता 6.35\nअसंशयं महाबाहो मनो दुर्निग्रहं चलम्।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥\n"
             "अर्थ: निःसंदेह मन चंचल और कठिनता से वश में होने वाला है, पर अभ्यास और वैराग्य से वश में किया जाता है।\n\n"
             "🔔 ऐसी कथाएँ रोज़ पाने के लिए @dharma.katha को Follow करें, और भेजें उसे जिसका मन आज भटक रहा है।\n"
             "(तूफ़ान, चमकती हवा और विचारों के बुलबुले प्रतीकात्मक कार्टून चित्रण हैं।)\n\n"
             "#BhagavadGita #GitaGyan #ShriKrishna #Arjuna #Overthinking #SanatanDharma #DharmaKatha #MindControl"),
    description="मन को कैसे रोकें | गीता 6.35", hashtags="#BhagavadGita #GitaGyan #ShriKrishna #Arjuna #Overthinking #SanatanDharma #DharmaKatha #MindControl",
    ask="कमेंट में लिखें: जय श्री कृष्ण", pinned="आज आपका मन किस बात पर सबसे ज़्यादा भटक रहा है? कमेंट में लिखो, और ऐसी कथाओं के लिए Follow करो 🙏", coverTime=round(at(0, 6) + 0.3, 2))
P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
vl = lufs(os.path.join(HERE, NAME + ".wav"))
def snd(sid, name, kind, t0, key, until="", under=10, **kw):
    m = SFX[key]; kw.setdefault("gain", max(-24, min(6, round(vl - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))))
    d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, t0), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
         "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}; d.update(kw); return d
t_c = at(3, 0)
P["sounds"] = [
    snd("a_wind", "Storm wind", "ambience", 0.0, "wind", until=t_c + 2.4, under=17),
    snd("a_breeze", "Soft breeze, the storm settles", "ambience", t_c + 0.6, "breeze", until=total, under=26),
    snd("a_flute", "Bansuri, calm", "music", t_c + 1.2, "flute", until=total, under=21),
    snd("a_birds", "Dawn birds", "ambience", at(5, 0), "birds", until=total, under=28),
    snd("w_3", "Whip: into the spinning thoughts", "cue", at(1, 0) - 0.3, "whoosh", under=11),
    snd("w_7", "Whip: Krishna raises his hand", "cue", at(3, 0) - 0.3, "whoosh", under=11),
    snd("w_11", "Whip: the breath", "cue", at(5, 0) - 0.3, "whoosh", under=13),
    snd("w_15", "Whip: verse card", "cue", card_t - 0.3, "whoosh", under=13),
    snd("a_ch1", "Chime: abhyas", "cue", at(3, 7) + 0.05, "chime", under=15),
    snd("a_ch2", "Chime: vairagya", "cue", at(3, 9) + 0.05, "chime", under=15),
    snd("a_ch3", "Chime: the deep breath", "cue", at(5, 0) + 0.25, "chime", under=17),
    snd("a_bell", "Temple bell, verse card", "cue", card_t + 0.1, "bell", until=card_t + 5.0, under=17),
]
credits = ["# CREDITS · dharma.katha #2 · मन को कैसे रोकें", "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""]
credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
            "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Verse: Bhagavad Gita 6.35 (question: 6.34), Gita Press text."]
open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
