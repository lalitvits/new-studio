#!/usr/bin/env python3
"""Gyan #4 · Ghar mein gas leak! (Survival Paheli).

Answer (for Part 2): 3, Mummy. Any switch (light or exhaust fan) can make a spark that ignites the gas; using a phone
inside a gas-filled room is also a spark risk; the safe way is: touch no switch or phone, turn the regulator off, open
all windows and doors, get out, and call the emergency number (LPG emergency 1906) from outside.

Run:  python3 projects/gyan-04/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-04/make_project.py --voice espeak
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-04"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))
CAST = json.load(open(os.path.join(HERE, "cast.json")))  # Tum, Chacha, Mummy (from Gyan #2) + Rohan (new, locked)

LINES = [
    ("NARRATOR", "Raat ko tum poori family ke saath ghar laute aur darwaza kholte hi poore ghar mein LPG gas ki tez badboo aa rahi hai!",
     "रात को तुम पूरी फ़ैमिली के साथ घर लौटे और दरवाज़ा खोलते ही पूरे घर में एल पी जी गैस की तेज़ बदबू आ रही है!"),
    ("NARRATOR", "Kitchen se cylinder leak hone ki awaaz aa rahi hai aur kamre mein ghup andhera hai.",
     "किचन से सिलेंडर लीक होने की आवाज़ आ रही है और कमरे में घुप अँधेरा है।"),
    ("NARRATOR", "Ek chhoti si chingaari aur poora ghar ud sakta hai!", "एक छोटी सी चिंगारी और पूरा घर उड़ सकता है!"),
    ("CHACHA", "Arre jaldi light aur kitchen ka exhaust fan ON karo! Saari gas do minute mein baahar nikal jayegi!",
     "अरे जल्दी लाइट और किचन का एग्ज़ॉस्ट फ़ैन ऑन करो! सारी गैस दो मिनट में बाहर निकल जाएगी!"),
    ("ROHAN", "Nahi! Light mat jalao, bas yahin khade hokar apne phone se emergency helpline ko call karo!",
     "नहीं! लाइट मत जलाओ, बस यहीं खड़े होकर अपने फ़ोन से इमरजेंसी हेल्पलाइन को कॉल करो!"),
    ("MUMMY", "Koi bhi switch ya phone mat chhuo! Bas regulator band karo, saari khidki-darwaze kholo aur baahar nikal kar call karo!",
     "कोई भी स्विच या फ़ोन मत छुओ! बस रेगुलेटर बंद करो, सारी खिड़की-दरवाज़े खोलो और बाहर निकल कर कॉल करो!"),
    ("NARRATOR", "Ek galat kadam aur bada dhamaka ho sakta hai, tum kiski sunoge? 1, 2 ya 3?",
     "एक ग़लत कदम और बड़ा धमाका हो सकता है, तुम किसकी सुनोगे? एक, दो या तीन?"),
    ("NARRATOR", "Yeh video apni family WhatsApp group mein zaroor bhejo!", "ये वीडियो अपनी फ़ैमिली व्हाट्सऐप ग्रुप में ज़रूर भेजो!"),
    ("NARRATOR", "Sabse pehle sahi jawaab aur uski wajah likhne walon ka naam kal Part 2 mein loonga.",
     "सबसे पहले सही जवाब और उसकी वजह लिखने वालों का नाम कल पार्ट टू में लूँगा।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "CHACHA": ["Algenib", ""], "ROHAN": ["Puck", ""], "MUMMY": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.92},
             "CHACHA": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "ROHAN": {"speaker": "A", "pitch": 2, "tempo": 1.0},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.92}},
    "style": "Aman narrates fast, urgent and tense, like a thriller; his line that starts with Arre is a loud, overconfident uncle; "
             "his line that starts with Nahi is a nervous teenage boy. Riya's line is a firm, commanding mother who stays calm.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "CHACHA": ["hi+m1", 165, 30], "ROHAN": ["hi+m2", 180, 60], "MUMMY": ["hi+f3", 172, 62]}


def main():
    p = {
        "id": "p_gyan04", "name": "Gyan #4 · Ghar mein gas leak!", "created": "2026-12-18T00:00:00Z",
        "series": dict(G3["series"], captionColors={"NARRATOR": "#ffffff", "CHACHA": "#7ee08a", "ROHAN": "#ffb347", "MUMMY": "#ffa6c9"}),
        "ideas": [{"title": "Gas leak at night in a dark flat: fan, phone, or windows + out?", "feeling": "suspense",
                   "structure": "situation → 3 advisers → viewer picks", "pain": "every home has an LPG cylinder",
                   "sendTo": "the family WhatsApp group", "hero": "you, at the switchboard", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #4 · Ghar mein gas leak!", "limit": 60, "wps": 3.0,
                   "frame0": "Night: Tum opens the front door, family behind; green gas drifts out of the dark flat, the cylinder hisses",
                   "feeling": "suspense", "hookText": "", "ending": "Freeze on Tum's finger near the switchboard, 1-2-3 flashing, PART 2 KAL, bulb end card.",
                   "drift": "Script as given by the creator. Emoji drawn as plain text and shapes.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": CAST["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Ghar mein gas leak, tum kiski sunoge?", "caption": "Raat ko ghar laute aur poore ghar mein LPG gas ki badboo! 😱💨\nAndhera hai, cylinder leak ho raha hai, aur ek chingaari se poora ghar ud sakta hai.\n\n1️⃣ Exhaust fan aur light ON karo\n2️⃣ Andar khade hokar phone se helpline call karo\n3️⃣ Regulator band, khidki-darwaze kholo aur baahar jao\n\nTum kiski sunoge? Comment karo: 1, 2 ya 3 + wajah 👇\nSabse pehle sahi jawaab dene walon ka naam kal Part 2 mein!",
                 "description": "1, 2 ya 3? Comment karo wajah ke saath. #gyan #gassafety #shorts", "hashtags": "#gyan #gassafety #lpg #homesafety #reels", "ask": "Ye video apni family WhatsApp group mein zaroor bhejo!", "coverTime": 0},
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

    def shot(line, word, angle, move, chars=(), offset=0, place="flat", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="night",
                 gasmeter=True)
        s.update(kw)
        shots.append(s)

    hall = lambda e="scared", **o: [sc("c_chacha", x=-1.75, facing=1, expr=e), sc("c_rohan", x=-1.2, facing=1, expr=e, arm="phone", held="phone"),  # noqa: E731
                                    sc("c_tum", x=-0.55, facing=-1, expr=e), sc("c_mummy", x=0.05, facing=-1, expr=e)]
    # 1 frame 0: the door swings open, the family in the doorway, gas drifting out
    shot(0, 0, "wide", "dolly-in", [sc("c_mummy", x=-2.62, view="front", expr="neutral"), sc("c_chacha", x=-2.15, view="front", expr="neutral"),
                                    sc("c_tum", x=-2.38, view="front", expr="shocked", front=True)],
         camX=-1150, zoom=0.95, doorAt=0.0, dark=0.5, action="door opens, family in the doorway, gas drifts out", visual="raat family ghar darwaza")
    # 2 Tum smells the gas
    bad = W(0, "badboo")
    shot(0, W(0, "LPG"), "reaction", "push-in", [sc("c_tum", x=-1.7, facing=1, expr="shocked", arm="head")], focus="c_tum", dark=0.35, tilt=-3,
         action="Tum smells gas", visual="lpg gas tez badboo")
    # 3 the cylinder hissing
    shot(1, 0, "macro", "push-in", [], prop=dict(kind="valve", text="", noHand=True), action="cylinder valve hissing", visual="kitchen cylinder leak awaaz")
    # 4 the dark room
    shot(1, W(1, "kamre"), "medium", "pan-right", hall("scared"), camX=-900, zoom=0.85, dark=0.6, action="dark room, gas swirling", visual="kamre ghup andhera")
    # 5 one spark
    shot(2, 0, "macro", "push-in", [], prop=dict(kind="spark", text=str(rel(2, W(2, "ud"), 2, 0)), noHand=True), fx={"punch": rel(2, W(2, "ud"), 2, 0)},
         action="a spark → imagined blast", visual="chhoti chingaari poora ghar ud")
    # 6 Chacha points at the switchboard
    shot(3, 0, "low", "push-in", [sc("c_chacha", x=-1.0, facing=-1, expr="smug", arm="point"), sc("c_rohan", x=-0.2, facing=-1, expr="scared", arm="phone", held="phone")],
         camX=-800, tilt=-4, dark=0.45, action="Chacha: switch it on!", visual="arre jaldi light")
    # 7 the exhaust fan switch
    shot(3, W(3, "exhaust"), "macro", "drift", [], prop=dict(kind="fanswitch", text="", noHand=True), action="exhaust fan switch, spark warning",
         visual="exhaust fan on gas baahar")
    # 8 Rohan with the phone
    shot(4, 0, "closeup", "dolly-in", [sc("c_rohan", x=-0.9, facing=-1, expr="scared", arm="phone", held="phone")], focus="c_rohan", dark=0.35, tilt=3,
         action="Rohan: call from here", visual="rohan nahi light mat")
    # 9 the phone dialling
    shot(4, W(4, "phone"), "macro", "push-in", [sc("c_rohan")], prop=dict(kind="phone", text="1906 CALLING..."), action="phone dialling 1906",
         visual="phone emergency helpline call")
    # 10 Mummy blocks the switchboard
    shot(5, 0, "medium", "push-in", [sc("c_mummy", x=-1.15, facing=1, expr="angry", arm="point"), sc("c_tum", x=-0.35, facing=-1, expr="scared")],
         focus="c_mummy", camX=-760, dark=0.4, action="Mummy: touch nothing!", visual="koi switch phone mat chhuo")
    # 11 the regulator off
    shot(5, W(5, "regulator"), "macro", "push-in", [], prop=dict(kind="regulator", text="", noHand=True), action="regulator off",
         visual="regulator band khidki darwaze baahar call")
    # 12 freeze: Tum's finger near the switchboard
    shot(6, 0, "closeup", "dolly-in", [sc("c_tum", x=-0.95, facing=-1, expr="scared", arm="wave")], focus="c_tum", camX=-600, dark=0.35, tilt=5,
         fx={"punch": rel(6, 12, 6, 0)}, action="freeze: Tum's hand near the switch, 1 2 or 3", visual="galat kadam dhamaka tum kiski")
    # 13 the whole family in the gas
    shot(7, 0, "wide", "crane", hall("scared"), camX=-600, zoom=0.75, dark=0.5, action="family in the gas-filled hallway", visual="video family whatsapp")
    # 14 comment card, Part 2
    shot(8, 0, "top", "orbit", hall("thinking"), camX=-600, zoom=0.8, dark=0.5, action="comment card, Part 2 tomorrow", visual="sahi jawaab wajah part")
    shot(8, len(words[8]) - 1, "medium", "drift", [], place="mascot", offset=round(end_t - at(8, len(words[8]) - 1) + 0.6, 2), gasmeter=False,
         action="end card", visual="")

    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 2.0, 2)
    ek, do_, teen = at(6, 12), at(6, 13), at(6, 15)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #4", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas",
        objective=dict(text="BLAST HONE SE BACHAO", **{"from": 0.0}),
        meter=dict(label="GAS", keys=[[0, 15], [at(0, bad), 25], [at(2, 0), 45], [at(3, 0), 55], [at(4, 0), 65], [at(5, 0), 75],
                                      [at(6, 0), 90], [end_t + 3, 90]]),
        options=[dict(n=1, text="EXHAUST FAN CHALAO", at=round(at(3, W(3, "exhaust")), 2), hi=[[ek, do_]]),
                 dict(n=2, text="PHONE SE CALL KARO", at=round(at(4, W(4, "phone")), 2), hi=[[do_, teen]]),
                 dict(n=3, text="KHIDKI KHOLO + BAAHAR JAO", at=round(at(5, W(5, "khidki")), 2), hi=[[teen, teen + 1.0]])],
        cards=[dict(lines=["GHAR MEIN", "GAS LEAK!"], accent="#9be38a", **{"from": 0.0}, to=round(at(0, bad), 2), y=380, size=96),
               dict(lines=["ANDHERA +", "TEZ BADBOO!"], accent="#ffd23f", **{"from": round(at(1, W(1, "kamre")), 2)}, to=round(at(2, 0), 2), y=380, size=84),
               dict(lines=["TUM KISKI SUNOGE?"], accent="#ffd23f", **{"from": round(at(6, 9), 2)}, to=round(ek, 2), y=380, size=80),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(ek, 2)}, to=round(at(7, 0), 2), y=380, size=110),
               dict(lines=["COMMENT: 1, 2 YA 3", "+ WAJAH"], accent="#7ee08a", **{"from": round(at(8, 0), 2)}, to=round(at(8, W(8, "Part")), 2), y=380, size=70),
               dict(lines=["PART 2 KAL"], accent="#7ee08a", **{"from": round(at(8, W(8, "Part")), 2)}, to=round(end_t + 3, 2), y=380, size=96)],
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

    chin = at(2, W(2, "chingaari"))
    out = [
        snd("a_door", "Front door opens", "cue", 0.1, "door", under=6),
        snd("a_drone", "Low tension drone", "ambience", 0.5, "drone", until=at(8, 0) + 1.5, under=20),
        snd("a_hiss", "Cylinder hissing", "cue", at(1, 0), "hiss", until=at(1, 0) + 4.0, under=8),
        snd("a_spark", "Spark crackling in the gas", "cue", at(2, 0) + 0.2, "spark", until=at(2, W(2, "ud")), under=10),
        snd("a_blast", "Imagined blast on \"ud\"", "cue", at(2, W(2, "ud")) - 0.05, "blast", until=at(2, W(2, "ud")) + 1.8, under=4),
        snd("a_dial", "Phone dialling", "cue", at(4, W(4, "phone")), "dial", until=at(4, W(4, "phone")) + 2.2, under=10),
        snd("a_hiss2", "Hiss under the regulator shot", "cue", at(5, W(5, "regulator")), "hiss", until=at(5, W(5, "regulator")) + 1.2, under=10),
        snd("a_sting", "End-card sting", "gag", end_t + 0.7, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #4 · Ghar mein gas leak!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
