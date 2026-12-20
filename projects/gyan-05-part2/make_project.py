#!/usr/bin/env python3
"""Gyan #5 · Part 2 (Jawaab): the answer to "12vein floor par lift band!".

Answer: 3, Priya. Forcing the doors between floors risks a fall into the shaft (and the lift can move); the roof
hatch leads into a dark shaft with cables and a moving counterweight, only for rescue teams; the safe way: lifts are
not airtight, so there is air; press the alarm, talk on the intercom, stay calm and wait for rescue.
Nobody answered right in the comments, so this Part 2 dares the viewers to answer first next time (no shoutout).

Run:  python3 projects/gyan-05-part2/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-05-part2/make_project.py --voice espeak
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-05-part2"
G5 = json.load(open(os.path.join(ROOT, "projects", "gyan-05", "gyan-05.json")))

LINES = [
    ("NARRATOR", "Uncle ki suni? Darwaza khulte hi neeche khaali shaft, aur lift kabhi bhi hil sakti hai!",
     "अंकल की सुनी? दरवाज़ा खुलते ही नीचे ख़ाली शाफ़्ट, और लिफ़्ट कभी भी हिल सकती है!"),
    ("UNCLE", "Arre! Meri chappal neeche gir gayi!", "अरे! मेरी चप्पल नीचे गिर गई!"),
    ("NARRATOR", "Do floor ke beech se nikalne ki koshish mein log shaft mein gir sakte hain.",
     "दो फ़्लोर के बीच से निकलने की कोशिश में लोग शाफ़्ट में गिर सकते हैं।"),
    ("NARRATOR", "Rohan ki suni? Chhat par andhera, taar aur bhaari counterweight, yeh sirf rescue team ka kaam hai.",
     "रोहन की सुनी? छत पर अँधेरा, तार और भारी काउंटरवेट, ये सिर्फ़ रेस्क्यू टीम का काम है।"),
    ("NARRATOR", "Sahi jawaab: number teen. Priya ka.", "सही जवाब: नंबर तीन। प्रिया का।"),
    ("NARRATOR", "Lift airtight nahi hoti, hawa aati rehti hai. Alarm dabao, intercom par bolo, aur shaanti se ruko.",
     "लिफ़्ट एयरटाइट नहीं होती, हवा आती रहती है। अलार्म दबाओ, इंटरकॉम पर बोलो, और शांति से रुको।"),
    ("PRIYA", "Ghabrao mat, rescue aa rahi hai!", "घबराओ मत, रेस्क्यू आ रही है!"),
    ("NARRATOR", "Is baar kisi ne sahi jawaab nahi diya! Agli paheli mein sabse pehle tum jawaab dena!",
     "इस बार किसी ने सही जवाब नहीं दिया! अगली पहेली में सबसे पहले तुम जवाब देना!"),
    ("NARRATOR", "Aur Uncle? Wo abhi bhi apni chappal dhoondh rahe hain.", "और अंकल? वो अभी भी अपनी चप्पल ढूँढ रहे हैं।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "UNCLE": ["Algenib", ""], "PRIYA": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.92},
             "UNCLE": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "PRIYA": {"speaker": "B", "pitch": 0, "tempo": 0.92}},
    "style": "Aman tells the answer like a lively, confident quiz host; his line that starts with Arre is a shocked, whiny uncle "
             "who just dropped his slipper. Riya's line is a calm, reassuring young woman.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "UNCLE": ["hi+m1", 165, 30], "PRIYA": ["hi+f3", 172, 62]}
CAPTION = ("Lift beech mein phans jaaye toh kya karein? Jawaab yahan hai! 🛗⚠️\n\n"
           "❌ 1. Darwaza kheench kar koodna: neeche khaali shaft hai, aur lift kabhi bhi hil sakti hai.\n"
           "❌ 2. Chhat ke hatch se nikalna: andhera, taar aur bhaari counterweight, ye sirf rescue team ka kaam hai.\n"
           "✅ 3. Lift airtight nahi hoti! Alarm dabao, intercom par bolo, shaanti se baitho aur rescue ka intezaar karo.\n\n"
           "Is baar kisi ne sahi jawaab nahi diya 😮 Agli paheli mein sabse pehle tum jawaab dena!")


def main():
    p = {
        "id": "p_gyan05b", "name": "Gyan #5 · Part 2 (Jawaab)", "created": "2026-12-20T00:00:00Z",
        "series": G5["series"],
        "ideas": [{"title": "Answer to Gyan #5: force the doors, the roof hatch, or alarm + wait", "feeling": "laugh",
                   "structure": "wrong answers fail on screen → right answer → dare → tag", "pain": "everyone in a high-rise uses the lift",
                   "sendTo": "friends who use lifts daily", "hero": "Priya", "twist": "Uncle is still looking for his chappal", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #5 · Part 2 (Jawaab)", "limit": 45, "wps": 3.0,
                   "frame0": "In the stuck lift, Uncle has forced the doors: a concrete edge, a black drop, the cabin jolts",
                   "feeling": "laugh", "hookText": "", "ending": "Rescued at floor 12; Uncle peering into the gap for his chappal (callback), new end card, loop.",
                   "drift": "Same set and locked cast as Gyan #5. Nobody answered right: a dare card instead of a shoutout. No ad.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": i == len(LINES) - 1, "beatAfter": 0, "gap": ""}
                             for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": G5["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Lift mein phans gaye? Jawaab!", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 3. #gyan #liftsafety #shorts", "hashtags": "#gyan #liftsafety #survivaltips #highrise #reels",
                 "ask": "Ye video un doston ko bhejo jo roz lift use karte hain!", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    json.dump(p, open(tmp, "w"), ensure_ascii=False)
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_BATCH_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts")
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
    p = json.load(open(tmp))
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):  # index of the nth word in `line` that starts with `w`
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="lift", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="night",
                 lightOff=True, fanOff=True, heatmeter=True)
        s.update(kw)
        shots.append(s)

    # the lift: door seam (-1300), panel (900..1130, alarm 965,-430), fan grille (500,-2380), hatch (-1070,-2430)
    four = lambda e="scared", **o: [sc(c, **dict(dict(x=x, facing=f, expr=e), **o.get(c, {}))) for c, x, f in  # noqa: E731
                                    (("c_uncle", -1.9, -1), ("c_rohan", -0.7, -1), ("c_tum", 0.2, -1), ("c_priya", 1.0, -1))]
    hil = W(0, "hil")
    # 1 frame 0: Uncle has forced the doors: the camera goes from his hands to the gap
    shot(0, 0, "low", "drift", four("scared", c_uncle={"expr": "angry", "arm": "point"}), fgClear=True, doorGap=0.0,
         path=[dict(x=-1100, y=-520, z=1.4), dict(at=0.4, x=-1280, y=-540, z=1.15, dur=1.0)], action="Uncle forces the doors: the gap, the drop",
         visual="uncle suni darwaza khulte khaali shaft")
    # 2 the cabin lurches in the shaft
    shot(0, hil, "wide", "drift", [], place="shaft", path=[dict(x=0, y=-1100, z=0.65), dict(at=0.1, z=0.8, dur=2.0)], fx={"shake": 0.05, "punch": 0.05},
         heatmeter=False, action="the cabin lurches between floors", visual="lift hil sakti")
    # 3 Uncle: "my chappal fell!"
    shot(1, 0, "closeup", "drift", [sc("c_uncle", x=-1.9, facing=-1, expr="shocked", arm="head")], fgClear=True, doorGap=-5.0,
         path=[dict(x=-1000, y=-560, z=1.9), dict(at=0.2, z=2.1, dur=1.5)], action="Uncle: Arre!", visual="arre")
    # 4 the chappal tumbles into the dark shaft
    shot(1, W(1, "chappal"), "macro", "push-in", [], prop=dict(kind="gapfall", text="", noHand=True), action="chappal falls into the shaft",
         visual="chappal neeche gir")
    # 5 people fall between floors: the gap card
    shot(2, 0, "macro", "drift", [], prop=dict(kind="doorgap", text="", noHand=True), action="the gap between floors", visual="do floor beech shaft gir")
    # 6 Rohan's hatch: the camera tilts up to it, then the dark shaft roof
    shot(3, 0, "closeup", "drift", four("scared", c_rohan={"expr": "scared", "arm": "wave", "lookUpAt": 0.3}),
         path=[dict(x=-400, y=-620, z=1.8), dict(at=0.4, x=-1000, y=-2250, z=1.25, dur=0.9)], action="Rohan; up to the hatch", visual="rohan suni")
    shot(3, W(3, "Chhat"), "macro", "push-in", [], prop=dict(kind="shaftroof", text="", noHand=True), action="dark roof: cables, counterweight",
         visual="chhat andhera taar counterweight rescue")
    # 7 the answer: Priya
    teen = W(4, "teen")
    shot(4, teen, "reaction", "push-in", [sc("c_priya", x=1.0, facing=-1, expr="happy"), sc("c_tum", x=0.2, facing=1, expr="scared")], focus="c_priya",
         action="Priya calm; 3 gets the tick", visual="sahi jawaab teen priya")
    # 8 the air keeps coming in: up to the fan grille and the door seam, arrows flowing in
    shot(5, 0, "medium", "drift", four("neutral", **{k: {"lookUpAt": 0.2} for k in ("c_uncle", "c_rohan", "c_tum", "c_priya")}), airflow=True,
         path=[dict(x=0, y=-650, z=1.0), dict(at=0.2, x=-850, y=-1400, z=0.8, dur=1.0)], action="air flows in through the seams and grille",
         visual="lift airtight hawa aati")
    # 9 Priya's hand to the ALARM, intercom
    alm = W(5, "Alarm")
    shot(5, alm, "medium", "drift", [sc("c_priya", x=0.95, facing=1, expr="neutral", arm="point"), sc("c_tum", x=-0.2, facing=1, expr="neutral")], alarmOn=True,
         path=[dict(x=500, y=-620, z=1.35), dict(at=0.2, x=800, y=-520, z=1.6, dur=0.8)], action="alarm + intercom", visual="alarm dabao intercom bolo shaanti ruko")
    # 10 Priya: don't panic
    shot(6, 0, "closeup", "dolly-in", [sc("c_priya", x=1.0, facing=-1, expr="happy", arm="point")], focus="c_priya", alarmOn=True,
         action="Priya: ghabrao mat", visual="ghabrao mat rescue")
    # 11 rescued: lights back, display 12, doors open level, everyone walks out (Uncle stays)
    shot(7, 0, "wide", "drift", [sc("c_priya", x=-0.9, facing=-1, expr="happy", runTo=-1.2, runAt=1.0), sc("c_tum", x=-0.4, facing=-1, expr="happy", runTo=-1.4, runAt=1.4),
                                 sc("c_rohan", x=0.2, facing=-1, expr="happy", runTo=-1.6, runAt=1.8), sc("c_uncle", x=-1.9, facing=-1, expr="thinking")],
         lightOff=False, fanOff=False, heatmeter=False, floorText="12", fgClear=True, doorGap=0.3, doorsLevel=True,
         path=[dict(x=-500, y=-700, z=0.75), dict(at=0.5, x=-800, z=0.8, dur=2.5)], action="rescued: doors open level at 12, everyone out",
         visual="is baar kisi sahi jawaab agli paheli tum")
    # 12 punchline: Uncle alone, peering into the gap for his chappal
    shot(8, 0, "medium", "drift", [sc("c_uncle", x=-1.9, facing=-1, expr="thinking", arm="point")], lightOff=False, fanOff=False, heatmeter=False,
         floorText="12", fgClear=True, doorGap=-5.0, doorsLevel=True, path=[dict(x=-1100, y=-560, z=1.3), dict(at=0.2, x=-1150, z=1.45, dur=2.0)],
         action="Uncle still looking for his chappal", visual="aur uncle chappal dhoondh")
    last = len(words[8]) - 1
    card_off = round(end_t - at(8, last) + 0.6, 2)
    shot(8, last, "medium", "drift", [], place="mascot", offset=card_off, heatmeter=False, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=8, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(8, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    t_teen = at(4, teen)
    air = at(5, 0)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #5 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="LIFT SE SURAKSHIT BAAHAR NIKLO", **{"from": 0.0}),
        meter=dict(label="GHUTAN", keys=[[0, 85], [air, 85], [air + 2.5, 45], [at(7, 0), 20], [at(7, 0) + 2, 0], [loop_at - 0.01, 0], [loop_at, 85], [loop_at + 5, 85]]),
        options=[dict(n=1, text="DARWAZA KHOL KAR KOODO", at=0.0, mark=dict(at=round(at(2, W(2, "sakte")), 2), ok=False)),
                 dict(n=2, text="CHHAT KE HATCH SE NIKLO", at=0.0, mark=dict(at=round(at(3, W(3, "kaam")), 2), ok=False)),
                 dict(n=3, text="ALARM DABAO AUR RUKO", at=0.0, hi=[[t_teen, t_teen + 1.2]], mark=dict(at=round(t_teen, 2), ok=True))],
        cards=[dict(lines=["PART 2:", "JAWAAB"], accent="#7ee08a", **{"from": 0.0}, to=1.4, y=380, size=90),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": round(t_teen, 2)}, to=round(air, 2), y=380, size=90),
               dict(lines=["HAWA AATI", "REHTI HAI"], accent="#7ec8ff", **{"from": round(at(5, W(5, "hawa")), 2)}, to=round(at(5, alm), 2), y=380, size=86),
               dict(lines=["KISI NE SAHI JAWAAB", "NAHI DIYA!", "AGLI BAAR TUM?"], accent="#ffd23f", **{"from": round(at(7, 0), 2)}, to=round(at(8, 0), 2), y=380, size=64)],
    )
    p["sounds"] = sounds(at, W, end_t, at(8, last) + card_off)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t, card_t):
    """Real CC0 recordings from Freesound (sfx/sources.json, CREDITS.md). Gains from measured loudness."""
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        kw.setdefault("gain", round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    out = [
        snd("a_drone", "Low tension drone", "ambience", 0, "drone", until=at(7, 0), under=20),
        snd("a_thud", "The cabin lurches", "cue", at(0, W(0, "hil")) - 0.05, "thud", under=4),
        snd("a_bell", "Alarm pressed", "cue", at(5, W(5, "Alarm")) + 0.3, "bell", until=at(5, W(5, "Alarm")) + 2.0, under=12),
        snd("a_hum", "Lights back, the lift moves", "ambience", at(7, 0), "hum", until=card_t + 0.3, under=16),
        snd("a_stop", "Doors open at floor 12", "cue", at(7, 0) + 0.2, "stop", under=10),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #5 · Part 2 (Jawaab)", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
