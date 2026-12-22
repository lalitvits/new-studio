#!/usr/bin/env python3
"""dharam.gita.gyan #1 · कर्म का फल. Builds dk-01-karm-phal.json (shots, camera, cards, sounds) from the cached voice + word clock.

Run:  python3 projects/dk-01-karm-phal/voice_stage.py      (voice, cached)
      python3 projects/dk-01-karm-phal/make_project.py
Source of the verse: Bhagavad Gita 2.47 (Gita Press text). Imagined story: Bal Krishna + Bal Hanuman (caption says so).
"""
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-01-karm-phal"
P = json.load(open(os.path.join(HERE, NAME + ".json")))           # from voice_stage.py: script lines + voice clock
CAST = json.load(open(os.path.join(HERE, "cast.json")))
SFX = json.load(open(os.path.join(HERE, "sfx", "sources.json")))
clock = P["voice"]["clock"]
words = [l["text"].split() for l in P["script"]["lines"]]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]

shots = []
def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0); d.update(kw); return d
def shot(line, word, angle, move, chars=(), offset=0, place="banyan", **kw):
    s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move, chars=list(chars),
             prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day"); s.update(kw); shots.append(s)

HA = lambda **kw: sc("c_hanuman", **kw)   # noqa: E731
KR = lambda **kw: sc("c_krishna", **kw)   # noqa: E731
cx = lambda x: round(x * 520)             # character x → world x

# 1 frame 0: Hanuman slumped by his bare patch, chin on hand; Krishna walks in from the right with his flute
shot(0, 0, "medium", "drift", [HA(x=-0.62, view="three", facing=1, expr="sad", arm="chin"), KR(x=0.0, enterFrom=1.5, view="three", expr="happy", held="flute")],
     gada=True, petals=0.1, path=[dict(x=-250, y=-290, z=1.22), dict(at=0.2, x=-215, y=-290, z=1.4, dur=3.2)],
     action="Hanuman sad by his bare patch; Krishna walks in", visual="kanha mehnat")
# 2 'फल': Hanuman close, face sad
shot(0, 4, "closeup", "drift", [HA(x=-0.72, view="front", expr="sad", arm="chin")], gada=True,
     path=[dict(x=cx(-0.72), y=-345, z=3.0), dict(at=0.1, z=3.35, dur=3.2)], action="phal kuch nahi mila", visual="phal")
# 3 over the shoulder: Krishna asks (Hanuman's back in the foreground)
shot(1, 0, "ots", "dolly-in", [HA(x=-0.9, view="back", expr="sad", fgX=-120, fgY=434, fgS=1.6), KR(x=0.25, view="three", facing=-1, expr="happy", arm="give", held="flute")],
     path=[dict(x=40, y=-330, z=1.9), dict(at=0.2, x=90, y=-330, z=2.15, dur=2.0)], focus="c_krishna", action="Krishna asks gently", visual="hanuman beej")
# 4 macro: the mango seed in an open palm
shot(1, 1, "macro", "push-in", [], prop=dict(kind="seedpalm", text="", noHand=True), action="a seed in the palm", visual="beej")
# 5 low angle: Krishna holds up a ripe mango
shot(1, 6, "low", "drift", [KR(x=0.15, view="front", expr="happy", arm="give", held="mango")],
     path=[dict(x=cx(0.15), y=-300, z=1.9), dict(at=0.1, x=cx(0.15), y=-330, z=2.1, dur=1.6)], petals=0.3, action="aam: not the same day", visual="aam khate")
# 6 reaction: Hanuman gets it
shot(2, 0, "reaction", "dolly-in", [HA(x=-0.5, view="front", expr="thinking", arm="chin", lookUpAt=0.5)],
     path=[dict(x=cx(-0.5), y=-345, z=2.8), dict(at=0.1, z=3.2, dur=1.2)], action="nahin kanha", visual="nahin")
