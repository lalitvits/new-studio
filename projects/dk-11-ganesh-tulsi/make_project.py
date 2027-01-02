#!/usr/bin/env python3
"""dharam.gita.gyan #11 · गणेश जी को तुलसी क्यों नहीं चढ़ती? Builds dk-11-ganesh-tulsi.json from the voice + word clock. The picture is scene.js (3D, flying camera).

Run:  python3 fetch_sfx.py ; python3 voice_stage.py ; python3 make_project.py
Source: Brahma Vaivarta Purana, Ganapati Khanda (Tulsi's proposal, both curses, Shankhachuda, the boon); "दो विवाह" is the popular telling. See script.md.
"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "dk-11-ganesh-tulsi"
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
PIECES = [(0, 0, 4, 0.27, 1.72), (0, 4, 8, 2.03, 3.77), (1, 0, 5, 4.04, 5.90),
          (2, 0, 11, 6.33, 8.92), (3, 0, 5, 9.19, 10.49), (3, 5, 6, 10.80, 12.22),
          (4, 0, 3, 12.49, 13.35), (4, 3, 3, 13.68, 14.58),
          (5, 0, 7, 14.86, 16.28), (5, 7, 1, 16.50, 16.89), (5, 8, 2, 17.02, 17.51), (5, 10, 3, 17.68, 18.50), (6, 0, 6, 18.77, 19.80),
          (7, 0, 2, 20.09, 20.82), (7, 2, 4, 21.15, 22.49), (7, 6, 2, 22.82, 23.13), (7, 8, 2, 23.23, 23.88),
          (8, 0, 5, 24.15, 25.15), (8, 5, 2, 25.46, 25.93), (8, 7, 2, 26.04, 26.40),
          (9, 0, 7, 26.67, 28.42), (9, 7, 5, 28.76, 29.82),
          (10, 0, 4, 30.69, 31.80), (10, 4, 4, 31.99, 33.01), (11, 0, 3, 33.29, 34.06), (11, 3, 5, 34.33, 35.41),
          (12, 0, 3, 35.69, 36.49), (12, 3, 2, 36.76, 37.15), (12, 5, 3, 37.48, 38.09), (12, 8, 1, 38.35, 38.95), (12, 9, 2, 39.07, 39.76)]
for a in PIECES: spread(*a)
assert all(c["end"] > 0 for c in clock), "a word without a time"
P["voice"]["heard"] = [{"w": w.strip('"“”.,:;!?…।—'), "start": c["t"], "end": c["end"]} for (li, wi), c, w in zip(tokens, clock, [w for ws in words for w in ws])]
at = lambda line, word=0: clock[tokens.index((line, word))]["t"]  # noqa: E731
end_t = clock[-1]["end"]; card_t = round(clock[-1]["end"] + 0.6, 2); total = round(card_t + 4.6, 2)

shots = []
def shot(line, word, chars, action, visual, offset=0, place="world3d", move="follow", angle="medium"):
    shots.append(dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=round(offset, 2), place=place, angle=angle, move=move,
        chars=[dict(id=c, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0) for c in chars],
        prop=dict(kind="none", text=""), sign="", signX=-0.48, action=action, visual=visual, fg="", bg="", light="day"))
G, T, B, RI, SI = "c_ganesh", "c_tulsi", "c_bhakt", "c_riddhi", "c_siddhi"
shot(0, 0, [B, G], "she holds a tulsi sprig out to Ganesha ji", "tulsi, Ganesh ji")
shot(0, 2, [B], "the sprig glows, close", "tulsi pavitra")
shot(0, 9, [B, G], "the red mark flares on the leaf", "chadhana mana")
shot(1, 0, [G], "past the bell to Ganesha ji's face, then into a flame", "ansuna shrap")
shot(2, 0, [G], "over the Ganga at dawn to Ganesha ji in dhyan", "Ganga kinare, tapasya")
shot(3, 0, [T], "Devi Tulsi comes over the ghat, moved", "Devi Tulsi mohit")
shot(3, 5, [T, G], "a varmala in her hands", "vivah ka prastav")
shot(4, 0, [G], "his eyes open, gentle, palm raised", "kshama karen, brahmachari")
shot(5, 0, [T], "the varmala falls, the wind rises, she is angry", "krodh, shrap")
shot(5, 8, [G, T], "two garlands of light behind him", "ek nahin do vivah")
shot(6, 0, [G], "low, he is calm and firm", "Ganesh ji ne bhi shrap diya")
shot(7, 2, [T], "an asura's shadow passes on the water", "asur Shankhchud")
shot(7, 6, [T], "leaves spiral up round her, she becomes the plant", "paudha banogi")
shot(8, 0, [T], "her form of light joins her palms", "kshama mangi")
shot(8, 5, [G], "his face melts, the storm ends", "pighal gaye")
shot(9, 0, [G], "gold light on the plant, a shaligram beside it", "Vishnu ji ko priya")
shot(9, 7, [G, RI, SI], "wide: Riddhi and Siddhi behind Ganesha ji", "meri pooja mein nahin")
shot(10, 0, [B, G], "back in the mandir: she offers durva instead", "gusse mein liye faisle", offset=-0.2)
shot(11, 0, [B], "eyes closed, a deep breath", "gehri saans")
shot(12, 0, [B], "she lays the sprig at the tulsi pot", "aisi katha")
shot(12, 3, [G, B], "slow pull-back over the whole mandir", "follow, Ganpati Bappa Morya")
shot(12, 10, [], "source card", "", place="verse", offset=card_t - at(12, 10), move="drift")

GOLD = dict(warm="#ffd9a0", cool="#29456e", coolAmt=0.04, warmAmt=0.12, bloom=0.14, shafts=0.05, dust=10, vignette=0.3)
P["shots"] = shots; P["voice"]["audioDuration"] = total
P["name"] = "dharam.gita.gyan #11 · गणेश जी को तुलसी क्यों नहीं चढ़ती?"
P["series"] = dict(CAST["series"], grade=GOLD, world3d=f"projects/{NAME}/scene.js"); P["characters"] = CAST["characters"]
P["script"].update(title=P["name"], limit=55, wps=2.5, frame0="A devotee holds a tulsi sprig out to Ganesha ji's feet and stops, worried: a red mark glows on the leaf.",
    feeling="curiosity, awe, tenderness", hookText="", ending="Mandir glowing, source card, follow pill to the last frame.", drift="See script.md.")
P["ideas"] = [dict(title="गणेश जी को तुलसी क्यों नहीं चढ़ती", feeling="curiosity → awe → tenderness", structure="forbidden thing → flashback → two curses → boon → lesson", pain="nobody told us why", sendTo="माँ, घर की पूजा करने वाले", hero="Ganesha and Tulsi", twist="the holiest leaf is refused because of two curses", experiment=False)]
P["chosenIdea"] = 0
P["score"] = {k: dict(v=2, r="") for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]}
P["hud"] = dict(follow=dict(handle="@dharam.gita.gyan", **{"from": round(at(12, 3) - 0.1, 2)}, to=round(total, 2), tapAt=round(at(12, 4), 2), y=1480), loopAt=total + 5,
    verse=dict(title="ब्रह्मवैवर्त पुराण · गणपति खंड", lines=["गुस्से में लिए फ़ैसले", "हमेशा भारी पड़ते हैं"], meaning="गणेश जी और तुलसी जी की प्रचलित कथा।", handle="@dharam.gita.gyan"),
    cards=[dict(lines=["गणेश जी को तुलसी", "क्यों नहीं चढ़ती?"], accent="#ffd24a", stroke="#3a0d0a", size=92, lead=1.36, y=235, **{"from": -0.5}, to=round(at(1, 2) - 0.05, 2))])
TAGS = "#Ganesha #Tulsi #GaneshJi #SanatanDharma #DharamGitaGyan #HindiStories"
P["post"] = dict(title="गणेश जी को तुलसी क्यों नहीं चढ़ती?",
    caption=("गणेश जी की पूजा में तुलसी क्यों नहीं चढ़ाई जाती? 🌿🐘\n\n"
             "Comment में गणपति बप्पा मोरया 🙏 लिखें!\n\n"
             "प्रचलित कथा के अनुसार, तुलसी जी और गणेश जी ने क्रोध में एक दूसरे को श्राप दिया। इसलिए गणेश जी को तुलसी नहीं, दूर्वा चढ़ती है। गुस्से में लिए फ़ैसले हमेशा भारी पड़ते हैं।\n\n"
             "🌿 कई परंपराओं में भाद्रपद की गणेश चतुर्थी पर तुलसी चढ़ाई जाती है।\n\n"
             "📖 स्रोत: ब्रह्मवैवर्त पुराण, गणपति खंड; \"दो विवाह\" और तपस्या का दृश्य प्रचलित कथा से हैं।\n\n" + TAGS),
    description="ब्रह्मवैवर्त पुराण, गणपति खंड | गणेश जी और तुलसी जी", hashtags=TAGS, ask="Comment में गणपति बप्पा मोरया लिखें",
    pinned="आपके घर में गणेश जी को क्या चढ़ाते हैं, दूर्वा या मोदक? Comment करें 👇 (ऐसी और कथाओं के लिए Follow करें)", coverTime=0)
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
    IN, OUT = at(2, 0) - 0.2, at(10, 0) - 0.2; MALA = at(5, 0) - 0.05
    P["sounds"] = [
        snd("a_bell0", "Mandir bell: the hook", "cue", 0.0, "bell", until=2.0, under=13),
        snd("a_flute0", "Bansuri in the mandir", "music", 0.0, "flute", until=IN, under=20),
        snd("a_mark", "The red mark", "cue", at(0, 10) - 0.05, "drum", under=6),
        snd("a_fly1", "Past the bell", "cue", at(1, 0) - 0.15, "whoosh", under=20),
        snd("a_chimes", "Bell as the camera passes", "cue", at(1, 1), "bell", until=IN, under=18),
        snd("a_flame", "Through the flame", "cue", IN - 0.3, "whoosh", under=11),
        snd("a_river", "The Ganga", "ambience", IN, "river", until=OUT, under=22),
        snd("a_birds", "Birds at dawn", "ambience", IN, "birds", until=at(5, 0), under=23),
        snd("a_flute1", "Bansuri: tapasya", "music", IN + 0.1, "flute", until=at(5, 0) - 0.1, under=18),
        snd("a_ankle", "Her anklets", "cue", at(3, 0) - 0.05, "ankle", until=at(3, 5), under=15),
        snd("a_chime1", "The varmala", "cue", at(3, 8) - 0.1, "chime", until=at(4, 0) + 0.4, under=14),
        snd("a_fall", "The varmala falls", "cue", MALA + 0.42, "flowers", under=9),
        snd("a_wind", "Wind rises", "ambience", at(5, 1), "wind", until=at(8, 6), under=14),
        snd("a_thunder", "Thunder: her anger", "cue", at(5, 3) - 0.05, "thunder", until=at(5, 7) + 0.8, under=13),
        snd("a_two1", "First garland of light", "cue", at(5, 8), "chime", until=at(5, 10), under=12),
        snd("a_two2", "Second garland of light", "cue", at(5, 10) - 0.02, "bell", until=at(6, 1), under=11),
        snd("a_fly2", "Round to him", "cue", at(6, 0) - 0.2, "whoosh", under=19),
        snd("a_tabla", "Tabla under his answer", "music", at(6, 0), "tabla", until=at(7, 6), under=20),
        snd("a_rumble", "The shadow on the water", "cue", at(7, 2), "rumble", until=at(7, 6) + 0.2, under=12),
        snd("a_leaves", "Leaves spiral up", "cue", at(7, 6) - 0.25, "leaves", until=at(8, 0) + 0.2, under=11),
        snd("a_plant", "She becomes the plant", "cue", at(7, 8) + 0.1, "chime", under=8),
        snd("a_flute2", "Bansuri: forgiveness", "music", at(8, 0), "flute", until=OUT, under=17),
        snd("a_bless", "The blessing", "cue", at(9, 1) - 0.1, "chime", until=at(9, 6), under=13),
        snd("a_conch", "Conch: Vishnu ji", "cue", at(9, 1) + 0.1, "conch", until=at(9, 7), under=17),
        snd("a_bell1", "Riddhi and Siddhi", "cue", at(9, 7) + 0.1, "bell", until=OUT, under=16),
        snd("a_back", "Back through the flame", "cue", OUT - 0.25, "whoosh", under=11),
        snd("a_flute3", "Bansuri", "music", OUT + 0.1, "flute", until=card_t + 0.2, under=18),
        snd("a_flute4", "Bansuri under the card", "music", card_t - 0.1, "flute", until=total, under=9),
        snd("a_birds2", "Morning birds", "ambience", OUT, "birds", until=total, under=26),
        snd("a_breath", "A deep breath", "cue", at(11, 5) - 0.1, "breath", under=9),
        snd("a_fly3", "To the tulsi pot", "cue", at(12, 0) - 0.3, "whoosh", under=20),
        snd("a_bell2", "Mandir bell: Morya", "cue", at(12, 8), "bell", until=card_t + 2.2, under=13)]
    credits = ["# CREDITS · " + P["name"], "", "Sound effects and music (all CC0 1.0, public domain), from Freesound:", ""] + [f"- {m['name']} by {m['username']}: {m['url']}" for m in SFX.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py).",
                "Font: Noto Sans Devanagari (SIL Open Font License 1.1).", "Story: Brahma Vaivarta Purana, Ganapati Khanda, and the popular telling."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
open(os.path.join(HERE, "caption.txt"), "w").write(P["post"]["caption"] + "\n")
json.dump(P, open(os.path.join(HERE, NAME + ".json"), "w"), indent=1, ensure_ascii=False)
print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total}s, {len(P['sounds'])} sounds")
