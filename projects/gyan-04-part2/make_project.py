#!/usr/bin/env python3
"""Gyan #4 · Part 2 (Jawaab): the answer to "Ghar mein gas leak!".

Answer: 3, Mummy. Any switch (light or exhaust fan) can make a spark that ignites the gas; using a phone inside the
gas is also a spark risk and keeps you in the danger; the safe way is: touch no switch or phone, turn the regulator
off, open all windows and doors, get out, and call the LPG emergency number 1906 from outside.

Run:  python3 projects/gyan-04-part2/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-04-part2/make_project.py --voice espeak
"""
import copy
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-04-part2"
G4 = json.load(open(os.path.join(ROOT, "projects", "gyan-04", "gyan-04.json")))

# Commenters who answered right first (shown on screen and tagged in the caption, never spoken)
WINNERS = ["@dilli_kid", "@m.raza_art", "@dance_diaries22"]

LINES = [
    ("NARRATOR", "Chacha ki suni? Switch dabaate hi ek chingaari, aur dhamaka!", "चाचा की सुनी? स्विच दबाते ही एक चिंगारी, और धमाका!"),
    ("CHACHA", "Arre! Fan toh gas nikaalne wala tha!", "अरे! फ़ैन तो गैस निकालने वाला था!"),
    ("NARRATOR", "Gas se bhare kamre mein switch ki chhoti si chingaari bhi aag laga deti hai.", "गैस से भरे कमरे में स्विच की छोटी सी चिंगारी भी आग लगा देती है।"),
    ("NARRATOR", "Rohan ki suni? Gas ke beech khade hokar phone chalana bhi khatra hai, aur tum andar hi phanse ho.",
     "रोहन की सुनी? गैस के बीच खड़े होकर फ़ोन चलाना भी ख़तरा है, और तुम अंदर ही फँसे हो।"),
    ("NARRATOR", "Sahi jawaab: number teen. Mummy ka.", "सही जवाब: नंबर तीन। मम्मी का।"),
    ("NARRATOR", "Koi switch nahi, regulator band, saari khidkiyan kholo, aur baahar jaakar 1906 par call karo.",
     "कोई स्विच नहीं, रेगुलेटर बंद, सारी खिड़कियाँ खोलो, और बाहर जाकर एक नौ शून्य छह पर कॉल करो।"),
    ("MUMMY", "Pehle jaan bachao, phir phone uthao!", "पहले जान बचाओ, फिर फ़ोन उठाओ!"),
    ("NARRATOR", "Sahi jawaab dene wale teen doston ko shoutout!", "सही जवाब देने वाले तीन दोस्तों को शाउटआउट!"),
    ("NARRATOR", "Aur Chacha? Wo abhi bhi switch dhoondh rahe hain.", "और चाचा? वो अभी भी स्विच ढूँढ रहे हैं।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "CHACHA": ["Algenib", ""], "MUMMY": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.92},
             "CHACHA": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.92}},
    "style": "Aman tells the answer like a lively, confident quiz host; his line that starts with Arre is a dazed, coughing uncle "
             "who just got blown up. Riya's line is a calm, firm mother.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "CHACHA": ["hi+m1", 165, 30], "MUMMY": ["hi+f3", 172, 62]}
CAPTION = ("Ghar mein gas leak ho toh kya karein? Jawaab yahan hai! 💨⚠️\n\n"
           "❌ 1. Exhaust fan / light ON karna: switch ki ek chingaari se gas mein aag lag sakti hai.\n"
           "❌ 2. Andar khade hokar phone se call: phone bhi chingaari bana sakta hai, aur tum gas mein hi phanse rehte ho.\n"
           "✅ 3. Koi switch ya phone nahi, regulator band, saari khidkiyan-darwaze kholo, baahar jaakar 1906 par call karo!")