# 7 medium: Krishna walks to the patch and plants the seed, Hanuman watches
shot(3, 0, "medium", "drift", [HA(x=0.3, view="three", facing=1, expr="thinking"), KR(x=0.98, enterFrom=-0.7, view="three", facing=1, expr="happy", arm="plant")],
     seedDown=True, planted=True, path=[dict(x=300, y=-270, z=1.3), dict(at=0.3, x=345, y=-270, z=1.45, dur=2.4)], action="Krishna plants the seed", visual="kaam beej bona")
# 8 macro top-down: water on the seed, a sprout
shot(3, 4, "macro", "push-in", [], prop=dict(kind="soilwater", text="", noHand=True), action="water the seed with love", visual="pyaar sinchna")
# 9 low: Krishna speaks the Gita line
shot(4, 0, "low", "drift", [KR(x=0.1, view="front", expr="happy", arm="give")], petals=0.6,
     path=[dict(x=cx(0.1), y=-300, z=1.8), dict(at=0.1, x=cx(0.1), y=-340, z=2.1, dur=4.0)], action="Gita kehti hai", visual="geeta karm adhikar")
# 10 Hanuman listens on 'फल पर नहीं'
shot(4, 7, "medium", "pan-right", [HA(x=-0.35, view="three", facing=1, expr="thinking", arm="down"), KR(x=0.5, view="three", facing=-1, expr="happy")],
     path=[dict(x=40, y=-280, z=1.65), dict(at=0.2, x=70, y=-280, z=1.8, dur=1.8)], action="Hanuman listens", visual="phal par nahin")
# 11 time-lapse: the seed becomes a tree (camera rises with it)
g_dur = round(at(5, 7) - at(5, 0) - 0.25, 2)
shot(5, 0, "wide", "crane", [HA(x=0.2, view="three", facing=1, expr="happy", lookUpAt=0.4), KR(x=-0.3, view="three", facing=1, expr="happy")],
     growAnim=dict(**{"from": 0.2}, dur=g_dur), seedDown=True, planted=True, petals=0.5,
     path=[dict(x=130, y=-300, z=1.0), dict(at=0.3, x=250, y=-620, z=0.58, dur=round(g_dur - 0.3, 2))], action="the seed grows into a mango tree", visual="sachche man meetha phal")
# 12 payoff: Hanuman bites the mango (held beat before the next line)
shot(5, 7, "medium", "drift", [HA(x=0.35, view="three", facing=-1, expr="happy", arm="eat", held="mango", **{"lookUpAt": 99}), KR(x=-0.25, view="three", facing=1, expr="happy")],
     offset=0.2, grow=1, petals=0.4, path=[dict(x=70, y=-300, z=1.95), dict(at=0.2, x=110, y=-300, z=2.2, dur=1.6)], action="Hanuman eats the sweet mango; reaction beat", visual="mitha phal")
# 13 Krishna to camera: the follow ask
shot(6, 0, "closeup", "dolly-in", [KR(x=0.0, view="front", expr="happy", arm="down", held="flute")], grow=1, petals=0.5,
     path=[dict(x=0, y=-345, z=2.7), dict(at=0.1, z=3.1, dur=2.4)], action="follow karo", visual="katha follow")
# 14 pull-out: both on the path, Hanuman's own patch now has a sprout (the return)
shot(7, 0, "wide", "pull-out", [HA(x=-0.55, view="three", facing=1, expr="happy"), KR(x=0.15, view="three", facing=-1, expr="happy", held="flute")],
     grow=1, petals=0.8, fireflies=True, sproutAnim=dict(**{"from": 0.5}, dur=1.5),
     path=[dict(x=-330, y=-290, z=1.15), dict(at=0.2, x=-250, y=-330, z=0.88, dur=2.4)], action="pull out; a sprout on Hanuman's patch", visual="comment")
