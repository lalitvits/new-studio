#!/usr/bin/env python3
"""Gyan #3 · Part 2 (Jawaab): the answer to "Kitchen mein bhayanak aag".

Answer (from the creator's answer key): 3, Mummy. Water on burning oil sinks, flashes into steam and throws the
burning oil out as a fireball; carrying the burning kadhai spills flaming oil on you and spreads the fire; gas off and
a metal lid/thali over the kadhai cuts off the oxygen and smothers the fire.

Run:  python3 projects/gyan-03-part2/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-03-part2/make_project.py --voice espeak
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-03-part2"
G3 = json.load(open(os.path.join(ROOT, "projects", "gyan-03", "gyan-03.json")))

# Commenters who answered right (shown on screen only, never spoken or sent to the voice service)
WINNERS = ["@baller_girl.7", "@lucarey_7", "@m.raza_art"]

LINES = [
    ("NARRATOR", "Papa ki suni? Paani daalte hi aag ka gola phat pada!", "पापा की सुनी? पानी डालते ही आग का गोला फट पड़ा!"),
    ("PAPA", "Arre! Ye toh aur badh gayi!", "अरे! ये तो और बढ़ गई!"),
    ("NARRATOR", "Paani neeche jaata hai, bhaap banta hai, aur jalta tel uchhal deta hai.", "पानी नीचे जाता है, भाप बनता है, और जलता तेल उछाल देता है।"),
    ("NARRATOR", "Chhotu ki suni? Jalti kadhai lekar bhaage, toh tel tum par hi girega.", "छोटू की सुनी? जलती कढ़ाई लेकर भागे, तो तेल तुम पर ही गिरेगा।"),
    ("CHHOTU", "Aah! Garam hai, garam hai!", "आह! गरम है, गरम है!"),
    ("NARRATOR", "Aur aag poore ghar mein fail jaayegi.", "और आग पूरे घर में फैल जाएगी।"),
    ("NARRATOR", "Sahi jawaab: number teen. Mummy ka.", "सही जवाब: नंबर तीन। मम्मी का।"),
    ("NARRATOR", "Pehle gas band, phir thali se kadhai dhak do. Hawa band, toh aag band.", "पहले गैस बंद, फिर थाली से कढ़ाई ढक दो। हवा बंद, तो आग बंद।"),
    ("MUMMY", "Dekha? Bas ek thali kaafi hai!", "देखा? बस एक थाली काफ़ी है!"),
    ("NARRATOR", "Sahi jawaab dene wale teen doston ko shoutout!", "सही जवाब देने वाले तीन दोस्तों को शाउटआउट!"),
    ("NARRATOR", "Aur Papa? Wo abhi bhi baalti bhar rahe hain.", "और पापा? वो अभी भी बाल्टी भर रहे हैं।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "PAPA": ["Algenib", ""], "CHHOTU": ["Leda", ""], "MUMMY": ["Kore", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.9},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.9},
             "CHHOTU": {"speaker": "B", "pitch": 3, "tempo": 0.95}},
    "style": "Aman tells the answer like a lively, confident quiz host; his line that starts with Arre is a shocked, panicking dad. "
             "Riya's line that starts with Aah is a young boy yelping in pain; her line that starts with Dekha is a calm, proud mother.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 175, 45], "PAPA": ["hi+m1", 165, 30], "CHHOTU": ["hi+f4", 180, 85], "MUMMY": ["hi+f3", 172, 62]}


def main():
    p = {
        "id": "p_gyan03b", "name": "Gyan #3 · Part 2 (Jawaab)", "created": "2026-12-18T00:00:00Z",
        "series": G3["series"],
        "ideas": [{"title": "Answer to Gyan #3: water, sink or cover the burning kadhai", "feeling": "laugh",
                   "structure": "wrong answers fail on screen → right answer → shoutout → tag", "pain": "everyone thinks water puts out any fire",
                   "sendTo": "mummy + friends who cook daily", "hero": "Mummy", "twist": "Papa is still filling buckets", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #3 · Part 2 (Jawaab)", "limit": 45, "wps": 3.0,
                   "frame0": "Papa throws a bucket of water into the burning kadhai; a fireball bursts up",
                   "feeling": "laugh", "hookText": "", "ending": "Family safe; Papa still filling a bucket at the sink (callback to frame 0).",
                   "drift": "Science said in plain words. Winners' handles on screen only. No ad.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": i == len(LINES) - 1, "beatAfter": 0, "gap": ""}
                             for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": G3["characters"],
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Kadhai ki aag kaise bujhaayein? Jawaab!", "caption": "Kadhai mein aag lage toh kya karein? Jawaab yahan hai! 🔥🍳\n\n❌ 1. Paani daalna: paani neeche jaata hai, bhaap banta hai aur jalta tel uchhal kar aag ka gola ban jaata hai.\n❌ 2. Kadhai lekar sink ki taraf bhaagna: jalta tel tum par girega aur aag poore ghar mein fail jaayegi.\n✅ 3. Pehle gas band, phir badi steel ki thali se kadhai poori dhak do. Hawa band, toh aag band!",
                 "description": "Part 2: sahi jawaab number 3. #gyan #kitchensafety #shorts", "hashtags": "#gyan #kitchensafety #firesafety #cookingtips #reels", "ask": "Ye video apni mummy aur un doston ko bhejo jo roz cooking karte hain!", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    json.dump(p, open(tmp, "w"), ensure_ascii=False)
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")
    env = dict(os.environ)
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

    def shot(line, word, angle, move, chars=(), offset=0, place="kitchen", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 firemeter=True)
        s.update(kw)
        shots.append(s)

    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731
    phat = W(0, "phat")
    gola = W(0, "gola")
    # 1 Papa swings the bucket at the kadhai
    shot(0, 0, "medium", "dolly-in", [sc("c_papa", x=-0.75, facing=1, expr="angry", arm="carry", held="bucket"),
                                       sc("c_tum", x=-1.55, facing=1, expr="scared")],
         focus="c_papa", camX=-200, action="Papa swings the bucket", visual="papa suni paani daalte")
    # 2 the fireball
    shot(0, gola, "low", "push-in", [sc("c_papa", x=-0.85, facing=1, expr="shocked", arm="head")], camX=-120, zoom=0.82, tilt=-5,
         fx={"fireball": rel(0, phat, 0, gola) - 0.15, "shake": rel(0, phat, 0, gola), "punch": rel(0, phat, 0, gola)},
         action="fireball to the ceiling", visual="aag gola phat")
    # 3 Papa shocked
    shot(1, 0, "closeup", "dolly-in", [sc("c_papa", x=-0.85, facing=1, expr="shocked", arm="head")], focus="c_papa", tilt=4,
         action="Papa shocked", visual="arre badh gayi")
    # 4 cutaway: water sinks, steam, oil thrown out
    shot(2, 0, "macro", "push-in", [], prop=dict(kind="oilwater", text="", noHand=True), action="water in hot oil cutaway",
         visual="paani neeche bhaap jalta tel uchhal")
    # 5 Chhotu runs with the burning kadhai
    shot(3, 0, "medium", "follow", [sc("c_chhotu", x=0.1, facing=1, expr="scared", arm="carry", held="kadhai", runTo=0.55, runAt=0.6),
                                     sc("c_tum", x=-1.1, facing=1, expr="shocked")],
         focus="c_chhotu", noKadhai=True, fgClear=True, action="Chhotu runs with the kadhai", visual="chhotu suni jalti kadhai bhaage")
    # 6 macro: burning oil spills
    shot(3, W(3, "tel"), "macro", "drift", [], prop=dict(kind="spill", text="", noHand=True), action="burning oil spills",
         visual="tel tum par girega")
    # 7 Chhotu yelps
    shot(4, 0, "closeup", "push-in", [sc("c_chhotu", x=1.2, facing=-1, expr="shocked", arm="head")], focus="c_chhotu", noKadhai=True, spread=0.5,
         fx={"shake": 0.0}, tilt=-4, action="Chhotu: garam hai!", visual="aah garam")
    # 8 the fire spreads
    shot(5, 0, "wide", "crane", [sc("c_tum", x=-1.0, facing=1, expr="scared"), sc("c_papa", x=-1.6, facing=1, expr="scared"),
                                 sc("c_chhotu", x=1.2, facing=-1, expr="scared"), sc("c_mummy", x=1.75, facing=-1, expr="scared")],
         camX=0, zoom=0.72, noKadhai=True, spread=1.0, action="fire spreads through the kitchen", visual="aag poore ghar fail")
    # 9 the answer: Mummy
    teen = W(6, "teen")
    shot(6, teen, "reaction", "push-in", [sc("c_tum", x=-0.5, facing=1, expr="scared"), sc("c_mummy", x=0.9, facing=-1, expr="happy", arm="down", held="thali")],
         focus="c_mummy", action="Mummy calm with the thali; 3 gets the tick", visual="sahi jawaab teen mummy")
    # 10 macro: gas off
    shot(7, W(7, "gas"), "macro", "push-in", [], prop=dict(kind="gasknob", text="", noHand=True), action="gas knob off", visual="gas band")
    # 11 the thali drops onto the kadhai, the fire dies
    dhak = W(7, "dhak")
    shot(7, W(7, "thali"), "medium", "push-in", [sc("c_mummy", x=0.75, facing=-1, expr="angry", arm="point"), sc("c_tum", x=-0.75, facing=1, expr="scared")],
         focus="c_mummy", camX=230, fx={"cover": rel(7, dhak, 7, W(7, "thali")), "knob": -1}, action="thali drops, fire dies", visual="thali kadhai dhak hawa band aag band")
    # 12 Mummy proud
    shot(8, 0, "closeup", "dolly-in", [sc("c_mummy", x=0.75, facing=-1, expr="happy", arm="point")], focus="c_mummy", covered=True, fx={"knob": -1},
         action="Mummy proud, AAG 0%", visual="dekha thali kaafi")
    # 13 everyone safe, shoutout card
    shot(9, 0, "top", "orbit", [sc("c_papa", x=-1.5, facing=1, expr="happy"), sc("c_tum", x=-0.75, facing=1, expr="happy", arm="up"),
                                sc("c_chhotu", x=0.8, facing=-1, expr="happy", arm="up"), sc("c_mummy", x=1.45, facing=-1, expr="happy")],
         camX=0, zoom=0.7, covered=True, fx={"knob": -1}, action="family safe; shoutout", visual="sahi jawaab doston shoutout")
    # 14 punchline: Papa still filling a bucket at the sink
    shot(10, 0, "medium", "dolly-in", [sc("c_papa", x=2.75, facing=-1, expr="smug", arm="carry", held="bucket")], focus="c_papa", camX=1150,
         covered=True, tap=True, fgClear=True, fx={"knob": -1}, action="Papa still filling a bucket", visual="aur papa abhi baalti bhar")

    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 1.6, 2)
    t_cover = at(7, dhak)
    t_teen = at(6, teen)
    p["hud"] = dict(
        series="Gyan", tag="Gyan #3 · Part 2", tagIcon="bulb",
        objective=dict(text="AAG KO FAILNE SE ROKO", **{"from": 0.0}),
        meter=dict(label="AAG", keys=[[0, 80], [at(0, phat) - 0.05, 80], [at(0, phat) + 0.4, 100], [at(6, 0), 100], [t_teen, 90],
                                      [t_cover + 0.3, 90], [t_cover + 1.2, 0], [end_t + 2, 0]]),
        options=[dict(n=1, text="PAANI DAALO", at=0.0, mark=dict(at=round(at(2, W(2, "uchhal")), 2), ok=False)),
                 dict(n=2, text="SINK MEIN PHENKO", at=0.0, mark=dict(at=round(at(5, W(5, "fail")), 2), ok=False)),
                 dict(n=3, text="THALI SE DHAK DO", at=0.0, hi=[[t_teen, t_teen + 1.2]], mark=dict(at=round(t_teen, 2), ok=True))],
        cards=[dict(lines=["PART 2:", "JAWAAB"], accent="#7ee08a", **{"from": 0.0}, to=1.6, y=380, size=90),
               dict(lines=["AAG KA GOLA!"], accent="#ff4d4d", **{"from": round(at(0, phat), 2)}, to=round(at(1, 0), 2), y=380, size=96),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": round(t_teen, 2)}, to=round(at(7, W(7, "gas")), 2), y=380, size=90),
               dict(lines=["HAWA BAND =", "AAG BAND"], accent="#7ee08a", **{"from": round(at(7, W(7, "hawa")), 2)}, to=round(at(8, 0), 2), y=380, size=80),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": round(at(9, 0), 2)}, to=round(at(10, 0), 2), y=360, size=64)],
    )
    p["sounds"] = sounds(at, W, end_t, phat, t_cover)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(at, W, end_t, phat, t_cover):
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

    fb = at(0, phat)
    macro = at(2, 0)
    out = [
        snd("a_fire", "Fire roaring", "ambience", 0, "fire", until=t_cover + 1.0, under=11),
        snd("a_splash", "Bucket of water thrown", "cue", fb - 0.35, "splash", under=7),
        snd("a_whoosh", "Fireball", "cue", fb - 0.1, "whoosh", under=2),
        snd("a_steam", "Water flashes to steam", "cue", macro + 0.7, "steam", under=7),
        snd("a_whoosh2", "Oil thrown up", "cue", macro + 1.1, "whoosh", under=6),
        snd("a_alarm", "Smoke alarm while the fire spreads", "cue", at(4, 0), "alarm", until=at(6, 0), under=10),
        snd("a_lid", "Thali clangs onto the kadhai", "cue", t_cover + 0.3, "lid", under=4),
        snd("a_tap", "Tap running into the bucket", "gag", at(10, 0), "tap", until=end_t + 1.5, under=9),
    ]
    credits = ["# CREDITS · Gyan #3 · Part 2 (Jawaab)", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
