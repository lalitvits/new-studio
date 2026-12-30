"""Gyan #14: shots, HUD and sounds on the word clock (called by make_project.py)."""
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
        return [i for i, x in enumerate(words[line]) if re.sub(r"\W", "", x).lower().startswith(w.lower())][nth]

    end_t = clock[-1]["end"]
    R2 = lambda x: round(x, 2)  # noqa: E731
    shots = []

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="three", expr="neutral", arm="down", held="none", look=0, armNow=True)
        d.update(kw)
        return d

    def shot(line, word, angle, move, chars=(), offset=0, place="kitchen", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 noKadhai=True, fgClear=True)
        s.update(kw)
        shots.append(s)

    # adult faces at world y about -646, Dadi's about -600, Bunty's -491. F() puts that face at `screen` px from the top
    def F(x, face, z, screen=740):
        return [dict(x=x, y=round(face + (960 - screen) / z), z=round(z, 2))]

    who = lambda cid: lambda e, x, f=1, **kw: sc(cid, **dict(dict(x=x, facing=f, expr=e), **kw))  # noqa: E731
    NE, DA, BU, TU, RO = (who(c) for c in ("c_neta", "c_dadi", "c_bunty", "c_tum", "c_rohan"))
    mac = lambda k, **kw: dict(chars=[], prop=dict(kind=k, text="", noHand=True, **kw))  # noqa: E731
    pot = lambda x=0, s=0.54, **kw: dict(x=x, y=-262, s=s, **kw)  # the cooker on the front counter  # noqa: E731
    tong = dict(arm="reach", reach=dict(x=190, y=-690), held="chimta")

    # 1 frame 0: Tum screams behind the shaking cooker
    shot(0, 0, "closeup", "drift", [TU("scream", -0.19, 1, arm="head")], cooker=pot(0), path=[dict(x=0, y=-550, z=2.02)], fx={"shake": 0.05},
         action="Tum screams, the cooker shakes, steam from the rubber", visual="daal cooker banate achanak")
    shot(0, W(0, "cooker"), "macro", "push-in", action="the whistle is stuck", visual="cooker seeti jaam", **mac("realwhistle"))
    # 3-6 gas off, rubber swells, hiss, lid shakes
    shot(1, 0, "macro", "drift", offset=-0.1, action="the knob turns to OFF, the flame dies", visual="turant gas band", **mac("realknobcook"))
    shot(1, W(1, "par"), "macro", "push-in", action="the rubber ring is squeezed out sideways", visual="rubber side phoolne", **mac("realgasket"))
    shot(1, W(1, "tez"), "low", "drift", [TU("scared", 0.16, -1, arm="throat")], tilt=-5, cooker=pot(-90, 0.62), path=F(-10, -646, 1.95, 760), fx={"shake": 0.06},
         action="Tum backs away from the hissing cooker", visual="phuss-phuss awaaz")
    shot(1, W(1, "aur"), "macro", "push-in", action="the lid jumps on its rim", visual="dhakkan kaamp", **mac("reallid"))
    # 7-9 Neta ji
    shot(2, 0, "closeup", "drift", [NE("smug", -0.16, 1, **tong)], cooker=pot(190, 0.5, sides=[1]), path=F(0, -660, 1.8, 720), action="Neta ji with the tongs", visual="neta chimte seeti")
    shot(2, W(2, "seeti"), "macro", "push-in", action="option 1: tongs on the whistle", visual="halke uthao chimta", **mac("realchimta"))
    shot(2, W(2, "nikalte"), "closeup", "drift", [NE("smug", 0.0, 1, **tong)], cooker=pot(260, 0.5, sides=[1]), path=F(30, -660, 2.3, 760), tilt=3, action="Neta ji is sure", visual="bhap sab shaant")
    # 10-12 Dadi
    shot(3, 0, "closeup", "drift", [DA("shocked", -0.12, 1, arm="point")], cooker=pot(-230, 0.5, sides=[-1]), path=F(20, -600, 1.9, 720), action="Dadi points to the door", visual="dadi khabardaar chhua")
    shot(3, W(3, "Kitchen"), "macro", "drift", action="option 2: out through the door", visual="kitchen seedha baahar", **mac("realbahar"))
    shot(3, W(3, "bhaago"), "closeup", "drift", [DA("angry", 0.0, 1, arm="wave")], cooker=pot(-270, 0.5, sides=[-1]), path=F(20, -600, 2.4, 760), tilt=-3, action="Dadi is sure", visual="bhaago")
    # 13-15 Bunty
    shot(4, 0, "low", "drift", [BU("angry", -0.14, 1, arm="shrug")], cooker=pot(200, 0.42, sides=[1]), path=F(10, -491, 2.1, 720), tilt=4, action="Bunty: it will burst", visual="bunty rukne phatega")
    shot(4, W(4, "Sink"), "macro", "push-in", action="option 3: into the sink, cold water", visual="sink thanda paani", **mac("realsinkcooker"))
    shot(4, W(4, "paani"), "closeup", "drift", [BU("smug", 0.0, 1, arm="point")], cooker=pot(240, 0.42, sides=[1]), path=F(20, -491, 2.6, 760), action="Bunty is sure", visual="chala do")
    # 16-18 pressure 98 %, TUM, 1 2 3
    shot(5, 0, "medium", "drift", offset=-0.48, chars=[TU("scream", 0.42, -1, arm="head")], cooker=pot(-135, 0.6, liftAt=0.4, steam=0.8, steamPre=0.3, sides=[-1]), path=[dict(x=20, y=-420, z=1.34)], fx={"shake": 0.08},
         action="steam fills the kitchen, the cooker lifts off the burner", visual="pressure badh raha")
    shot(5, W(5, "tum"), "closeup", "drift", [TU("scared", 0, 1, arm="throat")], cooker=pot(0, 0.54, steam=0.45, steamPre=2), path=F(0, -646, 1.9, 830), action="TUM, frozen at the stove", visual="tum kiski sunoge")
    shot(5, W(5, "1"), "wide", "drift", [NE("smug", -0.62, 1, **dict(tong, reach=dict(x=150, y=-700))), DA("angry", -0.24, 1, arm="point"), TU("scared", 0.2, -1, arm="throat"), BU("angry", 0.6, -1, arm="point")],
         cooker=pot(-10, 0.5, steam=0.35, steamPre=2, sides=[]), path=F(0, -646, 1.22, 800), action="everybody waits: 1, 2 or 3", visual="1 2 ya 3")
    # 19 the friend who cooks for himself
    shot(6, 0, "medium", "drift", [RO("happy", -0.3, 1, arm="reach", reach=dict(x=200, y=-600), held="jhara")], noKadhai=False, path=F(-40, -646, 1.75, 800), action="the friend who cooks for himself", visual="dost bhejo khud khana banata")
    # 20 follow, 21 the comment ask over Tum
    shot(7, 0, "closeup", "drift", [TU("scared", 0.0, 1, arm="shrug")], cooker=pot(0, 0.44, steam=0.4, steamPre=2), path=F(0, -646, 1.7, 960), tilt=-3, action="follow for the answer", visual="kal jawaab follow")
    shot(7, W(7, "Aur"), "medium", "drift", [TU("scream", 0.0, 1, arm="head")], cooker=pot(0, 0.42, liftAt=0, steam=0.85, steamPre=2), path=F(0, -646, 1.7, 1010), fx={"shake": 0.05}, action="COMMENT KARO 1, 2 YA 3", visual="comment karo 1 2 3")
    last = len(words[7]) - 1
    card_off = R2(end_t - at(7, last) + 0.45)
    shot(7, last, "medium", "drift", [], place="mascot", offset=card_off, action="end card", visual="")
    # everything before the end card is one flight through the 3D kitchen (scene.js); the shots above only keep the beats and their words
    for s in shots[:-1]:
        s.update(place="world3d", chars=[], prop=dict(kind="none", text=""))
        for k in ("cooker", "path", "tilt", "fx"):
            s.pop(k, None)

    p["shots"] = shots
    card_t = at(7, last) + card_off
    total = R2(card_t + 1.9)
    p["voice"]["audioDuration"] = total
    o1, o2, o3, pr = at(2, 0), at(3, 0), at(4, 0), at(5, 0) - 0.48
    tum, q123, share, fo, cm = at(5, W(5, "tum")), at(5, W(5, "1")), at(6, 0), at(7, 0), at(7, W(7, "Aur"))
    q2, q3 = at(5, W(5, "2")), at(5, W(5, "3"))
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #14", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas", endcard="v2", ask="COMMENT KARO: 1, 2 YA 3!",
        phases=[dict(phase="HOOK", **{"from": 0}), dict(phase="QUIZ_EVAL", **{"from": R2(o1)}), dict(phase="CTA", **{"from": R2(fo)}), dict(phase="OUTRO", **{"from": R2(card_t)})],
        objective=dict(text="BLAST HONE SE BACHO"),
        meter=dict(label="PRESSURE", targets=[dict(at=0, to=60), dict(at=R2(at(1, W(1, "par"))), to=66), dict(at=R2(at(1, W(1, "aur"))), to=71), dict(at=R2(o1), to=75),
                                              dict(at=R2(o2), to=84), dict(at=R2(o3), to=92), dict(at=R2(pr), to=98)]),
        options=[dict(n=1, text="CHIMTE SE SEETI UTHAO", at=R2(o1 + 0.1), hi=[[R2(q123), R2(q2)]]),
                 dict(n=2, text="CHHUO MAT, BAAHAR BHAAGO", at=R2(o2 + 0.1), hi=[[R2(q2), R2(q3)]]),
                 dict(n=3, text="SINK MEIN THANDA PAANI", at=R2(o3 + 0.1), hi=[[R2(q3), R2(q3 + 0.45)]])],
        cards=[dict(lines=["COOKER PHATNE WALA HAI!"], accent="#ff4d4d", **{"from": -1}, to=R2(at(1, W(1, "par"))), y=350, size=84),
               dict(lines=["GAS BAND, PHIR BHI KAAMP RAHA!"], **{"from": -1}, to=R2(at(1, W(1, "par"))), y=432, size=56),
               dict(lines=["TUM"], accent="#ffd23f", arrow=True, **{"from": R2(tum)}, to=R2(q123), y=360, size=120),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", pulse=True, **{"from": R2(q123)}, to=R2(share), y=400, size=140),
               dict(lines=["US DOST KO BHEJO"], accent="#ffd23f", **{"from": R2(share)}, to=R2(fo), y=355, size=98),
               dict(lines=["JO KHUD KHANA BANATA HAI"], **{"from": R2(share)}, to=R2(fo), y=450, size=62),
               dict(lines=["FOLLOW KARO!"], accent="#7ee08a", **{"from": R2(fo)}, to=R2(cm), y=335, size=106),
               dict(lines=["COMMENT KARO", "1, 2 YA 3"], accent="#7ee08a", arrow=True, pulse=True, **{"from": R2(cm)}, to=R2(card_t), y=520, size=116)],
        followCta=dict(y=615, tapAt=R2(at(7, W(7, "karo"))), to=R2(cm)),
    )
    p["sounds"] = sounds(HERE, NAME, at, W, card_t)
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, total {total:.2f}s, {len(p['sounds'])} sounds")


