#!/usr/bin/env python3
"""dharam.gita.gyan #5 · हनुमान जी अपनी शक्ति क्यों भूल गए थे? Builds dk-05-hanuman-shakti.json from the cached voice + word clock.

Run:  python3 projects/dk-05-hanuman-shakti/fetch_sfx.py ; .../voice_stage.py ; .../make_project.py
Source: Ramcharitmanas, Kishkindha Kand (last chaupais); Valmiki Ramayana, Kishkindha Kanda 65-66. Forgetting the strength: popular tradition.
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-05-hanuman-shakti"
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
# the aligner bunches the words of lines 5 and 8: pin the phrases to the real pauses
for a in ((4, 0, 4, 13.62, 14.85), (4, 4, 5, 15.19, 17.12), (4, 9, 5, 17.31, 18.40),
          (7, 0, 4, 26.84, 28.04), (7, 4, 6, 28.37, 29.96), (7, 10, 1, 30.28, 30.46), (7, 11, 3, 30.62, 31.28)): spread(*a)
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="sagar", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)
JX = -0.98  # Jambavan at Hanuman's side
HA = lambda fx=None, **kw: sc("c_hanuman", **{**dict(x=0, fx=fx or {}), **kw})  # noqa: E731
JA = lambda fx=None, **kw: sc("c_jamb", **{**dict(x=JX, view="three", facing=1, arm="down", fx=fx or {}), **kw})  # noqa: E731
AN = lambda x, fx=None, **kw: sc("c_angad", **{**dict(x=x, fx=fx or {}), **kw})  # noqa: E731
VA = lambda x, fx=None, **kw: sc("c_van", **{**dict(x=x, fx=fx or {}), **kw})  # noqa: E731
def cam(*k, dur=2.0, at_=0.1): a, b = k; return [dict(x=a[0], y=a[1], z=a[2]), dict(at=at_, x=b[0], y=b[1], z=b[2], dur=round(dur, 2))]
STORM = dict(warm="#ffd7a0", cool="#1c3850", coolAmt=0.2, warmAmt=0.12, bloom=0.1, shafts=0.0, dust=14, vignette=0.44)
GOLD = dict(warm="#ffcf8f", cool="#24406b", coolAmt=0.06, warmAmt=0.26, bloom=0.2, shafts=0.12, dust=30, vignette=0.32)
g = lambda l, w, l2, w2: at(l2, w2) - at(l, w)  # noqa: E731
SAD = dict(pose="sit", bow=1, gadaRest=True, aura=0.12)

# 1 frame 0: Hanuman ji alone on the rock, head bowed; the camera pulls back and the waves tower behind him
shot(0, 0, "medium", "pull-out", [HA(SAD, expr="sad")], place="sagar", grade=STORM, offset=0, path=cam((0, -500, 1.62), (0, -560, 0.94), dur=1.9), action="Hanuman sits silent before the ocean", visual="hanuman ji chup")
# 2 the gada stands unused; tilt up to his face
shot(0, 6, "closeup", "drift", [HA(SAD, expr="sad")], place="sagar", grade=STORM, path=cam((190, -250, 1.9), (50, -470, 1.8), dur=g(0, 6, 1, 0)), action="his gada leans on the rock", visual="shakti bhool gaye")
# 3 Ram's ring in his palm: the search for Sita Mata
shot(1, 0, "closeup", "dolly-in", [HA(dict(SAD, ring=True), expr="sad")], place="sagar", grade=STORM, path=cam((0, -400, 1.5), (0, -395, 2.15), dur=g(1, 0, 1, 4)), action="the ring he carries for Sita Mata", visual="sita mata ki khoj")
# 4 the ocean
shot(1, 4, "wide", "pull-out", [HA(SAD, expr="sad")], place="sagar", grade=STORM, wipe="whip", fx=dict(shake=0.8), path=cam((0, -520, 0.95), (0, -720, 0.6), dur=g(1, 4, 2, 0)), action="a hundred yojanas of water", visual="sau yojan ka samudra")
# 5 the search party has lost heart
shot(2, 0, "medium", "pan", [AN(-0.5, dict(pose="sit", bow=0.75), expr="sad"), VA(0.45, dict(pose="sit", bow=0.9), expr="sad")], place="sagar", grade=STORM, path=cam((-230, -360, 1.45), (200, -350, 1.3), dur=g(2, 0, 3, 0)), action="nobody trusts himself to cross", visual="kisi ko bharosa nahin")
# 6 Jambavan comes
shot(3, 0, "medium", "dolly-in", [JA(expr="neutral", arm="down"), HA(SAD, expr="sad")], place="sagar", grade=STORM, wipe="whip", calm=0.05, path=cam((-150, -470, 0.86), (-330, -560, 1.2), dur=g(3, 0, 4, 0)), action="old Jambavan steps up", visual="boodhe jambavan")
# 7 'chup kyon ho, balwaan?'
shot(4, 0, "closeup", "dolly-in", [JA(expr="happy", arm="speak"), HA(SAD, expr="sad")], place="sagar", grade=STORM, calm=0.1, path=cam((-470, -640, 1.6), (-480, -670, 2.0), dur=g(4, 0, 4, 4)), action="why are you silent, mighty one?", visual="chup kyon ho")
# 8 two-shot: he lifts his head
shot(4, 4, "medium", "drift", [JA(expr="happy", arm="speak"), HA(dict(SAD, bowTo=0.35, bowAt=0.7, bowDur=1.0, look=-0.7), expr="thinking")], place="sagar", grade=STORM, calm=0.15, path=cam((-270, -520, 1.0), (-200, -500, 1.14), dur=g(4, 4, 4, 9)), action="what task is there", visual="kaun sa kaam")
# 9 his eyes open
shot(4, 9, "closeup", "dolly-in", [HA(dict(SAD, bow=0.35, bowTo=0, bowAt=0.2, bowDur=0.9, look=-0.4), expr="thinking")], place="sagar", grade=STORM, calm=0.2, path=cam((0, -520, 1.6), (0, -540, 2.3), dur=g(4, 9, 5, 0)), action="that you cannot do?", visual="jo tumse na ho sake")
# 10 the light comes back
shot(5, 0, "closeup", "dolly-in", [HA(dict(SAD, bow=0, josh=0.7, gadaShine=0.5, aura={"from": 0.12, "to": 0.9, "at": 0.1, "dur": 1.2}, sparks=0.3), expr="neutral")], place="sagar", grade=GOLD,
     calmAnim=dict(**{"from": 0.1}, dur=1.2, to=0.35, base=0.2), path=cam((0, -530, 1.9), (0, -500, 1.35), dur=g(5, 0, 5, 5)), action="hearing it, light wakes in him", visual="sunte hi")
# 11 he stands and lifts the gada
shot(5, 5, "medium", "rise", [HA(dict(pose="stand", josh=0.8, aura=0.9, sparks=0, wind=0.8), arm="lift", expr="happy")], place="sagar", grade=GOLD, wipe="whip", fx=dict(shake=0.12), calmAnim=dict(**{"from": 0.0}, dur=1.2, to=0.2, base=0.55),
     path=cam((0, -420, 1.35), (-20, -560, 0.98), dur=g(5, 5, 6, 0)), action="his strength returns, the gada rises", visual="shakti yaad aa gayi")
# 12 as big as a mountain
d12 = g(6, 0, 6, 4)
shot(6, 0, "low", "rise", [AN(-0.78, dict(pose="stand", look=0.6), expr="happy", arm="pranam"), HA(dict(pose="stand", josh=0.7, aura=0.8, wind=1, grow={"from": 1.0, "to": 2.5, "at": 0.05, "dur": round(d12 - 0.25, 2)}), arm="gada", expr="neutral"), JA(x=0.98, facing=-1, expr="happy", arm="down", front=True)], place="sagar", grade=GOLD, calm=0.8, fx=dict(shake=0.1),
     path=cam((0, -480, 0.98), (0, -960, 0.5), dur=d12), action="his body grows like a mountain", visual="parvat jaisa")
# 13 the leap
d13 = g(6, 4, 6, 7)
shot(6, 4, "wide", "rise", [JA(x=-0.95, expr="happy", arm="abhay"), HA(dict(pose="stand", josh=0.6, aura=0.9, wind=1, sparks=0, grow={"from": 1.5, "to": 1.3, "at": 0, "dur": 1}, rise={"from": 0, "to": 2300, "at": 0.3, "dur": 0.95}), arm="lift", expr="happy"), AN(0.95, dict(pose="stand"), expr="happy", arm="pranam")], place="sagar", grade=GOLD, calm=0.9, fx=dict(shake=0.35),
     path=cam((0, -640, 0.72), (0, -1150, 0.66), dur=d13, at_=0.3), action="he leaps", visual="samudra laanghne")
# 14 over the ocean
FLY = dict(pose="fly", aura=0.6)
shot(6, 7, "wide", "drift", [HA(FLY, expr="happy")], place="gagan", grade=GOLD, calm=1, wipe="whip", path=cam((-60, -470, 0.74), (40, -330, 1.02), dur=g(6, 7, 7, 0)), action="flying over the sea", visual="ud chale")
# 15 the lesson: his face, close
shot(7, 0, "closeup", "dolly-in", [HA(FLY, expr="serene")], place="gagan", grade=GOLD, calm=1, path=cam((190, -440, 1.35), (225, -440, 1.62), dur=g(7, 0, 7, 4)), action="the strength is in you too", visual="shakti aapmein bhi")
# 16 the one who reminded him
shot(7, 4, "medium", "drift", [AN(0.42, dict(pose="stand", look=-0.5), expr="happy", arm="pranam"), JA(x=-0.36, expr="happy", arm="abhay")], place="sagar", grade=GOLD, calm=1, petals=0.4, path=cam((-60, -480, 1.0), (-110, -560, 1.22), dur=g(7, 4, 7, 10)), action="be the one who reminds", visual="yaad dilao")
# 17 'tum kar sakte ho'
shot(7, 10, "medium", "dolly-in", [HA(FLY, expr="happy")], place="gagan", grade=GOLD, calm=1, petals=0.5, path=cam((20, -340, 1.15), (-20, -330, 0.92), dur=g(7, 10, 8, 0)), action="you can do it", visual="tum kar sakte ho")
# 18-19 follow, Jai Bajrangbali
shot(8, 0, "medium", "drift", [HA(dict(pose="stand", aura=0.7, wind=0.5), arm="gada", expr="happy")], place="sagar", grade=GOLD, calm=1, petals=1.0, path=cam((-40, -470, 1.05), (20, -450, 0.96), dur=g(8, 0, 8, 5)), action="follow karo", visual="follow")
shot(8, 5, "medium", "dolly-in", [HA(dict(pose="stand", aura=0.8, wind=0.4), arm="pranam", expr="serene")], place="sagar", grade=GOLD, calm=1, petals=1.2, path=cam((20, -460, 0.98), (0, -480, 1.14), dur=2.4), action="jai bajrangbali", visual="jai bajrangbali")
last = len(words[8]) - 1
card_off = round(end_t - at(8, last) + 0.45, 2)
shot(8, last, "medium", "drift", [], place="verse", offset=card_off, action="source card", visual="")
card_t = at(8, last) + card_off; total = round(card_t + 4.2, 2)

P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #5 · हनुमान जी अपनी शक्ति क्यों भूल गए थे?"
P["series"] = dict(CAST["series"], grade=GOLD); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=45, wps=2.4, frame0="Hanuman ji alone on a rock, head bowed, before huge waves. Problem: he has forgotten his own strength.", feeling="goosebumps", hookText="",
    ending="Sunrise, Hanuman ji bows with joined palms, petals; source card.", drift="See script.md.")
P["ideas"] = [dict(title="हनुमान जी की शक्ति", feeling="courage", structure="silence → impossible task → reminder → rise → lesson", pain="self-doubt", sendTo="a friend or child who has lost confidence", hero="Hanuman", twist="he only needed to be reminded", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "twist") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
def card(lines, a, b, size=84, y=330, accent="#ffd24a"): return dict(lines=lines, accent=accent, stroke="#3a0d0a", size=size, y=y, **{"from": round(a, 2)}, to=round(b, 2))
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(at(8, 0) - 0.1, 2)}, to=round(card_t, 2), tapAt=round(at(8, 3), 2), y=1480), loopAt=total + 5,
    verse=dict(title="रामचरितमानस · किष्किन्धाकाण्ड", lines=["कवन सो काज कठिन जग माहीं।", "जो नहिं होइ तात तुम्ह पाहीं॥"], meaning="संसार में ऐसा कौन सा कठिन काम है, जो\u00a0तुमसे\u00a0न\u00a0हो\u00a0सके?", handle="@dharam.gita.gyan"),
    cards=[card(["हनुमान जी", "चुप क्यों थे?"], 0.1, at(0, 11), y=1560), card(["सौ योजन का समुद्र"], at(1, 6), at(2, 0) - 0.1, size=84), card(["जाम्बवान"], at(3, 1), at(4, 0) - 0.1, size=80, y=1560),
           dict(card(["शक्ति याद आ गई!"], at(5, 6), at(6, 0) - 0.1, size=92, y=1560), glow=False), card(["पर्वत जैसा रूप"], at(6, 1), at(6, 4) - 0.1, size=84, y=1560), dict(card(["तुम कर", "सकते हो!"], at(7, 10), at(8, 0) - 0.15, size=104, y=1520), glow=False),
           card(["कमेंट करें:", "जय बजरंगबली"], at(8, 5) + 0.05, card_t - 0.1, size=78, y=250)])
TAGS = "#Hanuman #HanumanJi #JaiBajrangbali #Ramcharitmanas #SanatanDharma #DharamGitaGyan"
P["post"] = dict(title="हनुमान जी अपनी शक्ति क्यों भूल गए थे? 🙏",
    caption=("हनुमान जी अपनी शक्ति क्यों भूल गए थे? 🙏 रामचरितमानस की कथा\n\n👇 कमेंट में लिखें: जय बजरंगबली 🚩\n\n"
             "कथा के अनुसार हनुमान जी को अपना बल याद नहीं था। सामने सौ योजन का समुद्र था और वे चुप बैठे थे। तभी जाम्बवान जी ने उन्हें याद दिलाया कि वे क्या कर सकते हैं।\n"
             "सीख: कभी-कभी शक्ति नहीं, बस याद दिलाने वाला चाहिए। ✨\n\n"
             "📖 कवन सो काज कठिन जग माहीं। जो नहिं होइ तात तुम्ह पाहीं॥\n(रामचरितमानस, किष्किन्धाकाण्ड)\n\n"
             "🔔 ऐसी कथाएँ रोज़ पाने के लिए @dharam.gita.gyan को Follow करें, और भेजें उसे जिसे आज यह सुनना ज़रूरी है: तुम कर सकते हो।\n\n" + TAGS),
    description="हनुमान जी को जाम्बवान ने शक्ति याद दिलाई | रामचरितमानस", hashtags=TAGS, ask="कमेंट में लिखें: जय बजरंगबली", pinned="आपको मुश्किल समय में किसने याद दिलाया कि आप कर सकते हैं? उनका नाम लिखो 🙏", coverTime=round(at(5, 8), 2))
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
    snd("a_sea", "Sea", "ambience", 0.0, "sea", until=at(6, 7), under=19), snd("a_wind", "Wind", "ambience", 0.0, "wind", until=at(5, 0), under=26), snd("a_wind2", "Wind in flight", "ambience", at(6, 7), "wind", until=at(7, 4), under=20),
    snd("a_sea2", "Sea at sunrise", "ambience", at(7, 4), "sea", until=total, under=24), snd("a_gull", "Gulls", "ambience", at(7, 4), "gulls", until=total, under=28),
    snd("a_flute", "Bansuri", "music", 0.0, "flute", until=total, under=20), snd("a_tabla", "Tabla: strength returns", "music", at(5, 5), "tabla", until=at(7, 0), under=15),
    snd("a_rum", "Rumble: he grows", "cue", at(6, 0) - 0.1, "rumble", until=at(6, 4) + 0.3, under=12), snd("a_boom", "Drum hit: he stands", "cue", at(5, 5) - 0.05, "dhol", until=at(5, 5) + 2.2, under=11), snd("a_boom2", "Drum hit: the leap", "cue", at(6, 4) + 0.3, "dhol", until=at(6, 4) + 2.0, under=11),
    snd("a_conch", "Conch", "cue", at(6, 7) - 0.2, "conch", until=at(7, 0) - 0.05, under=14), snd("a_c1", "Chime: his eyes open", "cue", at(5, 0) + 0.1, "chime", under=14), snd("a_c2", "Chime: the ring", "cue", at(1, 0) + 0.2, "chime", under=18),
    snd("w1", "Whip: the ocean", "cue", at(1, 4) - 0.3, "whoosh", under=14), snd("w2", "Whip: Jambavan", "cue", at(3, 0) - 0.3, "whoosh", under=15), snd("w3", "Whip: he stands", "cue", at(5, 5) - 0.3, "whoosh", under=13), snd("w4", "Whip: flight", "cue", at(6, 7) - 0.3, "whoosh", under=12),
    snd("a_bell", "Temple bell", "cue", card_t + 0.05, "bell", until=total, under=16)]
credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).", "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story and verse: Ramcharitmanas, Kishkindha Kand; same episode in Valmiki Ramayana, Kishkindha Kanda 65-66."]
open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
