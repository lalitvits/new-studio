#!/usr/bin/env python3
"""Gyan #2 · Part 2 (Jawaab): the answer to "Baarish aur doobti gaadi".

Answer (from the creator's answer key): 3, Bunty. Turning the key on a flooded engine sucks water into it
(hydrolock) and kills it for good; outside water pressure holds the door shut until the cabin is almost full;
the electrics usually keep working for a short while in water, so roll the window down at once and get out.

Run:  python3 projects/gyan-02-part2/make_project.py              (Gemini voice: ONE request, cached)
      python3 projects/gyan-02-part2/make_project.py --voice espeak
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-02-part2"
G2 = json.load(open(os.path.join(ROOT, "projects", "gyan-02", "gyan-02.json")))

# Commenters who answered right (shown on screen only, never spoken or sent to the voice service)
WINNERS = ["@the_suraj_gupta8604", "@jahir768233", "@_lakshyaaz"]

LINES = [
    ("NARRATOR", "Chacha ki suni? Chaabi ghumate hi engine ne paani kheench liya.", "चाचा की सुनी? चाबी घुमाते ही इंजन ने पानी खींच लिया।"),
    ("CHACHA", "Arre! Ye chal kyun nahi rahi?", "अरे! ये चल क्यों नहीं रही?"),
    ("NARRATOR", "Engine mein paani gaya, toh engine hamesha ke liye band.", "इंजन में पानी गया, तो इंजन हमेशा के लिए बंद।"),
    ("NARRATOR", "Mummy ki suni? Bahar ka paani darwaze ko andar dabaye rakhta hai.", "मम्मी की सुनी? बाहर का पानी दरवाज़े को अंदर दबाए रखता है।"),
    ("MUMMY", "Ye khul kyun nahi raha?", "ये खुल क्यों नहीं रहा?"),
    ("NARRATOR", "Jab tak gaadi poori paani se na bhar jaaye, darwaza nahi khulega.", "जब तक गाड़ी पूरी पानी से न भर जाए, दरवाज़ा नहीं खुलेगा।"),
    ("NARRATOR", "Sahi jawaab: number teen. Bunty ka.", "सही जवाब: नंबर तीन। बंटी का।"),
    ("NARRATOR", "Paani mein bhi battery thodi der chalti hai, isliye turant khidki neeche karo.", "पानी में भी बैटरी थोड़ी देर चलती है, इसलिए तुरंत खिड़की नीचे करो।"),
    ("BUNTY", "Papa, pehle khidki, phir baahar!", "पापा, पहले खिड़की, फिर बाहर!"),
    ("NARRATOR", "Sahi jawaab dene wale teen doston ko shoutout!", "सही जवाब देने वाले तीन दोस्तों को शाउटआउट!"),
    ("NARRATOR", "Aur Chacha? Wo abhi bhi chaabi ghuma rahe hain.", "और चाचा? वो अभी भी चाबी घुमा रहे हैं।"),
]
GEMINI_VOICES = {"NARRATOR": ["Puck", ""], "CHACHA": ["Algenib", ""], "MUMMY": ["Kore", ""], "BUNTY": ["Leda", ""]}
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.9},
             "CHACHA": {"speaker": "A", "pitch": -3, "tempo": 0.92, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.9},
             "BUNTY": {"speaker": "B", "pitch": 3, "tempo": 0.95}},
    "style": "Aman tells the answer like a lively, confident quiz host; his line that starts with Arre is a confused, frustrated uncle. "
             "Riya's line that starts with Ye is a panicked mother straining; her line that starts with Papa is an excited, quick-thinking young boy.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 175, 45], "CHACHA": ["hi+m1", 165, 30], "MUMMY": ["hi+f3", 172, 62], "BUNTY": ["hi+f4", 180, 85]}


def main():
    chars = [c for c in G2["characters"]]
    p = {
        "id": "p_gyan02b", "name": "Gyan #2 · Part 2 (Jawaab)", "created": "2026-12-17T00:00:00Z",
        "series": G2["series"],
        "ideas": [{"title": "Answer to Gyan #2: whose advice gets you out of the flooded car", "feeling": "laugh",
                   "structure": "wrong answers fail on screen → right answer → shoutout → tag", "pain": "everyone thinks you should restart or push the door",
                   "sendTo": "the friend who drives in the rain", "hero": "Bunty", "twist": "Chacha is still turning the key", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #2 · Part 2 (Jawaab)", "limit": 45, "wps": 3.0,
                   "frame0": "Chacha turns the key in the flooded car; the engine coughs and dies; Tum shocked at the wheel",
                   "feeling": "laugh", "hookText": "", "ending": "Family safe on the roof; cut back inside: Chacha still turning the key (callback to frame 0).",
                   "drift": "Hydrolock and water pressure said in plain words. Winners' handles on screen only. No ad.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": i == len(LINES) - 1, "beatAfter": 0, "gap": ""}
                             for i, (sp, tx, vt) in enumerate(LINES)], "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": chars,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES,
                  "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Doobti gaadi se kaise niklein? Jawaab!", "caption": "Doobti gaadi se kaise niklein? Jawaab yahan hai! 🚗💦\n\n❌ 1. Engine start karna: engine mein paani ghus jaata hai, gaadi hamesha ke liye band.\n❌ 2. Darwaza dhakka dena: bahar ka paani darwaza dabaye rakhta hai, khulta hi nahi.\n✅ 3. Turant khidki neeche karo: battery thodi der chalti hai, khidki se bahar niklo!",
                 "description": "Part 2: sahi jawaab number 3. #gyan #monsoon #shorts", "hashtags": "#gyan #monsoonsafety #carsafety #survivaltips #reels", "ask": "Ye video us dost ko bhejo jo baarish mein bhi gaadi bhagata hai!", "coverTime": 0},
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

    def W(line, w):  # index of the first word in `line` that starts with `w`
        return next(i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower()))

    end_t = clock[-1]["end"]
    TUMX = 0.5 * 520
    SEAT = {"c_bunty": (-0.75, -252), "c_mummy": (-0.385, -71), "c_chacha": (0.115, -85), "c_tum": (0.5, -71)}

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    def family(expr="scared", only=None, **over):
        out = []
        for cid in ["c_bunty", "c_mummy", "c_chacha", "c_tum"]:
            if only and cid not in only:
                continue
            x, y = SEAT[cid]
            d = sc(cid, x=x, y=y, expr=expr, view="side" if cid == "c_tum" else "front", facing=1)
            d.update(over.get(cid, {}))
            out.append(d)
        return out

    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="carflood", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="night",
                 rain=0.5, water=True, waterMax=50)
        s.update(kw)
        shots.append(s)

    rel = lambda li, wi, sl, sw: round(at(li, wi) - at(sl, sw), 2)  # noqa: E731
    # 1 Chacha turns the key, engine coughs
    shot(0, 0, "closeup", "dolly-in", family("scared", c_chacha={"expr": "smug", "arm": "point"}, c_tum={"view": "three", "facing": -1, "expr": "shocked"}),
         focus="c_chacha", tilt=-3, fx={"shake": rel(0, W(0, "ghumate"), 0, 0)}, action="Chacha turns the key; the engine coughs", visual="chacha suni chaabi ghumate")
    # 2 macro: water sucked into the engine
    shot(0, W(0, "engine"), "macro", "push-in", [], prop=dict(kind="engine", text="", noHand=True), rain=0, action="water sucked into the engine",
         visual="engine paani kheench")
    # 3 Chacha keeps trying
    shot(1, 0, "low", "push-in", family("scared", c_chacha={"expr": "angry", "arm": "point"}), zoom=0.85, camX=100, tilt=4,
         fx={"punch": rel(1, W(1, "chal"), 1, 0)}, action="Chacha keeps turning the key, nothing", visual="arre chal")
    # 4 the dead car, water rising
    shot(2, 0, "wide", "pull-out", family("scared"), zoom=0.78, camX=0, rain=True, tumX=TUMX, waterMax=58, action="dead car, water rising",
         visual="engine paani hamesha band")
    # 5 Mummy pushes the door
    shot(3, 0, "closeup", "push-in", family("scared", c_mummy={"expr": "angry", "arm": "knock"}), focus="c_mummy",
         action="Mummy pushes the door", visual="mummy suni")
    # 6 macro: pressure holds the door
    shot(3, W(3, "paani"), "macro", "drift", [sc("c_mummy")], prop=dict(kind="doorpanel", text=""), rain=0, action="water pressure holds the door",
         visual="bahar paani darwaze dabaye")
    # 7 Mummy struggles
    shot(4, 0, "medium", "drift", family("scared", c_mummy={"expr": "angry", "arm": "knock"}), zoom=0.95, camX=-120, focus="c_mummy",
         fx={"shake": 0.05}, waterMax=52, action="Mummy strains, door doesn't move", visual="khul kyun nahi")
    # 8 cutaway: water outside, air inside, arrows
    shot(5, 0, "wide", "crane", family("scared"), zoom=0.95, camX=0, camY=-560, rain=True, pressure=True, waterMax=60, action="water pressure on the door",
         visual="gaadi poori paani bhar darwaza")
    # 9 the answer: Bunty
    teen = W(6, "teen")
    shot(6, teen, "closeup", "push-in", family("scared", c_bunty={"expr": "happy", "arm": "point"}), focus="c_bunty", tilt=-3,
         action="Bunty smiles; 3 gets the tick", visual="sahi jawaab teen bunty")
    # 10 macro: the window switch
    shot(7, W(7, "turant"), "macro", "push-in", [sc("c_tum")], prop=dict(kind="winswitch", text=""), rain=0, action="window switch pressed",
         visual="turant khidki neeche")
    # 11 the window rolls down, Tum climbs out, Bunty points
    shot(8, 0, "medium", "dolly-in", family("happy", only=["c_bunty", "c_mummy", "c_chacha"], c_bunty={"arm": "point"}, c_chacha={"expr": "angry", "arm": "point"})
         + [sc("c_tum", x=0.5, y=-71, view="three", facing=1, expr="scared", arm="up", front=True, clipY=-480, riseAt=1.1, rise=240)],
         zoom=0.78, camX=80, camY=-560, winDown=0.0, tumX=None, waterMax=54, action="window down, everyone climbs out", visual="papa pehle khidki phir baahar")
    # 12 everyone safe on the roof (except Chacha), shoutout card
    roof = [sc("c_bunty", x=-0.55, y=-800, view="front", expr="happy", arm="up"), sc("c_mummy", x=-0.12, y=-800, view="front", expr="happy"),
            sc("c_tum", x=0.35, y=-800, view="three", facing=-1, expr="happy", arm="point")]
    shot(9, 0, "top", "pull-out", roof + family("smug", only=["c_chacha"], c_chacha={"arm": "point"}), zoom=0.62, camY=-780, rain=True, winDown=True,
         waterMax=62, action="family safe on the roof; shoutout", visual="sahi jawaab doston shoutout")
    # 13 punchline: back inside, Chacha still turning the key
    shot(10, 0, "closeup", "dolly-in", family("smug", only=["c_chacha"], c_chacha={"arm": "point"}), focus="c_chacha", winDown=True, waterMax=54,
         fx={"punch": rel(10, W(10, "ghuma"), 10, 0)}, action="Chacha alone, still turning the key", visual="aur chacha abhi chaabi ghuma")
    for s in shots:
        if s.get("tumX") is None:
            s.pop("tumX", None)

    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 1.6, 2)
    t_ek = at(2, W(2, "band"))
    t_do = at(5, W(5, "khulega"))
    t_teen = at(6, teen)
    p["hud"] = dict(
        series="Gyan", tag="Gyan #2 · Part 2", tagIcon="bulb",
        objective=dict(text="SABKO GAADI SE BAAHAR NIKAALO", **{"from": 0.0}),
        meter=dict(label="PAANI", keys=[[0, 60], [at(3, 0), 66], [at(6, 0), 72], [at(8, 0), 78], [end_t + 2, 85]]),
        options=[dict(n=1, text="ENGINE START KARO", at=0.0, mark=dict(at=round(t_ek, 2), ok=False)),
                 dict(n=2, text="DARWAZA KHOLO", at=0.0, mark=dict(at=round(t_do, 2), ok=False)),
                 dict(n=3, text="KHIDKI SE NIKLO", at=0.0, hi=[[t_teen, t_teen + 1.2]], mark=dict(at=round(t_teen, 2), ok=True))],
        cards=[dict(lines=["PART 2:", "JAWAAB"], accent="#7ee08a", **{"from": 0.0}, to=1.6, y=380, size=90),
               dict(lines=["ENGINE KHATAM!"], accent="#ff4d4d", **{"from": round(at(2, W(2, "hamesha")), 2)}, to=round(at(3, 0), 2), y=380, size=86),
               dict(lines=["SAHI JAWAAB: 3"], accent="#7ee08a", **{"from": round(t_teen, 2)}, to=round(at(7, W(7, "turant")), 2), y=380, size=90),
               dict(lines=["SHOUTOUT!"] + WINNERS, accent="#ffd23f", **{"from": round(at(9, 0), 2)}, to=round(at(10, 0), 2), y=360, size=58)],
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

    out = [
        snd("a_rain", "Heavy rain bed", "ambience", 0, "rain", under=20),
        snd("a_ign1", "Key turns, engine coughs", "cue", at(0, W(0, "ghumate")), "ignition", until=at(0, W(0, "ghumate")) + 2.2, under=8),
        snd("a_bubbles", "Water into the engine", "cue", at(0, W(0, "engine")), "bubbles", until=at(1, 0), under=8),
        snd("a_ign2", "Chacha tries again", "cue", at(1, 0), "ignition", until=at(2, 0), under=9),
        snd("a_window", "Power window rolls down", "cue", at(8, 0), "window", under=6),
        snd("a_splash", "Climbing out into the water", "cue", at(8, 0) + 1.6, "splash", under=8),
        snd("a_thunder", "Thunder on the shoutout", "cue", at(9, 0) - 0.3, "thunder", start=1.1, under=12),
        snd("a_ign3", "Chacha still turning the key", "gag", at(10, W(10, "ghuma")), "ignition", until=end_t + 1.5, under=7),
    ]
    credits = ["# CREDITS · Gyan #2 · Part 2 (Jawaab)", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
