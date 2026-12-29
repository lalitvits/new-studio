#!/usr/bin/env python3
"""dharam.gita.gyan #10 · महादेव मज़दूर क्यों बने? Builds dk-10-vanthi-mazdoor.json from the voice + word clock. The picture is scene.js (3D, one flying camera).

Run:  python3 fetch_sfx.py ; python3 voice_stage.py ; python3 make_project.py
Source: Halasya Mahatmya / Tiruvilaiyadal Puranam, leela 61 (Pittukku Mann Sumantha Padalam).
"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-10-vanthi-mazdoor"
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
# Speech between pauses (silencedetect -32 dB, 0.1 s); every piece was transcribed on its own, so its words are known.
PIECES = [(0, 0, 4, 0.27, 1.84), (0, 4, 2, 1.97, 2.38), (0, 6, 2, 2.49, 3.12), (0, 8, 1, 3.42, 3.58), (0, 9, 5, 3.73, 5.26),
          (1, 0, 1, 5.51, 5.87), (1, 1, 3, 6.01, 6.65), (1, 4, 3, 6.97, 7.98), (1, 7, 2, 8.14, 8.68),
          (2, 0, 4, 8.97, 10.16), (2, 4, 4, 10.48, 11.55), (2, 8, 3, 11.77, 12.43), (2, 11, 4, 12.53, 13.73),
          (3, 0, 3, 14.00, 15.19), (3, 3, 2, 15.31, 15.89), (3, 5, 4, 16.20, 17.68),
          (4, 0, 4, 17.93, 19.06), (5, 0, 1, 19.33, 19.70), (5, 1, 1, 20.04, 20.27), (5, 2, 3, 20.38, 21.20), (5, 5, 2, 21.52, 21.98), (5, 7, 3, 22.11, 22.86),
          (6, 0, 2, 23.12, 24.03), (6, 2, 1, 24.34, 24.86), (6, 3, 6, 25.17, 26.59),
          (7, 0, 6, 26.86, 28.39), (7, 6, 3, 28.76, 29.63), (7, 9, 1, 29.80, 30.27), (7, 10, 3, 30.44, 31.16),
          (8, 0, 2, 31.43, 32.18), (8, 2, 1, 32.33, 32.59), (8, 3, 1, 32.70, 33.07), (8, 4, 2, 33.12, 33.47), (8, 6, 1, 33.80, 34.13), (8, 7, 2, 34.26, 34.66), (8, 9, 3, 34.98, 35.89),
          (9, 0, 2, 36.76, 37.67), (9, 2, 3, 38.02, 39.37), (10, 0, 1, 39.67, 40.15), (10, 1, 4, 40.29, 41.16),
          (11, 0, 1, 41.43, 41.65), (11, 1, 1, 41.80, 42.10), (11, 2, 1, 42.23, 42.53), (11, 3, 7, 42.92, 44.86),
          (12, 0, 4, 45.13, 46.44), (12, 4, 3, 46.54, 47.22), (13, 0, 3, 47.48, 48.37), (13, 3, 2, 48.66, 49.10), (13, 5, 3, 49.41, 50.10), (13, 8, 3, 50.40, 51.45)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।—'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; card_t = round(end_t + 0.45, 2); total = round(card_t + 5.0, 2)

shots = []
def shot(line, word, chars, action, visual, offset=0, place="world3d", move="follow", angle="medium"):
    shots.append(dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=round(offset, 2), place=place, angle=angle, move=move,
        chars=[dict(id=c, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0) for c in chars],
        prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual=visual, fg="", bg="", light="day"))
S, V, R, A = "c_shramik", "c_shiv", "c_raja", "c_vanthi"
shot(0, 0, [S, R], "the king raises the cane over the smiling labourer", "raja, mazdoor, chhadi")
shot(0, 9, [R], "after the flash the king holds his own back", "chot raja ko lagi")
shot(1, 0, [R], "all along the bank the people hold their backs", "poori praja")
shot(1, 4, [S], "the labourer smiles calmly", "wo mazdoor kaun")
shot(2, 0, [], "over the flood towards the temples, then the breach", "Madurai, baadh")
shot(2, 4, [R], "the king gives the order", "raja ka hukm")
shot(2, 8, [R], "a line of men with baskets of earth", "har ghar se ek aadmi, baandh")
shot(3, 0, [A], "Vanthi amma alone at her hut", "boodhi Vanthi amma")
shot(3, 5, [A], "tears, joined palms before her little shivling", "rokar Mahadev ko pukara")
shot(4, 0, [S, A], "a labourer comes down from the bank", "ek mazdoor aaya")
shot(5, 2, [S, A], "the pittu on its leaf, then both", "prasad, mitti")
shot(6, 0, [S], "he eats with joy", "prasad khaya")
shot(6, 2, [S], "he dances on the bank, then sleeps on it", "naacha, so gaya")
shot(7, 0, [S, R], "the king strikes; the camera is thrown back; everybody bends", "chhadi, sabki peeth")
shot(8, 0, [S], "one basket of earth into the breach, the flood is still", "ek tokri mitti, baadh tham gayi")
shot(8, 9, [S], "he is gone in blue and gold light; the empty basket turns", "gayab")
shot(9, 0, [V], "up the light: the trishul, then Mahadev", "khud Mahadev the")
shot(10, 0, [R, V], "the king falls to his knees", "raja ghutnon par")
shot(11, 0, [A, V], "Amma with the glowing leaf; Mahadev and the labourer are one", "bhakti sachchi, mazdoor")
shot(12, 0, [A], "a young man carries Amma's basket", "akele buzurg ka haath")
shot(13, 0, [A, R, V], "the golden bank, Mahadev over the temples", "katha, follow, Har Har Mahadev")
shot(13, 10, [], "source card", "", place="verse", offset=card_t - at(13, 10), move="drift")

GOLD = dict(warm="#ffd9a0", cool="#29456e", coolAmt=0.04, warmAmt=0.12, bloom=0.14, shafts=0.05, dust=10, vignette=0.3)
P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #10 · महादेव मज़दूर क्यों बने?"
P["series"] = dict(CAST["series"], grade=GOLD, world3d=f"projects/{NAME}/scene.js"); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=60, wps=2.5, frame0="On the flooded Vaigai's mud bank the king on his horse raises a cane over a smiling labourer with a basket of earth.",
    feeling="shock, tenderness, awe, tears", hookText="", ending="Golden bank, Mahadev over the temples, source card, follow pill to the last frame.", drift="See script.md.")
P["ideas"] = [dict(title="महादेव मज़दूर क्यों बने", feeling="shock → tenderness → awe", structure="twist first → flashback → twist again → reveal → lesson", pain="old and alone, with nobody to help", sendTo="माँ, दादी, a Shiv bhakt", hero="Mahadev as a labourer", twist="one blow is felt by everybody", experiment=True)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}; P["score"]["length"]["v"] = 1
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(at(13, 3) - 0.1, 2)}, to=round(total, 2), tapAt=round(at(13, 4), 2), y=1480), loopAt=total + 5,
    verse=dict(title="हालास्य माहात्म्य · लीला 61", lines=["सच्ची भक्ति के आगे", "भगवान भी झुकते हैं"], meaning="तिरुविळैयाडल पुराणम् में वर्णित, मदुरै की कथा।", handle="@dharam.gita.gyan"),
    cards=[dict(lines=["मज़दूर को छड़ी मारी,", "दर्द पूरे शहर को हुआ!"], accent="#ffd24a", stroke="#3a0d0a", size=92, lead=1.36, y=235, **{"from": -0.5}, to=round(at(1, 4) - 0.1, 2))])
TAGS = "#Mahadev #Shiva #Madurai #SanatanDharma #DharamGitaGyan #HindiStories"
P["post"] = dict(title="महादेव मज़दूर क्यों बने? मदुरै की वंती अम्मा की कथा",
    caption=("महादेव मज़दूर क्यों बने? मदुरै की वंती अम्मा की कथा\n\n"
             "Comment में हर हर महादेव 🙏 लिखें!\n\n"
             "भक्ति सच्ची हो, तो महादेव मज़दूर भी बन जाते हैं। आज किसी अकेले बुज़ुर्ग का हाथ बँटाओ।\n\n"
             "📖 स्रोत: हालास्य माहात्म्य (तिरुविळैयाडल पुराणम्), लीला 61। राजा का घोड़ा और मज़दूर का नाच चित्रण के लिए हैं।\n\n" + TAGS),
    description="हालास्य माहात्म्य, लीला 61 | महादेव और वंती अम्मा", hashtags=TAGS, ask="Comment में हर हर महादेव लिखें",
    pinned="आज आप किस बुज़ुर्ग का हाथ बँटाएँगे? Comment करें 👇 (ऐसी और कथाओं के लिए Follow करें)", coverTime=0)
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
    hit1, hit2, gone = at(0, 7) + 0.05, at(7, 5) + 0.02, at(8, 11)
    P["sounds"] = [
        snd("a_rain", "Rain on the bank", "ambience", 0.0, "rain", until=at(8, 7), under=19),
        snd("a_flood", "The Vaigai in flood", "ambience", 0.0, "flood", until=at(3, 0), under=20),
        snd("a_flood2", "The Vaigai behind the bank", "ambience", at(6, 2), "flood", until=at(8, 8), under=21),
        snd("a_thunder", "Thunder", "cue", 0.0, "thunder", until=2.4, under=15),
        snd("a_neigh", "The horse", "cue", 0.55, "neigh", under=20),
        snd("a_sw1", "The cane falls", "cue", hit1 - 0.2, "swish", under=9),
        snd("a_hit1", "The blow", "cue", hit1, "hit", gain=5),
        snd("a_fly1", "Along the bank", "cue", at(1, 0) - 0.05, "whoosh", under=20),
        snd("a_fly2", "Back to his smile", "cue", at(1, 4) - 0.1, "whoosh", under=20),
        snd("a_tabla", "Tabla under the order", "music", at(2, 0), "tabla", until=at(3, 0), under=20),
        snd("a_fly3", "Over the flood", "cue", at(2, 0), "whoosh", under=19),
        snd("a_steps", "Men on the bank", "cue", at(2, 8), "steps", until=at(3, 0), under=20),
        snd("a_flute1", "Bansuri: Amma alone", "music", at(3, 0), "flute", until=at(6, 0), under=19),
        snd("a_bell", "Temple bell: she calls Mahadev", "cue", at(3, 6), "bell", until=at(5, 0), under=17),
        snd("a_steps2", "He comes down the bank", "cue", at(4, 1), "steps", until=at(5, 0), under=19),
        snd("a_tabla2", "Tabla: he dances", "music", at(6, 0), "tabla", until=at(6, 7), under=15),
        snd("a_ankle", "Little bells", "cue", at(6, 2), "ankle", until=at(6, 6), under=16),
        snd("a_neigh2", "The king's horse", "cue", at(7, 0) + 0.1, "neigh", under=18),
        snd("a_thunder2", "Thunder", "cue", at(7, 0), "thunder", until=at(7, 0) + 2.2, under=17),
        snd("a_sw2", "The cane falls again", "cue", hit2 - 0.2, "swish", under=9),
        snd("a_hit2", "The blow", "cue", hit2, "hit", gain=5),
        snd("a_rumble", "It runs through everybody", "cue", hit2 + 0.1, "rumble", until=at(8, 0), under=16),
        snd("a_mud", "The basket of earth", "cue", at(8, 4) + 0.1, "mud", under=4),
        snd("a_chime", "He is gone", "cue", gone, "chime", gain=2),
        snd("a_light", "The blue and gold light", "cue", gone - 0.25, "whoosh", under=9),
        snd("a_conch", "Conch: Mahadev", "cue", at(9, 1) + 0.35, "conch", until=at(10, 1), under=11),
        snd("a_bell2", "Temple bell: Mahadev", "cue", at(9, 3), "bell", until=at(10, 3), under=14),
        snd("a_knees", "He falls to his knees", "cue", at(10, 3), "mud", until=at(10, 3) + 0.5, under=16),
        snd("a_flute", "Bansuri", "music", at(10, 0), "flute", until=total, under=18),
        snd("a_birds", "Birds after the rain", "ambience", at(10, 0), "birds", until=total, under=26),
        snd("a_river", "The calm river", "ambience", at(8, 8), "river", until=total, under=27),
        snd("a_bell3", "Temple bell: Har Har Mahadev", "cue", at(13, 10), "bell", until=card_t + 2.4, under=15)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: Halasya Mahatmya / Tiruvilaiyadal Puranam, leela 61."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