# 15 Hanuman folds his hands: Jai Shri Krishna
shot(7, 3, "medium", "drift", [HA(x=-0.35, view="front", expr="happy", arm="pranam"), KR(x=0.4, view="three", facing=-1, expr="happy", held="flute")],
     grow=1, sprout=1, petals=1.0, fireflies=True, path=[dict(x=40, y=-290, z=1.6), dict(at=0.2, x=20, y=-290, z=1.75, dur=2.2)], action="jai shri krishna", visual="jai shri krishna")
# 16 the verse card
card_off = round(end_t - at(7, 5) + 0.75, 2)
shot(7, 5, "medium", "drift", [], place="verse", offset=card_off, action="Gita 2.47", visual="")
card_t = at(7, 5) + card_off
total = round(card_t + 5.2, 2)

# camera polish (reference-style): whip-pan on the big jumps, rack focus in the macros, warm/cool grade over everything
for i in (3, 7, 10, 15):
    shots[i]["wipe"] = "whip"
shots[10]["whipDir"] = "right"
shots[3]["rack"] = {"from": "bg", "at": 0.7, "dur": 0.9}
shots[7]["rack"] = {"from": "bg", "at": 0.5, "dur": 0.9}
P["shots"] = shots
P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #1 · कर्म का फल"
P["series"] = dict(CAST["series"], grade=dict(warm="#ffb25a", cool="#1f2f6b", coolAmt=0.3, bloom=0.28, shafts=0.07, dust=34, vignette=0.42))
P["characters"] = CAST["characters"]
P["script"].update(title="dharam.gita.gyan #1 · कर्म का फल", limit=40, wps=2.4,
    frame0="Bal Hanuman slumped by a bare patch of soil, chin on hand; Bal Krishna walks in with his flute. Problem: effort, but no fruit.",
    feeling="warmth", hookText="",
    ending="Pull-out: Hanuman's own bare patch has a tiny sprout. Verse card Gita 2.47.",
    drift="Source script ~103 words → 56. Added the bare patch (setup) and the sprout (return). Follow ask in the voice. Verse card has the source. Imagined story (Bal Krishna + Bal Hanuman).")
