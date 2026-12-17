#!/usr/bin/env python3
"""Gyan #2 · Baarish aur doobti gaadi (sample with a robotic placeholder voice).

1. builds the base project (script, characters, HUD)
2. makes the placeholder voice with espeak-ng (render/placeholder_voice.py) → word clock
3. builds the shot list on that clock and writes agyani-paheli-48.json

Run:  python3 projects/agyani-paheli-48/make_project.py
Swap in a real voice later: replace the .wav, put real word times in voice.clock, re-run the shot step.
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-02"

# (speaker, caption text in Roman, spoken text in Devanagari). Punctuation kept in the same places in both.
LINES = [
    ("NARRATOR", "Raat ke 11 baje bhaari baarish mein tumhari gaadi ek underpass mein phans gayi.",
     "रात के ग्यारह बजे भारी बारिश में तुम्हारी गाड़ी एक अंडरपास में फँस गई।"),
    ("NARRATOR", "Achanak engine band ho gaya aur chaaron taraf se paani tezi se bharne laga.",
     "अचानक इंजन बंद हो गया और चारों तरफ़ से पानी तेज़ी से भरने लगा।"),
    ("NARRATOR", "Ab paani khidkiyon tak pahunch chuka hai aur gaadi dheere-dheere doob rahi hai!",
     "अब पानी खिड़कियों तक पहुँच चुका है और गाड़ी धीरे-धीरे डूब रही है!"),
    ("CHACHA", "Bhai, chaabi ghumao aur reverse gear mein gaadi kheench kar baahar nikaalo!",
     "भाई, चाबी घुमाओ और रिवर्स गियर में गाड़ी खींच कर बाहर निकालो!"),
    ("MUMMY", "Nahi! Sab milkar darwaze ko zor se dhakka do, khul jayega toh tair kar nikal jayenge!",
     "नहीं! सब मिलकर दरवाज़े को ज़ोर से धक्का दो, खुल जाएगा तो तैर कर निकल जाएँगे!"),
    ("BUNTY", "Papa, battery abhi chal rahi hai! Turant power window neeche karo aur khidki se baahar niklo!",
     "पापा, बैटरी अभी चल रही है! तुरंत पावर विंडो नीचे करो और खिड़की से बाहर निकलो!"),
    ("NARRATOR", "Paani sar tak aa raha hai, tum kiski sunoge? 1, 2 ya 3?",
     "पानी सर तक आ रहा है, तुम किसकी सुनोगे? एक, दो या तीन?"),
    ("NARRATOR", "Yeh video us dost ko bhejo jo baarish mein bhi gaadi bhagata hai!",
     "ये वीडियो उस दोस्त को भेजो जो बारिश में भी गाड़ी भगाता है!"),
    ("NARRATOR", "Sabse pehle sahi jawaab aur uski wajah likhne walon ka naam kal Part 2 mein loonga.",
     "सबसे पहले सही जवाब और उसकी वजह लिखने वालों का नाम कल पार्ट टू में लूँगा।"),
]
# Gemini TTS voices + acting notes (used with --voice gemini)
GEMINI_VOICES = {
    "NARRATOR": ["Puck", "Say in a fast, urgent, dramatic voice"],
    "CHACHA": ["Algenib", "Say loudly and overconfidently, like a bossy uncle"],
    "MUMMY": ["Kore", "Say fast and loud, in a panicked voice"],
    "BUNTY": ["Leda", "Say excitedly, like a quick-thinking young boy"],
}
VOICES = {"NARRATOR": ["hi+m3", 178, 45], "CHACHA": ["hi+m1", 165, 30], "MUMMY": ["hi+f3", 172, 62], "BUNTY": ["hi+f4", 180, 85]}


def C(cid, name, **kw):
    base = dict(id=cid, name=name, brief="", age="adult", body="slim", height=1, head="round", hair="short", eyes="round",
                skin="#d9a07a", hairColor="#1c140f", shirt="#8d99ae", pants="#495057", accent="#ffd23f", accessory="none",
                captionColor="#ffffff", direction="", locked=True)
    base.update(kw)
    return base


CHARS = [
    C("c_chacha", "Chacha", brief="45, overconfident uncle; wants to drive out; hook: bald head, big moustache, green kurta",
      body="round", hair="bald", hairColor="#2b2118", skin="#c98d68", shirt="#2e8b57", pants="#f8f4e8", accessory="mustache",
      captionColor="#7ee08a", direction="loud, sure of himself", locked=False),
    C("c_mummy", "Mummy", brief="40, quick and practical; wants to push the door; hook: long hair, pink saree, bindi",
      hair="long", hairColor="#1c140f", skin="#e0a982", shirt="#e5679a", pants="#e5679a", accent="#ffd23f",
      accessory="sash+bindi", captionColor="#ffa6c9", direction="panicked, fast", locked=False),
    C("c_bunty", "Bunty", brief="9, the clever kid; has the right idea; hook: spiky hair, yellow shirt, red neckerchief",
      age="child", hair="messy", skin="#e8b08a", shirt="#ffd23f", pants="#3d5a99", accent="#e63946", accessory="scarf",
      captionColor="#ffd23f", direction="kid, quick, sure"),
    C("c_tum", "Tum", brief="you (Papa), the driver; hook: grey kurta, hands on the wheel", shirt="#8d99ae", pants="#495057"),
]


def base_project():
    return {
        "id": "p_gyan02", "name": "Gyan #2 · Baarish aur doobti gaadi", "created": "2026-12-16T00:00:00Z",
        "series": {"name": "Gyan", "outline": 5, "ink": "#1f1a2e", "font": "Baloo 2, Arial Rounded MT Bold, Arial Black, sans-serif",
                   "palette": ["#1b1f5e", "#3d4250", "#e63946", "#ffd23f", "#34608c", "#8d99ae", "#2e8b57", "#e5679a", "#7ee08a", "#f8f4e8"],
                   "captionColors": {"NARRATOR": "#ffffff", "CHACHA": "#7ee08a", "MUMMY": "#ffa6c9", "BUNTY": "#ffd23f"}, "shake": 0.2},
        "ideas": [{"title": "Car stalls in a flooded underpass at night; whose advice gets you out?", "feeling": "suspense",
                   "structure": "situation → 3 advisers → viewer picks", "pain": "monsoon flooding is real every year",
                   "sendTo": "the friend who drives fast in the rain", "hero": "you, the driver", "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan #2 · Baarish aur doobti gaadi", "limit": 60, "wps": 2.7,
                   "frame0": "The family's red car (TUM at the wheel) drives into a flooded underpass in heavy rain and stalls",
                   "feeling": "suspense", "hookText": "", "ending": "Freeze on the driver's face, 1-2-3 flashing; ends on PART 2 KAL over the sinking car.",
                   "drift": "Script as given by the creator; product plug and mascot removed on request. Emoji drawn as plain text.",
                   "lines": [{"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""} for sp, tx, vt in LINES],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": CHARS,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "placeholderVoices": VOICES, "geminiVoices": GEMINI_VOICES},
        "shots": [], "sounds": [],
        "post": {"title": "Underpass mein doobti gaadi, tum kiski sunoge?", "description": "1, 2 ya 3? Comment karo wajah ke saath. #gyan #monsoon #shorts",
                 "hashtags": "#gyan #monsoon #survival #shorts", "ask": "Us dost ko bhejo jo baarish mein bhi gaadi bhagata hai", "coverTime": 37.0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }


def main():
    p = base_project()
    tmp = os.path.join(HERE, NAME + ".json")
    json.dump(p, open(tmp, "w"), ensure_ascii=False)
    engine = "gemini_voice.py" if "--voice" in sys.argv and sys.argv[sys.argv.index("--voice") + 1] == "gemini" else "placeholder_voice.py"
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True)
    p = json.load(open(tmp))
    clock = p["voice"]["clock"]
    tokens = [(li, wi) for li, l in enumerate(p["script"]["lines"]) for wi, _ in enumerate(l["text"].split())]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731
    end_t = clock[-1]["end"]

    SEAT = {"c_bunty": (-0.75, -252), "c_mummy": (-0.385, -71), "c_chacha": (0.115, -85), "c_tum": (0.5, -71)}

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    def family(expr="scared", **over):
        out = []
        for cid in ["c_bunty", "c_mummy", "c_chacha", "c_tum"]:
            x, y = SEAT[cid]
            d = sc(cid, x=x, y=y, expr=expr, view="side" if cid == "c_tum" else "front", facing=1)
            d.update(over.get(cid, {}))
            out.append(d)
        return out

    shots = []

    def shot(line, word, place, angle, move, chars=(), offset=0, **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="night")
        s.update(kw)
        shots.append(s)

    TUMX = 0.5 * 520
    L = lambda li, wi, sl, sw, extra=0.0: round(at(li, wi) - at(sl, sw) + extra, 2)  # noqa: E731
    shot(0, 0, "carflood", "wide", "pan-right", family("neutral"), zoom=0.8, camX=-150, rain=True, lights=True, water=True, tumX=TUMX,
         carMove={"from": -700, "dur": 3.0}, action="car drives into the flooded underpass", visual="raat baarish gaadi")
    shot(0, 10, "carflood", "low", "push-in", family("shocked"), rain=True, lights=True, water=True, tumX=TUMX, camX=-200, zoom=0.9,
         action="splash, the car stops dead under the UNDERPASS sign", visual="underpass phans")
    shot(1, 0, "dash", "pov", "push-in", [], outside="underpass", rain=True, water=True, warn="ENGINE", fx={"key": L(1, 1, 1, 0)},
         action="key turns, nothing; ENGINE warning", visual="achanak engine band")
    shot(1, 6, "carflood", "wide", "pull-out", family("scared"), zoom=0.75, camX=0, rain=True, water=True, tumX=TUMX,
         action="water pours in from all sides", visual="chaaron taraf paani")
    shot(2, 0, "carflood", "medium", "drift", family("scared"), zoom=0.8, rain=0.6, water=True, waterMax=58, tumX=TUMX,
         action="water at the windows", visual="khidkiyon gaadi doob")
    shot(3, 0, "carflood", "closeup", "push-in", family("scared", c_chacha={"expr": "smug", "arm": "point"}), focus="c_chacha",
         rain=0.4, water=True, waterMax=58, action="Chacha: start it, reverse out", visual="chacha bhai chaabi")
    shot(3, 4, "carflood", "macro", "push-in", [sc("c_tum")], prop=dict(kind="gear", text=""), action="hand on the gear stick, R",
         visual="reverse gear ghumao")
    shot(4, 0, "carflood", "closeup", "push-in", family("scared", c_mummy={"expr": "angry", "arm": "knock"}), focus="c_mummy",
         rain=0.4, water=True, waterMax=58, action="Mummy: push the door", visual="mummy nahi")
    shot(4, 3, "carflood", "macro", "drift", [sc("c_mummy")], prop=dict(kind="doorpanel", text=""), action="the door won't move against the water",
         visual="darwaze dhakka khul tair")
    shot(5, 0, "carflood", "closeup", "push-in", family("scared", c_bunty={"expr": "happy", "arm": "point"}), focus="c_bunty",
         rain=0.4, water=True, waterMax=58, action="Bunty: battery still works", visual="bunty papa battery")
    shot(5, 7, "carflood", "macro", "push-in", [sc("c_tum")], prop=dict(kind="winswitch", text=""), action="power-window switch glowing",
         visual="power window khidki niklo")
    shot(6, 0, "carflood", "closeup", "push-in", family("scared", c_tum={"view": "three", "facing": -1, "expr": "scared"}), focus="c_tum",
         rain=0.4, water=True, waterMax=64, action="freeze on the driver: 1, 2 or 3?", visual="paani sar tum")
    shot(7, 0, "carflood", "wide", "pan-left", family("scared"), zoom=0.75, camX=0, rain=True, water=True, tumX=TUMX,
         action="only the roof above water", visual="video dost")
    shot(8, 0, "carflood", "top", "pull-out", family("thinking"), zoom=0.8, rain=0.6, water=True, tumX=TUMX,
         action="comment card, Part 2 tomorrow", visual="sahi jawaab wajah naam part")
    ek, do_, teen = at(6, 9), at(6, 10), at(6, 12)
    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 1.4, 2)
    p["hud"] = dict(
        series="Gyan", tag="Gyan #2", tagIcon="bulb",
        objective=dict(text="SABKO GAADI SE BAAHAR NIKAALO", **{"from": 0.0}),
        meter=dict(label="PAANI", keys=[[0, 5], [at(1, 0), 10], [at(2, 0), 15], [at(3, 0), 35], [at(5, 0), 50], [at(6, 0), 60],
                                         [at(6, 4), 80], [at(8, 0), 85], [end_t + 2, 85]]),
        options=[dict(n=1, text="ENGINE START KARO", at=round(at(3, 1), 2), hi=[[ek, do_]]),
                 dict(n=2, text="DARWAZA KHOLO", at=round(at(4, 1), 2), hi=[[do_, teen]]),
                 dict(n=3, text="KHIDKI SE NIKLO", at=round(at(5, 6), 2), hi=[[teen, teen + 1.0]])],
        cards=[dict(lines=["UNDERPASS MEIN", "DOOBTI GAADI!"], accent="#7ec8ff", **{"from": 0.0}, to=round(at(0, 10), 2), y=380, size=84),
               dict(lines=["ENGINE BAND!"], accent="#ff4d4d", **{"from": round(at(1, 2), 2)}, to=round(at(1, 6), 2), y=380, size=90),
               dict(lines=["TUM KISKI SUNOGE?"], accent="#ffd23f", **{"from": round(at(6, 6), 2)}, to=round(at(6, 9), 2), y=380, size=80),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(at(6, 9), 2)}, to=round(at(7, 0), 2), y=380, size=110),
               dict(lines=["COMMENT: 1, 2 YA 3", "+ WAJAH"], accent="#7ee08a", **{"from": round(at(8, 0), 2)}, to=round(at(8, 12), 2), y=380, size=70),
               dict(lines=["PART 2 KAL"], accent="#7ee08a", **{"from": round(at(8, 12), 2)}, to=round(end_t + 2, 2), y=380, size=96)],
    )
    # Real CC0 recordings from Freesound (see sfx/sources.json and CREDITS.md). Times are absolute seconds.
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))
    import math  # the renderer flashes lightning every 7.3 s in rain shots: use the flash inside the freeze shot
    lo, hi = at(6, 0), at(7, 0)
    flash2 = next((7.3 * k for k in range(1, 20) if lo <= 7.3 * k < hi), 7.3 * math.ceil(lo / 7.3))

    def snd(sid, name, kind, at_s, key, until="", **kw):
        m = src[key]
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(at_s, 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    p["sounds"] = [
        snd("a_rain", "Heavy rain bed", "ambience", 0, "rain"),
        snd("a_thunder1", "Thunder on the frame-0 lightning", "cue", 0, "thunder", start=1.1, gain=-10),
        snd("a_splash", "Car stops in the water", "cue", 2.3, "splash"),
        snd("a_wipers", "Wipers in the driver's view", "cue", at(1, 0), "wipers", until=at(1, 6), gain=-14),
        snd("a_ignition", "Key turns, engine won't start", "cue", at(1, 1), "ignition", until=at(1, 1) + 2.3),
        snd("a_thunder2", "Thunder on the lightning during 1, 2 ya 3", "cue", flash2, "thunder", start=1.1, gain=-10),
    ]
    credits = ["# CREDITS · Gyan #2 · Baarish aur doobti gaadi", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: " + ("Gemini text-to-speech (render/gemini_voice.py)." if p["voice"].get("engine", "").startswith("gemini")
                               else "placeholder made with espeak-ng (render/placeholder_voice.py).")]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s")


if __name__ == "__main__":
    main()
