#!/usr/bin/env python3
"""dharam.gita.gyan #12 · श्रीराम की एक अंगूठी, पाताल में हज़ारों कैसे? Builds dk-12-ram-anguthi.json from the voice + word clock. The picture is scene.js (3D, flying camera).

Run:  python3 fetch_sfx.py ; python3 voice_stage.py ; python3 make_project.py
Source: a folk tale of the Ramayana tradition (not in Valmiki). See script.md. No end card (creator, 2 Jan 2027): follow and comment are asked once, in the middle.
"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-12-ram-anguthi"
P = json.load(open(os.path.join(HERE, NAME + ".json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))
SFXP = os.path.join(HERE, "sfx", "sources.json"); SFX = json.load(open(SFXP)) if os.path.exists(SFXP) else {}
words = [l["text"].split() for l in P["script"]["lines"]]
tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
clock = P["voice"]["clock"] = [{"t": 0, "end": 0} for _ in tokens]
A0, C0, C1 = 34.09, 49.42, 51.63  # voice_stage.py moved the comment line [C0, C1] to A0
def moved(t): return t if t < A0 else t - C0 + A0 if t >= C0 else t + C1 - C0
def spread(line, first, n, t0, t1):  # words spread by length inside one stretch of speech (between two pauses)
    t0, t1 = moved(t0), moved(t1); i0 = tokens.index((line, first)); ws = words[line][first:first + n]; assert len(ws) == n, (line, first, ws); tot = sum(len(w) + 1 for w in ws); t = t0
    for k, w in enumerate(ws):
        d = (t1 - t0) * (len(w) + 1) / tot; clock[i0 + k]["t"] = round(t, 3); clock[i0 + k]["end"] = round(t + d * 0.9, 3); t += d
# (line, first word, words, start, end) of speech between pauses (silencedetect -32 dB, 0.1 s) in the recorded order; which words sit in which piece: Whisper (workflow "Word clock").
PIECES = [(0, 0, 2, 0.26, 1.07), (0, 2, 3, 1.35, 2.51), (0, 5, 2, 2.61, 3.16), (0, 7, 3, 3.57, 4.45), (0, 10, 3, 4.71, 6.02), (0, 13, 1, 6.19, 6.74),
          (1, 0, 3, 7.00, 7.94), (1, 3, 4, 8.17, 9.25), (2, 0, 3, 9.53, 10.24), (2, 3, 10, 10.47, 12.56),
          (3, 0, 4, 12.83, 14.17), (3, 4, 6, 14.28, 15.14), (3, 10, 6, 15.39, 16.86), (4, 0, 3, 17.12, 17.95), (4, 3, 3, 18.20, 19.66), (4, 6, 5, 19.77, 20.66),
          (5, 0, 2, 20.95, 21.55), (5, 2, 3, 21.79, 22.69), (5, 5, 5, 22.93, 23.98), (6, 0, 4, 24.24, 25.80), (6, 4, 3, 26.04, 26.82),
          (7, 0, 2, 27.10, 28.15), (7, 2, 2, 28.35, 28.77), (8, 0, 2, 29.03, 29.76), (8, 2, 2, 29.93, 30.29), (8, 4, 1, 30.59, 30.95), (8, 5, 2, 31.06, 31.54),
          (9, 0, 3, 31.81, 32.94), (9, 3, 4, 33.23, 33.96), (10, 0, 3, 49.56, 50.31), (10, 3, 3, 50.60, 51.53),
          (11, 0, 1, 34.22, 34.56), (11, 1, 5, 34.67, 36.00), (11, 6, 3, 36.48, 37.39), (11, 9, 1, 37.66, 37.95), (11, 10, 4, 38.06, 39.49), (11, 14, 2, 39.59, 39.90),
          (12, 0, 1, 40.07, 40.24), (12, 1, 2, 40.37, 41.04), (12, 3, 2, 41.35, 42.01), (12, 5, 4, 42.16, 43.15),
          (13, 0, 3, 44.18, 45.13), (13, 3, 3, 45.43, 46.18), (14, 0, 4, 46.47, 47.28), (14, 4, 2, 47.58, 48.06), (14, 6, 4, 48.18, 49.28)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
assert all(a["t"] < b["t"] for a, b in zip(clock, clock[1:])), "clock not in order"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।—'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; total = round(end_t + 1.3, 2)

shots = []
def shot(line, word, chars, action, visual, offset=0, move="follow", angle="medium"):
    shots.append(dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=round(offset, 2), place="world3d", angle=angle, move=move,
        chars=[dict(id=c, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0) for c in chars],
        prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual=visual, fg="", bg="", light="day"))
H, RA, Y, V = "c_hanuman", "c_ram", "c_yam", "c_vasuki"
shot(0, 0, [H], "one ring on his palm, stunned: thousands of the same behind him", "ek anguthi, patal")
shot(0, 2, [H], "dive to the ring on his palm", "ek anguthi")
shot(0, 9, [], "up the whole mountain of rings", "hazaron anguthiyon ka pahad")
shot(1, 0, [], "macro along the seals: Ram, Ram, Ram", "har anguthi Shri Ram ki")
shot(2, 0, [RA], "the palace at sunset, Shri Ram by the jharokha", "lok katha, samay")
shot(3, 0, [Y, H], "over Yamraj's shoulder at the gate", "Yamraj aa hi nahin pa rahe")
shot(3, 10, [H], "Hanuman ji at the gate with his gada", "dwar par Hanuman ji")
shot(4, 0, [RA], "his knowing smile, the ring in his hand", "jaan-boojhkar apni anguthi")
shot(4, 7, [RA], "the ring falls into the crack, the camera after it", "darar mein gira di")
shot(5, 0, [H], "he shrinks beside the crack and leaps in", "nanha roop")
shot(5, 5, [H], "down the throat of rock behind the ring", "use lane patal")
shot(6, 0, [H], "along the coils", "wahan")
shot(6, 1, [V, H], "the five hoods rise over him", "Nagraj Vasuki, pahad dikhaya")
shot(7, 0, [V, H], "Vasuki speaks, kind", "apni anguthi chun lo")
shot(8, 0, [H], "his face, two rings rise side by side", "chaunk gaye, sab ek jaisi")
shot(9, 0, [H, V], "calm push; follow and comment", "raaz, follow, comment")
shot(11, 0, [V], "Vasuki tells the secret, the wheel of ages lights up", "har kalp mein")
shot(11, 6, [H], "in every light the same ring falls, the same Hanuman ji arrives", "anguthi girti hai, tum aate ho")
shot(12, 0, [V, H], "down from the wheel to both", "jab tak lautoge")
shot(12, 3, [H], "slow push to his eyes, then silence", "leela poori")
shot(13, 0, [H], "the wheel turns on above the mountain", "samay ka chakra")
shot(14, 0, [H], "he lets the ring go back to the mountain", "jo badal raha hai", offset=-0.1)
shot(14, 6, [H, V], "palms joined, slow pull-back over the gold", "prem se sweekar karo")

GOLD = dict(warm="#ffd9a0", cool="#29456e", coolAmt=0.04, warmAmt=0.1, bloom=0.12, shafts=0.04, dust=8, vignette=0.28)
P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #12 · श्रीराम की एक अंगूठी, पाताल में हज़ारों कैसे?"
P["series"] = dict(CAST["series"], grade=GOLD, world3d=f"projects/{NAME}/scene.js"); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=58, wps=2.5, frame0="Hanuman ji in Patal lok holds one ring on his palm, stunned: behind him a mountain of thousands of the same ring.",
    feeling="wonder, twist, calm acceptance", hookText="", ending="He gives the ring back to the mountain, palms joined; the cavern in gold. No card.", drift="See script.md.")
P["ideas"] = [dict(title="श्रीराम की एक अंगूठी, पाताल में हज़ारों कैसे?", feeling="wonder → twist → acceptance", structure="impossible thing → flashback → dive → secret → lesson", pain="we hold on to what has to pass", sendTo="जो किसी बदलाव से गुज़र रहा हो", hero="Hanuman ji", twist="the ring falls in every kalpa", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
FOL = at(9, 4)
P["hud"] = dict(followMid=dict(handle="@dharam.gita.gyan", **{"from": round(at(9, 0) + 0.1, 2)}, to=round(at(11, 5), 2), tapAt=round(FOL, 2), y=1480,
        comment=dict(at=round(at(10, 0) - 0.1, 2), text="जय श्री राम", typeAt=round(at(10, 3), 2))), loopAt=total + 5,
    cards=[dict(lines=["श्रीराम की एक अंगूठी…", "पाताल में हज़ारों कैसे?"], accent="#ffd24a", stroke="#3a0d0a", size=84, lead=1.36, y=235, **{"from": -0.5}, to=round(at(0, 9) - 0.15, 2))])
TAGS = "#Hanuman #JaiShriRam #Ramayan #SanatanDharma #DharamGitaGyan #HindiStories"
P["post"] = dict(title="श्रीराम की एक अंगूठी, पाताल में हज़ारों कैसे?",
    caption=("हनुमान जी को पाताल में श्रीराम की हज़ारों अंगूठियाँ क्यों मिलीं? 💍🙏\n\n"
             "Comment में जय श्री राम 🙏 लिखें!\n\n"
             "लोककथा है कि हर कल्प में श्रीराम आते हैं, उनकी अंगूठी गिरती है और हनुमान जी उसे ढूँढने पाताल आते हैं। समय का चक्र कभी नहीं रुकता, इसलिए जो बदल रहा है उसे प्रेम से स्वीकार करो।\n\n"
             "📖 स्रोत: रामायण परंपरा की लोककथा; यह कई रूपों में सुनाई जाती है और वाल्मीकि रामायण में नहीं मिलती।\n\n" + TAGS),
    description="रामायण परंपरा की लोककथा | हनुमान जी और श्रीराम की अंगूठी", hashtags=TAGS, ask="Comment में जय श्री राम लिखें",
    pinned="क्या आपने यह कथा पहले सुनी थी? आपके घर में इसे कैसे सुनाया जाता है? Comment करें 👇 (ऐसी और कथाओं के लिए Follow करें)", coverTime=0)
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
    AY, GA, PA2, DIVE, PAT = at(2, 0) - 0.15, at(3, 0) - 0.12, at(4, 0) - 0.12, at(5, 5) - 0.05, at(5, 8) + 0.15; SIL = at(12, 8) + 0.45
    P["sounds"] = [
        snd("a_chime0", "The ring on his palm", "cue", 0.0, "shimmer", until=1.6, under=13),
        snd("a_cave0", "Patal lok: drips in the cavern", "ambience", 0.0, "cave", until=AY, under=20),
        snd("a_flute0", "Bansuri, far away", "music", 0.0, "flute", until=AY, under=21),
        snd("a_fly0", "Dive to the ring", "cue", at(0, 2) - 0.25, "whoosh", under=19),
        snd("a_rum0", "The mountain", "cue", at(0, 9) - 0.1, "rumble", until=at(1, 0), under=14),
        snd("a_coin0", "Thousands of rings", "cue", at(0, 10), "coins", until=at(1, 0), under=14),
        snd("a_drum0", "Pahad", "cue", at(0, 13) - 0.02, "drum", under=7),
        snd("a_bell0", "Shri Ram's name", "cue", at(1, 3) - 0.05, "bell", until=AY + 0.6, under=13),
        snd("a_light1", "Through the light of a seal", "cue", AY - 0.25, "whoosh", under=13),
        snd("a_birds", "Evening birds over Ayodhya", "ambience", AY, "birds", until=DIVE, under=22),
        snd("a_flute1", "Bansuri in the palace", "music", AY, "flute", until=GA, under=17),
        snd("a_fly1", "To the gate", "cue", GA - 0.2, "whoosh", under=16),
        snd("a_tabla", "Tabla at the gate", "music", GA, "tabla", until=PA2, under=20),
        snd("a_drum1", "Yamraj stops", "cue", at(3, 4) - 0.05, "drum", under=11),
        snd("a_gada", "Gada on the stone", "cue", at(3, 12) - 0.02, "drum", under=8),
        snd("a_flute2", "Bansuri: he knows", "music", PA2, "flute", until=at(4, 7), under=18),
        snd("a_ring", "The ring falls into the crack", "cue", at(4, 9) + 0.42, "ring", under=8),
        snd("a_crack", "Stone", "cue", at(4, 7) - 0.05, "crack", until=at(4, 9), under=16),
        snd("a_small", "He grows tiny", "cue", at(5, 2) - 0.05, "shimmer", until=DIVE + 0.3, under=12),
        snd("a_dive", "Down the crack", "cue", DIVE - 0.15, "fall", until=PAT + 0.5, under=10),
        snd("a_wind", "Wind in the throat of rock", "ambience", DIVE, "wind", until=PAT + 0.3, under=16),
        snd("a_out", "Out into the cavern", "cue", PAT - 0.1, "drum", under=9),
        snd("a_cave1", "Patal lok", "ambience", PAT, "cave", until=total, under=20),
        snd("a_rum1", "Vasuki rises", "cue", at(6, 1), "rumble", until=at(7, 0), under=14),
        snd("a_bell1", "The nagmani", "cue", at(6, 2) - 0.05, "bell", until=at(7, 1), under=15),
        snd("a_ring1", "One ring rises", "cue", at(8, 4) - 0.1, "shimmer", until=at(9, 0), under=14),
        snd("a_ring2", "The same again", "cue", at(8, 6) - 0.05, "ring", under=13),
        snd("a_flute3", "Bansuri: the secret waits", "music", at(9, 0), "flute", until=at(11, 0) + 0.2, under=18),
        snd("a_tap", "Follow", "cue", FOL + 0.17, "chime", until=FOL + 1.0, under=13),
        snd("a_bell2", "Jai Shri Ram", "cue", at(10, 3) - 0.02, "bell", until=at(11, 1), under=12),
        snd("a_wheel", "The wheel of ages", "cue", at(11, 1) - 0.1, "shimmer", until=at(11, 6), under=11),
        snd("a_rum2", "It turns", "cue", at(11, 1), "rumble", until=at(12, 0), under=17),
        snd("a_ring3", "In every kalpa the ring falls", "cue", at(11, 7), "ring", under=13),
        snd("a_conch", "Conch: his leela", "cue", at(12, 3), "conch", until=SIL, under=17),
        snd("a_flute4", "Bansuri after the silence", "music", at(13, 0) - 0.05, "flute", until=total, under=15),
        snd("a_wheel2", "The wheel turns on", "cue", at(13, 2) - 0.1, "chime", until=at(13, 5), under=14),
        snd("a_give", "The ring goes back", "cue", at(14, 5) + 0.35, "ring", under=14),
        snd("a_bell3", "Palms joined", "cue", at(14, 8) - 0.05, "bell", until=total, under=12)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: a folk tale of the Ramayana tradition, told in several versions."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
for i, ws in enumerate(words): print(i, " ".join(f"{k}:{w}@{at(i, k):.2f}" for k, w in enumerate(ws)))