def sounds(HERE, NAME, at, W, card_t):
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        m = src[key]
        if "gain" not in kw:
            kw["gain"] = round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1)
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    pr, tum, fo, cm = at(5, 0) - 0.48, at(5, W(5, "tum")), at(7, 0), at(7, W(7, "Aur"))
    out = [
        snd("a_jet0", "Steam bursts from the cooker", "cue", 0.0, "jet", until=1.6, under=9),
        snd("a_steam", "Cooker hissing all through", "ambience", 0.0, "steam", until=at(6, 0), under=17),
        snd("a_rattle0", "Lid rattling", "cue", 0.0, "rattle", until=at(1, 0), under=13),
        snd("a_drone", "Low tension drone", "ambience", 0.2, "drone", until=card_t + 0.35, under=20),
        snd("a_off", "Gas knob clicks to OFF", "cue", at(1, 0) + 0.35, "click", gain=-5),
        snd("a_jet1", "Rubber gives way, steam jet", "cue", at(1, W(1, "par")), "jet", until=at(1, W(1, "aur")), under=11),
        snd("a_rattle1", "Lid jumping on its rim", "cue", at(1, W(1, "aur")), "rattle", until=at(2, 0), under=9),
        snd("a_tong", "Tongs touch the whistle", "cue", at(2, W(2, "halke")) + 0.15, "clank", under=12),
        snd("a_whoosh", "Out through the door", "cue", at(3, W(3, "Kitchen")) - 0.32, "whoosh", under=16),
        snd("a_tap", "Tap running on the cooker", "cue", at(4, W(4, "thanda")) - 0.04, "tap", until=pr + 0.14, under=13),
        snd("a_sink", "Cooker lands in the sink", "cue", at(4, W(4, "jaakar")) + 0.16, "clank", under=12),
        snd("a_fry", "Pakoras frying", "ambience", at(6, 0) - 0.1, "steam", until=fo - 0.25, under=19),
        snd("a_clank", "Cooker lifts off the burner", "cue", at(5, 0) + 0.02, "clank", under=6),
        snd("a_jet2", "Steam roars", "cue", pr, "jet", until=pr + 3.4, under=10),
        snd("a_alarm", "Distant alarm, panic rising", "ambience", tum, "alarm", until=at(6, 0), under=21),
        snd("a_tick", "Countdown while you choose", "cue", at(5, W(5, "1")), "tick", until=at(6, 0), under=14),
        snd("a_jet3", "Steam roars again", "cue", cm, "jet", until=card_t, under=14),
        snd("a_click", "Bulb clicks on", "cue", card_t + 0.3, "click", gain=-2),
        snd("a_sting", "End-card ding", "gag", card_t + 0.36, "sting", under=3),
    ]
    # every camera flight has its own soft whoosh, about 20 LU under the voice
    fly = [(2.0, "Dive to the whistle"), (3.68, "Down to the knob"), (5.12, "Up to the rubber ring"), (8.3, "Into the lid"), (at(2, 0) + 0.02, "Whip to Neta ji"), (at(2, W(2, "seeti")) + 0.05, "Down the tongs"),
           (at(2, W(2, "nikalte")) + 0.08, "Back up to his smile"), (at(3, 0) - 0.4, "Whip to Dadi"), (at(4, 0) - 0.42, "Whip to Bunty"), (at(4, W(4, "le")) - 0.2, "Along to the sink"), (pr + 0.0, "Under the cooker"),
           (at(5, W(5, "1")) - 0.22, "To number 1"), (at(5, W(5, "2")) - 0.2, "To number 2"), (at(5, W(5, "3")) - 0.18, "To number 3"), (at(6, 0) - 0.36, "Over to the friend"), (fo - 0.36, "Back to Tum"), (cm - 0.2, "Back to the whole kitchen")]
    out += [snd(f"a_fly{i + 1}", "Camera: " + n, "cue", t, "whoosh", under=20) for i, (t, n) in enumerate(fly)]
    credits = ["# CREDITS · Gyan #14 · Cooker Ki Seeti Jam Ho Gayi!", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {k}: {m['name']} by {m['username']}: {m['url']}" for k, m in src.items()]
    credits += ["", "Voice: Gemini text-to-speech, one request for the whole track (render/gemini_voice_batch.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out