P["ideas"] = [dict(title="कर्म का फल", feeling="warmth", structure="problem → question → teaching → growth → verse", pain="everyone has worked hard and seen no result",
                   sendTo="a stressed friend, or माँ", hero="a child who is tired", twist="the sprout on his own patch", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2 if k in ("hook", "ending") else 1, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
P["hud"] = dict(loopAt=total + 5, verse=dict(title="भगवद्गीता · अध्याय 2 · श्लोक 47",
    lines=["कर्मण्येवाधिकारस्ते", "मा फलेषु कदाचन।", "मा कर्मफलहेतुर्भूर्मा", "ते सङ्गोऽस्त्वकर्मणि॥"],
    meaning="कर्म करना तुम्हारा अधिकार है, फल पर नहीं।", handle="@dharam.gita.gyan"),
    cards=[dict(lines=["मेहनत के बाद भी", "फल नहीं?"], accent="#ffd24a", stroke="#3a0d0a", size=84, y=420, **{"from": 0.15}, to=round(at(0, 4) - 0.2, 2)),
           dict(lines=["FOLLOW", "@dharam.gita.gyan"], accent="#ffd24a", stroke="#3a0d0a", size=84, y=420, **{"from": round(at(6, 3), 2)}, to=round(at(7, 0) - 0.15, 2)),
           dict(lines=["कमेंट करें:", "जय श्री कृष्ण"], accent="#ffd24a", stroke="#3a0d0a", size=84, y=420, **{"from": round(at(7, 0) + 0.1, 2)}, to=round(card_t - 0.2, 2))])
P["post"] = dict(
    title="मेहनत का फल नहीं मिले तो? गीता 2.47 · श्रीकृष्ण की सीख",
    caption=("मेहनत का फल नहीं मिले तो? गीता 2.47 · कर्म का फल | श्रीकृष्ण की सीख\n\n"
             "👇 कमेंट में लिखें: जय श्री कृष्ण 🙏\n\n"
             "बीज बोकर क्या उसी दिन आम खाते हैं? काम है बीज बोना और प्यार से सींचना, फल अपने समय पर आता है। 🌱🥭\n\n"
             "📖 भगवद्गीता 2.47\nकर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥\n"
             "अर्थ: कर्म करने पर ही तुम्हारा अधिकार है, उसके फलों पर कभी नहीं।\n\n"
             "🔔 ऐसी कथाएँ रोज़ पाने के लिए @dharam.gita.gyan को Follow करें, और उसे भेजें जो आज थका हुआ है।\n"
             "(यह एक काल्पनिक कथा है: बाल कृष्ण और बाल हनुमान की कल्पना।)\n\n"
             "#BhagavadGita #GitaGyan #ShriKrishna #BalHanuman #SanatanDharma #DharamGitaGyan #KarmaYoga"),
    description="कर्म का फल | गीता 2.47", hashtags="#BhagavadGita #GitaGyan #ShriKrishna #SanatanDharma #DharamGitaGyan #KarmaYoga",
    ask="कमेंट में लिखें: जय श्री कृष्ण", pinned="कौन-सा काम आज पूरे मन से करोगे? कमेंट में लिखो, और ऐसी कथाओं के लिए Follow करो 🙏", coverTime=round(at(0, 4), 2))
P["checks"] = {}; P["approvals"] = dict(script=True, sheets=False)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
vl = lufs(os.path.join(HERE, NAME + ".wav"))
def snd(sid, name, kind, t0, key, until="", under=10, **kw):
    m = SFX[key]; kw.setdefault("gain", max(-24, min(6, round(vl - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))))
    d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, t0), 2), "source": f"Freesound: {m['name']} by {m['username']}", "licence": "CC0",
         "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}; d.update(kw); return d
t_g = at(4, 0)
P["sounds"] = [
    snd("a_river", "River, gentle", "ambience", 0.0, "river", until=t_g - 0.5, under=24),
    snd("a_river2", "River, gentle (after the pause)", "ambience", t_g + 0.1, "river", until=card_t + 1.0, under=24),
    snd("a_birds", "Morning birds", "ambience", 0.0, "birds", until=t_g - 0.5, under=26),
    snd("a_birds2", "Morning birds (after the pause)", "ambience", t_g + 0.1, "birds", until=card_t + 1.0, under=26),
    snd("a_flute1", "Bansuri, soft", "music", 0.4, "flute", until=t_g - 0.45, under=22),
    snd("a_flute2", "Bansuri, soft (the sweet fruit)", "music", at(5, 7) + 0.15, "flute", until=total, under=20),
    snd("a_walk", "Krishna's bare steps", "cue", 0.05, "grass", until=2.6, under=14),
    snd("a_dig", "Soil patted over the seed", "cue", at(3, 0) + 0.7, "dig", until=at(3, 0) + 2.2, under=12),
    snd("a_pour", "Water poured on the seed", "cue", at(3, 4) + 0.1, "pour", until=at(3, 4) + 2.1, under=12),
    snd("a_grow", "Sparkle: it grows", "cue", at(5, 0) + 0.15, "chime", under=15),
    snd("a_bite", "A bite of the mango", "cue", at(5, 7) + 0.8, "bite", gain=-3),
    snd("a_sprout", "Sparkle: the sprout", "cue", at(7, 0) + 0.55, "chime", under=17),
    snd("a_bell", "Temple bell, verse card", "cue", card_t + 0.1, "bell", until=card_t + 5.2, under=17),
]
credits = ["# CREDITS · dharam.gita.gyan #1 · कर्म का फल", "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""]
credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
            "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Verse: Bhagavad Gita 2.47 (Gita Press text)."]
open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
