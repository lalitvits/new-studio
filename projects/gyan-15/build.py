"""Gyan #15: cues for scene.js, HUD and sounds on the word clock (called by make_project.py)."""
import json
import os
import re
import subprocess


def build(p, tmp, HERE, NAME):
    clock = p["voice"]["clock"]
    words = [l["text"].split() for l in p["script"]["lines"]]
    tokens = [(li, wi) for li, ws in enumerate(words) for wi, _ in enumerate(ws)]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731

    def W(line, w, nth=0):
        return at(line, [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth])

    end_t = clock[-1]["end"]
    card = round(end_t + 0.42, 2)
    a = dict(slip=W(0, "slip"), gayi=W(0, "gayi"), rider=W(1, "Rider"), helmet=W(1, "helmet"), sadak=W(1, "sadak"), behosh=W(1, "behosh"), uski=W(1, "uski"), saans=W(1, "saans"),
             par=W(1, "par", 1), traffic1=W(1, "traffic"), log=W(1, "log"), scr=W(1, "chillane"),
             l3=at(2, 0), utaaro=W(2, "utaaro"), ghutan=W(2, "ghutan"), saans2=W(2, "saans"),
             l4=at(3, 0), bas=W(3, "bas"), footpath=W(3, "footpath"), side=W(3, "side"), lita=W(3, "lita"),
             l5=at(4, 0), hilao=W(4, "na", 1), visor=W(4, "Visor"), kholo=W(4, "kholo"), traffic=W(4, "traffic"), roko=W(4, "roko"), n108=W(4, "108"), bulao=W(4, "bulao"),
             l6=at(5, 0), galti=W(5, "galti"), tum=W(5, "tum"), one=W(5, "1"), two=W(5, "2"), ya=W(5, "ya", 1), three=W(5, "3"),
             dost=at(6, 0), roz=W(6, "roz"), l8=at(7, 0), follow=W(7, "Follow"), fkaro=W(7, "karo"), aur=W(7, "Aur"), comment=W(7, "comment"), card=card)
    a = {k: round(v, 2) for k, v in a.items()}
    p["series"]["cues"] = a
    last = len(words[7]) - 1
    shot = lambda n, line, word, off, place, act: dict(id=f"s{n}", trigger=dict(line=line, word=word), offset=round(off, 2), place=place, angle="medium", move="drift", chars=[],  # noqa: E731
                                                       prop=dict(kind="none", text=""), sign="", signX=-0.48, action=act, visual="", fg="", bg="", light="day")
    p["shots"] = [shot(1, 0, 0, 0, "world3d", "one continuous 3D scene, see scene.js"), shot(2, 7, last, card - at(7, last), "mascot", "end card")]
    total = round(card + 1.9, 2)
    p["voice"]["audioDuration"] = total
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #15", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!",
        phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": a["l3"]}), dict(phase="CTA", **{"from": a["l8"]}), dict(phase="OUTRO", **{"from": card})],
        objective=dict(text="RIDER KI JAAN BACHAO"),
        meter=dict(label="KHATRA", targets=[dict(at=0, to=50), dict(at=a["traffic1"], to=60), dict(at=a["l3"], to=65), dict(at=a["l4"], to=77), dict(at=a["l5"], to=90), dict(at=a["tum"], to=95)]),
        options=[dict(n=1, text="HELMET UTAAR KAR HAWA DO", at=round(a["l3"] + 0.1, 2), hi=[[a["one"], a["two"]]]),
                 dict(n=2, text="UTHA KAR SIDE MEIN LITAO", at=round(a["l4"] + 0.1, 2), hi=[[a["two"], a["ya"]]]),
                 dict(n=3, text="VISOR KHOLO + TRAFFIC ROKO", at=round(a["l5"] + 0.1, 2), hi=[[a["ya"], round(a["three"] + 0.5, 2)]])],
        cards=[dict(lines=["BIKE SLIP HO GAYI!"], accent="#ff4d4d", **{"from": -1}, to=a["rider"], y=350, size=100),
               dict(lines=["RIDER BEHOSH HAI,"], accent="#ff4d4d", **{"from": a["rider"]}, to=a["traffic1"], y=345, size=88),
               dict(lines=["SAANS CHAL RAHI HAI!"], **{"from": a["rider"]}, to=a["traffic1"], y=435, size=66),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": a["tum"]}, to=a["one"], y=360, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", pulse=True, **{"from": a["one"]}, to=round(a["dost"] - 0.3, 2), y=380, size=140),
               dict(lines=["US DOST KO BHEJO"], accent="#ffd23f", **{"from": a["dost"]}, to=a["l8"], y=355, size=98),
               dict(lines=["JO ROZ BIKE CHALATA HAI"], **{"from": a["dost"]}, to=a["l8"], y=450, size=62),
               dict(lines=["FOLLOW KARO!"], accent="#7ee08a", **{"from": a["l8"]}, to=a["aur"], y=335, size=106),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, pulse=True, **{"from": a["aur"]}, to=card, y=520, size=116)],
        followCta=dict(y=615, tapAt=a["fkaro"], to=a["aur"]),
    )
    p["sounds"] = sounds(HERE, NAME, a) if os.path.exists(os.path.join(HERE, "sfx", "sources.json")) else []
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, voice {end_t:.1f}s, total {total:.2f}s, {len(p['sounds'])} sounds")