def main():
    p = {
        "id": "p_gyan04b", "name": "Gyan #4 · Part 2 (Jawaab)", "created": "2026-12-20T00:00:00Z",
        "series": G4["series"],
        "ideas": [{"title": "Answer to Gyan #4: fan switch, phone inside, or regulator off + windows + out", "feeling": "laugh",
                   "structure": "wrong answers fail on screen → right answer → shoutout → tag", "pain": "every home has an LPG cylinder",
                   "sendTo": "the family WhatsApp group", "hero": "Mummy", "twist": "Chacha is still looking for the switch", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #4 · Part 2 (Jawaab)", "limit": 45, "wps": 3.0,
                   "frame0": "In the gas-filled flat, Chacha's finger presses the fan switch: a spark, then a cartoon blast",
                   "feeling": "laugh", "hookText": "", "ending": "Sooty Chacha still feeling for the switch (callback), new end card, loop to frame 0.",
                   "drift": "Same set and locked cast as Gyan #4. Winners on screen only. No ad.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": i == len(LINES) - 1, "beatAfter": 0, "gap": ""}
                             for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": G4["characters"],
        "winners": WINNERS,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Gas leak mein kya karein? Jawaab!", "caption": CAPTION,
                 "description": "Part 2: sahi jawaab number 3. #gyan #gassafety #shorts", "hashtags": "#gyan #gassafety #lpg #homesafety #reels",
                 "ask": "Ye video apni family WhatsApp group mein zaroor bhejo!", "coverTime": 0},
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

    # the flat: switchboard (-725, -605), door/corridor (-1500..-980), window (far wall, x ~80, y -1500)
    hall = lambda e="scared", **o: [sc(c, **dict(dict(x=x, facing=f, expr=e), **o.get(c, {}))) for c, x, f in  # noqa: E731
                                    (("c_chacha", -1.0, -1), ("c_rohan", -0.3, -1), ("c_tum", 0.35, -1), ("c_mummy", 1.0, -1))]
    dh = W(0, "dhamaka")
    # 1 frame 0: Chacha's finger on the fan switch, then the blast
    shot(0, 0, "closeup", "drift", [sc("c_chacha", x=-0.95, facing=-1, expr="smug", arm="point"), sc("c_rohan", x=-0.25, facing=-1, expr="scared", arm="phone", held="phone")],
         dark=0.4, path=[dict(x=-560, y=-640, z=1.7), dict(at=0.2, x=-680, y=-620, z=2.1, dur=1.2)],
         fx={"blast": rel(0, dh, 0, 0), "shake": rel(0, dh, 0, 0), "punch": rel(0, dh, 0, 0)}, action="Chacha presses the fan switch: spark, DHAMAKA",
         visual="chacha suni switch dabaate chingaari dhamaka")
    # 2 Chacha, sooty and dazed
    shot(1, 0, "closeup", "drift", [sc("c_chacha", x=-0.95, facing=1, expr="shocked", arm="head", soot=True)], dark=0.45, tilt=-5,
         path=[dict(x=-500, y=-600, z=1.8), dict(at=0.1, z=2.0, dur=2.0)], action="sooty Chacha: Arre!", visual="arre fan gas")
    # 3 the spark in the gas
    shot(2, 0, "macro", "push-in", [], prop=dict(kind="spark", text=str(rel(2, W(2, "aag"), 2, 0)), noHand=True), action="a spark in the gas → fire",
         visual="gas kamre switch chingaari aag")
    # 4 Rohan with his phone in the gas: also a risk
    shot(3, 0, "medium", "push-in", [sc("c_rohan", x=-0.3, facing=1, expr="scared", arm="phone", held="phone"), sc("c_tum", x=0.5, facing=-1, expr="scared")],
         focus="c_rohan", dark=0.45, action="Rohan's phone glowing in the gas", visual="rohan suni gas phone khatra phanse")
    # 5 the answer: Mummy
    teen = W(4, "teen")
    shot(4, 0, "reaction", "push-in", [sc("c_mummy", x=0.9, facing=-1, expr="happy"), sc("c_tum", x=0.1, facing=1, expr="scared")], focus="c_mummy", dark=0.4,
         action="Mummy calm; 3 gets the tick", visual="sahi jawaab teen mummy")
    # 6 regulator off
    shot(5, W(5, "regulator"), "macro", "push-in", [], prop=dict(kind="regulator", text="", noHand=True), action="regulator off", visual="koi switch regulator band")
    # 7 the windows open: the camera goes to the window, the curtains open, the gas drifts out
    shot(5, W(5, "khidkiyan"), "medium", "drift", [sc("c_mummy", x=0.25, facing=1, expr="neutral", arm="point")], dark=0.3, windowsOpen=True,
         path=[dict(x=150, y=-800, z=1.2), dict(at=0.15, x=60, y=-1350, z=0.95, dur=0.9)], action="windows open, gas drifts out", visual="saari khidkiyan kholo")
    # 8 everyone outside the door, Tum calls 1906
    shot(5, W(5, "baahar"), "wide", "drift", [sc("c_mummy", x=-2.75, facing=1, expr="neutral"), sc("c_chacha", x=-2.45, facing=1, expr="scared", soot=True),
                                              sc("c_rohan", x=-2.15, facing=1, expr="scared"), sc("c_tum", x=-1.85, facing=1, expr="neutral", arm="phone", held="phone")],
         dark=0.35, windowsOpen=True, path=[dict(x=-1250, y=-420, z=0.95), dict(at=0.2, z=1.05, dur=2.5)], action="family outside; Tum calls 1906",
         visual="baahar jaakar 1906 call")
    # 9 Mummy's line
    shot(6, 0, "closeup", "dolly-in", [sc("c_mummy", x=-2.75, facing=1, expr="angry", arm="point")], focus="c_mummy", dark=0.3, windowsOpen=True,
         action="Mummy: save your life first", visual="pehle jaan bachao phone")
    # 10 safe, shoutout
    shot(7, 0, "top", "orbit", hall("happy", c_chacha={"soot": True, "expr": "shocked"}), dark=0.2, windowsOpen=True, camX=0, camY=-280, zoom=0.8,
         action="family safe; shoutout card", visual="sahi jawaab doston shoutout")
    # 11 punchline: back inside, sooty Chacha still feeling for the switch
    shot(8, 0, "medium", "drift", [sc("c_chacha", x=-1.05, facing=-1, expr="smug", arm="point", soot=True)], dark=0.55,
         path=[dict(x=-650, y=-420, z=1.4), dict(at=0.2, x=-700, z=1.6, dur=2.0)], action="sooty Chacha still looking for the switch",
         visual="aur chacha abhi switch dhoondh")
    last = len(words[8]) - 1
    card_off = round(end_t - at(8, last) + 0.6, 2)
    shot(8, last, "medium", "drift", [], place="mascot", offset=card_off, gasmeter=False, action="end card", visual="")
    loop = copy.deepcopy(shots[0]); loop.update(id=f"s{len(shots) + 1}", trigger=dict(line=8, word=last), offset=round(card_off + 1.5, 2), action="loop back to frame 0")
    loop["fx"] = {}
    shots.append(loop)

    p["shots"] = shots
    loop_at = round(at(8, last) + card_off + 1.5, 2)
    p["voice"]["audioDuration"] = round(loop_at + 0.3, 2)
    t_teen = at(4, teen)
    kh = at(5, W(5, "khidkiyan"))
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #4 · Part 2", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="KAL NAYI PAHELI!", loopAt=loop_at,
        objective=dict(text="BLAST HONE SE BACHAO", **{"from": 0.0}),
        meter=dict(label="GAS", keys=[[0, 90], [kh, 90], [kh + 2.0, 40], [at(7, 0), 10], [loop_at - 0.01, 10], [loop_at, 90], [loop_at + 5, 90]]),
        options=[dict(n=1, text="EXHAUST FAN CHALAO", at=0.0, mark=dict(at=round(at(2, W(2, "aag")), 2), ok=False)),
                 dict(n=2, text="PHONE SE CALL KARO", at=0.0, mark=dict(at=round(at(3, W(3, "khatra")), 2), ok=False)),
                 dict(n=3, text="KHIDKI KHOLO + BAAHAR JAO", at=0.0, hi=[[t_teen, t_teen + 1.2]], mark=dict(at=round(t_teen, 2), ok=True))],
        cards=[dict(lines=["PART 2:", "JAWAAB"], accent="#7ee08a", **{"from": 0.0}, to=1.4, y=380, size=90),
               dict(lines=["DHAMAKA!"], accent="#ff4d4d", **{"from": round(at(0, dh), 2)}, to=round(at(1, 0), 2), y=380, size=120),
               dict(lines=["PHONE BHI", "CHINGAARI!"], accent="#ff4d4d", **{"from": round(at(3, W(3, "phone")), 2)}, to=round(at(4, 0), 2), y=380, size=80),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": round(t_teen, 2)}, to=round(at(5, W(5, "regulator")), 2), y=380, size=90),
               dict(lines=["BAAHAR SE", "1906 PAR CALL"], accent="#7ee08a", **{"from": round(at(5, W(5, "baahar")), 2)}, to=round(at(6, 0), 2), y=380, size=80),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": round(at(7, 0), 2)}, to=round(at(8, 0), 2), y=360, size=64)],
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

    dh = at(0, W(0, "dhamaka"))
    out = [
        snd("a_drone", "Low tension drone", "ambience", 0, "drone", until=card_t + 0.35, under=20),
        snd("a_spark1", "Switch spark", "cue", dh - 0.5, "spark", until=dh, under=10),
        snd("a_blast", "DHAMAKA", "cue", dh - 0.05, "blast", until=dh + 2.2, under=2),
        snd("a_spark2", "Spark in the gas", "cue", at(2, 0) + 0.2, "spark", until=at(2, W(2, "aag")), under=12),
        snd("a_hiss", "Hiss stops at the regulator", "cue", at(5, W(5, "regulator")), "hiss", until=at(5, W(5, "regulator")) + 0.9, under=10),
        snd("a_door", "Front door, everyone out", "cue", at(5, W(5, "baahar")) - 0.2, "door", under=8),
        snd("a_dial", "Calling 1906", "cue", at(5, W(5, "baahar")) + 0.6, "dial", until=at(6, 0), under=12),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    credits = ["# CREDITS · Gyan #4 · Part 2 (Jawaab)", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
