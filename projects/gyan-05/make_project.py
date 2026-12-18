#!/usr/bin/env python3
"""Gyan #5 · 12vein floor par lift band! (Survival Paheli).

Answer (for Part 2): 3, Priya. Forcing the doors open while the cabin is between floors risks a fall into the shaft
(or the lift moving); climbing out through the roof hatch into the shaft is very dangerous and only for rescue
teams; the safe way is: press the alarm and the intercom, stay calm, wait for rescue. Lifts are not airtight, so
there is enough air while you wait.

Run:  python3 projects/gyan-05/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-05/make_project.py --voice espeak
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-05"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))  # Tum, Rohan (locked) + Uncle, Priya (new, locked)

LINES = [
    ("NARRATOR", "Tum apni building ki lift mein ja rahe the ki achanak 12vein aur 13vein floor ke beech ek zor ka jhatka laga aur lift ruk gayi!",
     "तुम अपनी बिल्डिंग की लिफ़्ट में जा रहे थे कि अचानक बारहवें और तेरहवें फ़्लोर के बीच एक ज़ोर का झटका लगा और लिफ़्ट रुक गई!"),
    ("NARRATOR", "Light aur fan band ho chuke hain, phone mein network nahi hai, aur andar garmi aur ghutan tezi se badh rahi hai!",
     "लाइट और फ़ैन बंद हो चुके हैं, फ़ोन में नेटवर्क नहीं है, और अंदर गर्मी और घुटन तेज़ी से बढ़ रही है!"),
    ("UNCLE", "Bhai, milkar lift ka darwaza zor se kheench kar kholo! Agar 12vein floor ka gap dikh raha hai toh kood kar baahar nikal jaate hain!",
     "भाई, मिलकर लिफ़्ट का दरवाज़ा ज़ोर से खींच कर खोलो! अगर बारहवें फ़्लोर का गैप दिख रहा है तो कूद कर बाहर निकल जाते हैं!"),
    ("ROHAN", "Nahi! Movies mein dekha hai na? Upar ceiling ka hatch kholo, lift ki chhat par chadho aur shaft se baahar nikal jaate hain!",
     "नहीं! मूवीज़ में देखा है ना? ऊपर सीलिंग का हैच खोलो, लिफ़्ट की छत पर चढ़ो और शाफ़्ट से बाहर निकल जाते हैं!"),
    ("PRIYA", "Paagal ho kya! Kisi bhi cheez ko mat chhedo, bas emergency alarm aur intercom button dabao, shaanti se baitho aur rescue team ka intezaar karo!",
     "पागल हो क्या! किसी भी चीज़ को मत छेड़ो, बस इमरजेंसी अलार्म और इंटरकॉम बटन दबाओ, शांति से बैठो और रेस्क्यू टीम का इंतज़ार करो!"),
    ("NARRATOR", "Andar saans lena mushkil ho raha hai, tum kiski sunoge? 1, 2 ya 3?",
     "अंदर साँस लेना मुश्किल हो रहा है, तुम किसकी सुनोगे? एक, दो या तीन?"),
    ("NARRATOR", "Yeh video un doston ko zaroor bhejo jo roz high-rise building ki lift use karte hain!",
     "ये वीडियो उन दोस्तों को ज़रूर भेजो जो रोज़ हाई-राइज़ बिल्डिंग की लिफ़्ट यूज़ करते हैं!"),
    ("NARRATOR", "Sabse pehle sahi jawaab aur wajah likhne walon ka naam kal Part 2 mein loonga.",
     "सबसे पहले सही जवाब और वजह लिखने वालों का नाम कल पार्ट टू में लूँगा।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "UNCLE": ["Algenib", ""], "ROHAN": ["Puck", ""], "PRIYA": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.92},
             "UNCLE": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "ROHAN": {"speaker": "A", "pitch": 2, "tempo": 1.0},
             "PRIYA": {"speaker": "B", "pitch": 0, "tempo": 0.92}},
    "style": "Aman narrates fast, urgent and tense, like a thriller; his line that starts with Bhai is a loud, bossy uncle; "
             "his line that starts with Nahi is an excited teenage boy. Riya's line is a young woman who is firm and calm.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "UNCLE": ["hi+m1", 165, 30], "ROHAN": ["hi+m2", 180, 60], "PRIYA": ["hi+f3", 172, 62]}
CAPTION = ("12vein floor par lift achanak ruk gayi! 😱🛗\n"
           "Light band, fan band, phone mein network nahi, aur andar ghutan badh rahi hai.\n\n"
           "1️⃣ Darwaza kheench kar kholo aur kood kar niklo\n2️⃣ Chhat ke hatch se upar chadh kar niklo\n3️⃣ Alarm + intercom dabao aur rescue ka intezaar karo\n\n"
           "Tum kiski sunoge? Comment karo: 1, 2 ya 3 + wajah 👇\nSabse pehle sahi jawaab dene walon ka naam kal Part 2 mein!")


def main():
    p = {
        "id": "p_gyan05", "name": "Gyan #5 · 12vein floor par lift band!", "created": "2026-12-18T00:00:00Z",
        "series": dict(G3["series"], captionColors={"NARRATOR": "#ffffff", "UNCLE": "#e9c46a", "ROHAN": "#ffb347", "PRIYA": "#9ad1ff"}),
        "ideas": [{"title": "Lift stuck between floors 12 and 13: force the door, the roof hatch, or alarm + wait?", "feeling": "suspense",
                   "structure": "situation → 3 advisers → viewer picks", "pain": "everyone in a high-rise uses the lift daily",
                   "sendTo": "friends who use lifts every day", "hero": "you, at the button panel", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #5 · 12vein floor par lift band!", "limit": 60, "wps": 3.0,
                   "frame0": "Tum by the button panel; the display counts to 12; THUD, the cabin shakes, lights flicker, the display dies",
                   "feeling": "suspense", "hookText": "", "ending": "Freeze over the buttons, 1-2-3 flashing, PART 2 KAL, bulb end card with @gyan.chordas.",
                   "drift": "Script as given by the creator; on-screen 'KOOODO' spelled KOODO. Emoji drawn as plain text and shapes.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": CAST["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Lift 12vein floor par phans gayi, tum kiski sunoge?", "caption": CAPTION,
                 "description": "1, 2 ya 3? Comment karo wajah ke saath. #gyan #liftsafety #shorts", "hashtags": "#gyan #liftsafety #survivaltips #highrise #reels",
                 "ask": "Ye video un doston ko bhejo jo roz high-rise building ki lift use karte hain!", "coverTime": 0},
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
    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="lift", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day")
        s.update(kw)
        shots.append(s)

    def four(e="scared", **over):
        out = [sc("c_uncle", x=-1.35, facing=1, expr=e), sc("c_rohan", x=-0.45, facing=1, expr=e, arm="phone", held="phone"),
               sc("c_priya", x=0.4, facing=-1, expr=e), sc("c_tum", x=1.25, facing=-1, expr=e)]
        for d in out:
            d.update(over.get(d["id"], {}))
        return out

    dark = dict(lightOff=True, fanOff=True, heatmeter=True)
    jh, ruk = W(0, "jhatka"), W(0, "ruk")
    # Camera language from the reference analysis: the camera travels INSIDE the shot to what is being said
    # (gaze up → display, lights → ceiling, finger → hatch, hand → alarm), faces low with headroom, few cut-aways.
    # Key points in the lift (world units): Tum's face (546, -580), display (1015, -1095), alarm (965, -430),
    # ceiling light (-400, -2375), fan (500, -2380), hatch (-1070, -2430).
    look = round(at(0, W(0, "lift")) - at(0, 0), 2)
    # 1 frame 0: close on Tum's face; he looks up and the camera tilts up with him to the display counting 10-11-12
    shot(0, 0, "medium", "drift", four("neutral", c_tum={"expr": "neutral", "arm": "point", "facing": 1, "x": 1.05, "lookUpAt": look}),
         floorCount=[10, 12, 1.1], path=[dict(x=560, y=-600, z=1.9), dict(at=look, x=820, y=-860, z=1.25, dur=1.5)],
         action="close on Tum; he looks up, camera tilts up to the display counting", visual="tum building lift")
    # 2 THUD: the camera drops with the cabin, shake + punch
    shot(0, jh, "low", "drift", four("shocked", c_tum={"arm": "head"}, c_uncle={"arm": "head"}), floorText="12",
         path=[dict(x=0, y=-760, z=0.95), dict(at=0.04, y=-430, dur=0.16), dict(at=0.35, y=-600, dur=0.6)],
         fx={"shake": 0.0, "punch": 0.0}, tilt=-6, action="THUD: the camera drops with the cabin", visual="zor jhatka")
    # 3 the shaft cut-away: stuck between 12 and 13 (slow push toward the cabin)
    shot(0, ruk, "wide", "drift", [], place="shaft", path=[dict(x=0, y=-1100, z=0.55), dict(at=0.1, z=0.72, dur=2.5)],
         action="cabin stuck between floors 12 and 13", visual="lift ruk gayi")
    # 4 everyone looks up; the camera tilts up from the faces to the ceiling: the light flickers out, the fan stops
    band = round(at(1, W(1, "band")) - at(1, 0), 2)
    shot(1, 0, "medium", "drift", four("scared", **{k: {"lookUpAt": 0.2} for k in ("c_uncle", "c_rohan", "c_priya", "c_tum")}), heatmeter=True,
         path=[dict(x=0, y=-620, z=1.0), dict(at=0.1, x=0, y=-2050, z=0.92, dur=0.9)], fx={"flicker": band},
         action="tilt up to the ceiling: light dies, fan stops", visual="light fan band")
    # 5 no network
    shot(1, W(1, "network"), "macro", "push-in", [sc("c_rohan")], prop=dict(kind="phone", text="NO NETWORK"), **dark, action="phone: no network",
         visual="phone network nahi")
    # 6 Tum sweating: face in the lower third, the dark ceiling above
    shot(1, W(1, "garmi"), "closeup", "drift", [sc("c_tum", x=1.25, facing=-1, expr="scared", arm="wave")], tilt=4, **dark,
         path=[dict(x=650, y=-900, z=1.5), dict(at=0.2, z=1.8, dur=2.5)], action="Tum sweating, low in frame", visual="garmi ghutan badh")
    # 7 Uncle: from his face, the camera follows his point to the door seam
    darw = round(at(2, W(2, "darwaza")) - at(2, 0), 2)
    shot(2, 0, "low", "drift", four("scared", c_uncle={"expr": "angry", "arm": "point", "facing": -1}), tilt=-4, **dark,
         path=[dict(x=-600, y=-640, z=1.35), dict(at=darw, x=-950, y=-700, z=1.12, dur=1.0)], action="Uncle points; camera follows to the doors",
         visual="bhai milkar darwaza kheench")
    # 8 the gap: floor slab and a black drop
    shot(2, W(2, "gap"), "macro", "push-in", [], prop=dict(kind="doorgap", text="", noHand=True), **dark, action="door gap: slab and empty shaft below",
         visual="12vein floor gap kood")
    # 9 Rohan: his finger goes up, the camera follows it to the real hatch in the ceiling, then back down to them
    up = round(at(3, W(3, "Upar")) - at(3, 0), 2)
    back = round(at(3, W(3, "lift")) - at(3, 0), 2)
    shot(3, 0, "closeup", "drift", four("scared", c_rohan={"expr": "happy", "arm": "wave", "lookUpAt": up}), **dark,
         path=[dict(x=-234, y=-620, z=1.8), dict(at=up, x=-1000, y=-2250, z=1.25, dur=0.9), dict(at=back, x=-350, y=-700, z=1.0, dur=1.0)],
         action="Rohan points up; camera to the hatch and back", visual="rohan nahi movies ceiling hatch chhat shaft")
    # 10 Priya stops them
    shot(4, 0, "medium", "push-in", four("scared", c_priya={"expr": "angry", "arm": "point", "facing": -1}), focus="c_priya", camX=120, **dark,
         action="Priya: touch nothing!", visual="priya paagal mat chhedo")
    # 11 Priya turns to the panel; the camera follows her hand to the ALARM button, which starts blinking
    bas = W(4, "bas")
    alm = round(at(4, W(4, "alarm")) - at(4, bas), 2)
    shot(4, bas, "medium", "drift", [sc("c_priya", x=0.95, facing=1, expr="neutral", arm="point"), sc("c_tum", x=-0.2, facing=1, expr="scared")], **dark,
         alarmOn=True, path=[dict(x=500, y=-620, z=1.35), dict(at=max(0.1, alm - 0.4), x=800, y=-520, z=1.6, dur=0.9)],
         action="camera follows Priya's hand to the alarm button", visual="alarm intercom dabao shaanti rescue")
    # 12 the freeze on Tum: face low, panel and display above, slow push
    shot(5, 0, "closeup", "drift", [sc("c_tum", x=1.25, facing=1, expr="scared", arm="point")], tilt=5, **dark,
         fx={"punch": rel(5, 10, 5, 0)}, path=[dict(x=780, y=-880, z=1.35), dict(at=0.1, z=1.7, dur=3.0)],
         action="sweat; 1, 2 or 3", visual="saans mushkil tum kiski")
    # 13 the four of them in the dim lift
    shot(6, 0, "wide", "crane", four("scared"), camX=0, zoom=0.74, **dark, action="all four in the dim lift", visual="video doston lift")
    # 14 comment card, Part 2
    shot(7, 0, "reaction", "orbit", four("thinking"), focus="c_priya", camX=-100, zoom=0.62, **dark, action="comment card, Part 2 tomorrow", visual="sahi jawaab wajah part")
    shot(7, len(words[7]) - 1, "medium", "drift", [], place="mascot", offset=round(end_t - at(7, len(words[7]) - 1) + 0.6, 2),
         action="end card", visual="")

    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 2.0, 2)
    ek, do_, teen = at(5, 10), at(5, 11), at(5, 13)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #5", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas",
        objective=dict(text="LIFT SE SURAKSHIT BAAHAR NIKLO", **{"from": 0.0}),
        meter=dict(label="GHUTAN", keys=[[0, 15], [at(0, ruk), 20], [at(2, 0), 45], [at(4, 0), 70], [at(5, 0), 85], [end_t + 3, 85]]),
        options=[dict(n=1, text="DARWAZA KHOL KAR KOODO", at=round(at(2, W(2, "darwaza")), 2), hi=[[ek, do_]]),
                 dict(n=2, text="CHHAT KE HATCH SE NIKLO", at=round(at(3, W(3, "hatch")), 2), hi=[[do_, teen]]),
                 dict(n=3, text="ALARM DABAO AUR RUKO", at=round(at(4, W(4, "alarm")), 2), hi=[[teen, teen + 1.0]])],
        cards=[dict(lines=["12VEIN FLOOR PAR", "LIFT PHANSI!"], accent="#ff4d4d", **{"from": round(at(0, ruk), 2)}, to=round(at(1, 0), 2), y=380, size=84),
               dict(lines=["TUM KISKI SUNOGE?"], accent="#ffd23f", **{"from": round(at(5, 7), 2)}, to=round(ek, 2), y=380, size=80),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(ek, 2)}, to=round(at(6, 0), 2), y=380, size=110),
               dict(lines=["COMMENT: 1, 2 YA 3", "+ WAJAH"], accent="#7ee08a", **{"from": round(at(7, 0), 2)}, to=round(at(7, W(7, "Part")), 2), y=380, size=70),
               dict(lines=["PART 2 KAL"], accent="#7ee08a", **{"from": round(at(7, W(7, "Part")), 2)}, to=round(end_t + 3, 2), y=380, size=96)],
    )
    p["sounds"] = sounds(at, W, end_t)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t):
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

    jh = at(0, W(0, "jhatka"))
    out = [
        snd("a_hum", "Lift moving (hum)", "ambience", 0, "hum", until=jh + 0.2, under=16),
        snd("a_thud", "THUD: the cabin jolts", "cue", jh - 0.05, "thud", under=3),
        snd("a_stop", "Lift brakes", "cue", jh + 0.1, "stop", under=8),
        snd("a_flicker", "Lights flicker out", "cue", at(1, W(1, "band")) + 0.3, "flicker", until=at(1, W(1, "band")) + 1.8, under=10),
        snd("a_drone", "Low tension drone", "ambience", at(1, 0), "drone", until=at(7, 0) + 1.5, under=20),
        snd("a_bell", "Alarm bell pressed", "cue", at(4, W(4, "alarm")), "bell", until=at(4, W(4, "alarm")) + 1.8, under=12),
        snd("a_breath", "Heavy breathing at 'saans'", "cue", at(5, 0), "breath", until=at(5, 0) + 2.2, under=12),
        snd("a_sting", "End-card sting", "gag", end_t + 0.7, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #5 · 12vein floor par lift band!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