def sounds(HERE, NAME, a):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-stream_loop", "5", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr  # looped: short cues are too short to measure once
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        kw.setdefault("gain", round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    FR = a["one"] - 0.08  # the freeze
    ALT = {"traffic": "honks", "helmetbreath": "breath"}  # stands in while a sound is not fetched; a missing crowd is left out
    pick = lambda k: k if k in src else ALT[k]
    whoosh = [("rider sits, down to the helmet", a["helmet"] - 0.3), ("up over the body", a["sadak"] + 0.1), ("down to the visor", a["saans"] - 0.5), ("over him to the traffic", a["par"] - 0.1), ("to the crowd", a["log"] - 0.12),
              ("to Bunty", a["l3"] - 0.3), ("to the strap", a["utaaro"] - 0.08), ("back to Bunty", a["saans2"] - 0.33), ("to Neta ji", a["l4"] - 0.28), ("to the shoulders", a["bas"] - 0.05), ("to the footpath", a["footpath"] - 0.12),
              ("back to Neta ji", a["lita"] - 0.1), ("to Dadi", a["l5"] - 0.28), ("to the visor", a["visor"] - 0.34), ("to the cars", a["traffic"] - 0.3), ("to the phone", a["n108"] - 0.3), ("crane up", a["l6"] - 0.05), ("down to Tum", a["tum"] - 0.33),
              ("to the friend", a["dost"] - 0.33), ("back to Tum", a["l8"] - 0.28)]
    out = [
        snd("a_skid", "Tyres slip", "cue", 0.0, "skid", under=9),
        snd("a_scrape", "Bike slides on the asphalt", "cue", 0.0, "scrape", until=a["gayi"] + 0.05, under=9),
        snd("a_impact", "Bike comes to rest", "cue", a["gayi"], "impact", under=11),
        snd("a_traffic", "City traffic", "ambience", 0.0, pick("traffic"), until=a["card"], under=24),
        snd("a_drone", "Low tension drone", "ambience", a["rider"], "drone", until=a["card"] + 0.35, under=21),
        snd("a_breath", "Breath inside the helmet", "cue", a["uski"], pick("helmetbreath"), until=a["par"], under=9),
        snd("a_honk1", "Cars honk", "cue", a["par"] + 0.15, "carhorn", until=a["l3"] - 0.3, under=13),
        *([snd("a_crowd1", "Crowd shouting", "cue", a["log"], "crowd", until=a["l3"], under=12)] if "crowd" in src else []),
        snd("a_honks", "Horns behind", "ambience", a["l3"], "honks", until=FR, under=23),
        snd("a_strap", "Hand grabs the strap", "cue", a["utaaro"] + 0.3, "click", gain=-6),
        snd("a_visor", "Visor clicks open", "cue", a["kholo"], "click", gain=-3),
        snd("a_honk2", "Horn, Dadi stops the cars", "cue", a["traffic"] + 0.1, "horn", under=13),
        snd("a_dial", "Phone dials", "cue", a["n108"] + 0.02, "dial", until=a["l6"], under=13),
        *([snd("a_crowd2", "Crowd pushes in", "ambience", a["l6"], "crowd", until=FR, under=18)] if "crowd" in src else []),
        snd("a_honk3", "Cars press closer", "cue", a["galti"], "carhorn", until=FR, under=16),
        snd("a_freeze", "Freeze hit", "cue", FR, "thud", under=7),
        snd("a_tick", "Countdown while you choose", "cue", FR + 0.25, "tick", until=a["dost"] - 0.3, under=13),
        snd("a_scooty", "Friend on the scooty", "cue", a["dost"] - 0.2, "scooty", until=a["l8"] - 0.2, under=16),
        snd("a_honk4", "Horns again", "cue", a["aur"], "honks", until=a["card"], under=17),
        snd("a_click", "Bulb clicks on", "cue", a["card"] + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", a["card"] + 0.36, "sting", under=4),
    ] + [snd(f"a_w{i}", "Camera " + n, "cue", t, "whoosh", until=t + 0.9, under=21) for i, (n, t) in enumerate(whoosh)]
    credits = ["# CREDITS \u00b7 Gyan #15 \u00b7 Bike Accident: Helmet Utaarein Ya Nahi?", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out
