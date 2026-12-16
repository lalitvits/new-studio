#!/usr/bin/env python3
"""Builds agyani-paheli-47.json: the creator's own audio, re-animated in Shorts Studio.

Word clock: taken from the burned-in captions of the creator's video (each 2-3 word caption's start time,
measured frame by frame), words inside a caption spaced by their length. Accurate to about +-0.1 s.
Run:  python3 projects/agyani-paheli-47/make_project.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))

LINES = [
    ("NARRATOR", "Raat do baje paanch daakuon ne tumhare ghar ka darwaaza tod diya."),
    ("NARRATOR", "Sardaar ne sab loota aur poore parivaar ko maut ki saza suna di."),
    ("NARRATOR", "Tum sabko tumhari hi gaadi mein band kiya, lock tode aur battery nikaal li."),
    ("NARRATOR", "Phir bhoose mein aag laga ke bhaag gaye"),
    ("NARRATOR", "aur ab AC ki jaali se dhuaan andar bhar raha hai."),
    ("NETA JI", "Aage ka sheesha sabse bada hai, main laat maar ke todta hoon."),
    ("DADI", "Sab neeche jhuk ke saans rok lo, subah tak koi to aayega."),
    ("BUNTY", "Papa, seat belt ke lohe waale hisse se bagal ka sheesha todo."),
    ("NARRATOR", "Dhuaan badh raha hai. Tum kiski sunoge? Ek, do ya teen?"),
    ("NARRATOR", "Ye us dost ko bhejo jo gaadi mein hamesha aage baithta hai."),
    ("NARRATOR", "Sabse pehle sahi jawaab aur uski wajah likhne waalon ka naam kal Part 2 mein loonga."),
    ("NARRATOR", "Aisi musibat ke liye gaadi mein ek emergency hammer rakho. Link product tag mein hai, wahin se khareedo."),
]

# (caption start s, words in that caption) measured from the creator's video
CHUNKS = [(0.20, 3), (1.67, 3), (2.47, 3), (3.23, 3), (4.73, 3), (5.57, 3), (6.80, 3), (7.70, 3), (8.37, 1),
          (9.43, 3), (10.43, 3), (10.97, 3), (12.03, 3), (12.80, 2), (14.17, 3), (14.87, 3), (15.47, 3),
          (16.33, 3), (17.07, 3), (17.80, 3), (18.53, 1), (19.40, 3), (20.33, 3), (21.30, 3), (21.97, 3),
          (23.33, 3), (24.33, 3), (25.90, 3), (26.80, 3), (28.57, 3), (29.80, 3), (31.00, 3), (31.97, 3),
          (33.93, 3), (34.70, 3), (35.50, 3), (37.10, 2), (38.67, 3), (39.33, 3), (40.10, 3), (41.13, 3),
          (43.03, 3), (44.10, 3), (45.07, 3), (45.87, 3), (46.77, 3), (47.27, 1), (48.47, 3), (49.37, 3),
          (50.23, 3), (51.27, 1), (52.03, 3), (52.87, 3), (53.70, 2)]
END = 54.90

tokens = [(li, wi, w) for li, (_, text) in enumerate(LINES) for wi, w in enumerate(text.split())]
assert sum(n for _, n in CHUNKS) == len(tokens), (sum(n for _, n in CHUNKS), len(tokens))

clock, k = [], 0
for ci, (start, n) in enumerate(CHUNKS):
    stop = CHUNKS[ci + 1][0] if ci + 1 < len(CHUNKS) else END
    words = [tokens[k + j][2] for j in range(n)]
    want = [0.075 * len(w.strip('.,?')) + 0.12 for w in words]
    scale = min(1.0, (stop - start) * 0.95 / sum(want))
    t = start
    for d in want:
        clock.append({"t": round(t, 3), "end": round(t + d * scale * 0.95, 3)})
        t += d * scale
    k += n


def at(line, word):
    i = next(i for i, (li, wi, _) in enumerate(tokens) if li == line and wi == word)
    return clock[i]["t"]


def C(cid, name, **kw):
    base = dict(id=cid, name=name, brief="", age="adult", body="slim", height=1, head="round", hair="short", eyes="round",
                skin="#d9a07a", hairColor="#1c140f", shirt="#8d99ae", pants="#495057", accent="#ffd23f", accessory="none",
                captionColor="#ffffff", direction="", locked=True)
    base.update(kw)
    return base


chars = [
    C("c_dadi", "Dadi", brief="70, the grandmother; calm, says wait till morning; hook: white bun, round glasses, purple sash",
      body="round", height=0.88, hair="bun", hairColor="#f4f4f4", skin="#e2ad86", shirt="#f8f4e8", pants="#f8f4e8",
      accent="#8e5cc4", accessory="glasses+sash+bindi", captionColor="#d7b8ff", direction="old, slow, worried"),
    C("c_bunty", "Bunty", brief="9, the clever kid; has the right idea; hook: spiky hair, yellow shirt, red neckerchief",
      age="child", hair="messy", skin="#e8b08a", shirt="#ffd23f", pants="#3d5a99", accent="#e63946", accessory="scarf",
      captionColor="#ffd23f", direction="kid, quick, sure of himself"),
    C("c_neta", "Neta ji", brief="55, the uncle who acts first; hook: big moustache, red vest", body="stocky", skin="#d49a72",
      shirt="#c0392b", pants="#f8f4e8", accessory="mustache", captionColor="#7ee0ff", direction="loud, confident"),
    C("c_sardaar", "Sardaar", brief="the daaku leader; hook: red turban, huge moustache", body="tall", head="oval", hair="turban",
      accent="#d62828", skin="#c68b62", shirt="#8b1e2d", pants="#f2efe6", accessory="mustache", eyes="narrow"),
    C("c_daaku", "Daaku", brief="the leader's man; hook: brown turban, face cloth", hair="turban", accent="#6d4c41",
      skin="#c68b62", shirt="#5d4a3c", pants="#3e3229", accessory="mask", eyes="narrow"),
    C("c_tum", "Tum", brief="you (Papa), the driver; hook: grey kurta, hands on the wheel", shirt="#8d99ae", pants="#495057"),
]

# seats in the car (x in units of 520 px, y lifts each head into the window band)
SEAT = {"c_bunty": (-0.75, -252), "c_dadi": (-0.385, -150), "c_neta": (0.115, -99), "c_tum": (0.5, -71)}


def sc(cid, **kw):
    d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0)
    d.update(kw)
    return d


def family(expr="scared", dx=0.0, **over):
    out = []
    for cid in ["c_bunty", "c_dadi", "c_neta", "c_tum"]:
        x, y = SEAT[cid]
        d = sc(cid, x=round(x + dx, 3), y=y, expr=expr, view="side" if cid == "c_tum" else "front", facing=1)
        d.update(over.get(cid, {}))
        out.append(d)
    return out


def shot(line, word, place, angle, move, chars=(), offset=0, **kw):
    s = dict(id=f"s{len(SHOTS) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
             chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="night")
    s.update(kw)
    SHOTS.append(s)
    return s


def local(line, word, shot_line, shot_word, extra=0.0):
    return round(at(line, word) - at(shot_line, shot_word) + extra, 2)


SHOTS = []
TUMX = 0.5 * 520
# 0-3.2 frame 0: Dadi + Bunty at home, 2 a.m., something hits the door
shot(0, 0, "house", "medium", "push-in", [sc("c_dadi", x=-0.35, expr="scared", arm="head"), sc("c_bunty", x=0.3, expr="shocked")],
     zoom=0.82, camY=-470, action="2 baje: Dadi and Bunty jump awake", visual="raat baje ghar")
# door smashed on "tod"
shot(0, 9, "house", "wide", "pan-right",
     [sc("c_sardaar", x=-0.1, enterFrom=-1, expr="angry"), sc("c_daaku", x=-0.6, enterFrom=-1, expr="angry"),
      sc("c_dadi", x=0.65, expr="scared", arm="head"), sc("c_bunty", x=1.0, expr="shocked")],
     fx={"doorbreak": local(0, 10, 0, 9)}, action="door bursts open, five daaku walk in", visual="paanch daakuon darwaaza")
shot(1, 0, "house", "low", "rise", [sc("c_sardaar", x=0, expr="smug", arm="carry", held="sack"), sc("c_daaku", x=0.8, view="three", expr="smug", held="sack", arm="carry")],
     action="Sardaar with the loot sack", visual="sardaar loota sab")
shot(1, 6, "house", "closeup", "push-in", [sc("c_sardaar", x=0, expr="angry", arm="point")], action="death sentence",
     visual="parivaar maut saza")
shot(2, 0, "carside", "wide", "drift", family("scared") + [sc("c_daaku", x=-1.35, expr="angry", arm="point", front=True, view="three", facing=1)],
     zoom=0.85, tumX=TUMX, action="family locked in their own car", visual="tumhari gaadi sabko")
shot(2, 6, "carside", "macro", "push-in", [sc("c_daaku")], prop=dict(kind="lock", text=""), action="lock smashed", visual="band lock")
shot(2, 9, "carside", "medium", "drift", family("scared") + [sc("c_daaku", x=1.3, expr="smug", arm="carry", held="battery", front=True, view="three", facing=-1)],
     bonnet=0.01, tumX=TUMX, camX=560, action="bonnet up, battery pulled out", visual="tode battery nikaal")
shot(3, 0, "village", "wide", "pan-left",
     [sc("c_daaku", x=-0.2, view="three", expr="smug", runTo=-1, runAt=local(3, 6, 3, 0)),
      sc("c_sardaar", x=0.15, view="three", expr="smug", held="sack", arm="carry", runTo=-1, runAt=local(3, 6, 3, 0, 0.15))],
     car=True, carX=560, hay=True, hayX=-560, zoom=0.85, camX=0, fx={"fire": local(3, 3, 3, 0)}, action="hay set on fire, daaku run", visual="phir bhoose aag bhaag gaye")
shot(4, 1, "carside", "macro", "push-in", [], prop=dict(kind="vent", text="", noHand=True), action="smoke from the AC vent",
     visual="jaali dhuaan")
shot(4, 7, "carside", "medium", "drift", family("scared"), smoke=True, zoom=0.8, tumX=TUMX, action="smoke filling the car",
     visual="andar bhar raha")
shot(5, 0, "carside", "closeup", "push-in", family("scared", c_neta={"expr": "angry", "arm": "point"}), smoke=True, tumX=TUMX,
     focus="c_neta", action="Neta ji: front glass, I'll kick it", visual="neta aage sheesha sabse bada")
shot(5, 6, "dash", "pov", "push-in", [], smoke=True, fx={"kick": local(5, 7, 5, 6, 0.2)}, action="kick hits the windscreen",
     visual="laat maar todta")
shot(6, 0, "carside", "closeup", "drift", family("scared"), focus="c_dadi",
     smoke=True, tumX=TUMX, cracked=True, action="Dadi: everyone duck", visual="dadi neeche jhuk")
shot(6, 3, "carside", "medium", "pull-out", family("scared", c_dadi={"duckAt": -0.2}, c_bunty={"duckAt": 0.0}, c_neta={"duckAt": 0.1}, c_tum={"duckAt": 0.05}),
     smoke=True, zoom=0.85, camY=-560, tumX=TUMX, cracked=True, action="all duck, hold breath", visual="saans rok")
shot(6, 7, "village", "wide", "pan-right", family("scared", dx=150 / 520, c_dadi={"duckAt": -5}, c_bunty={"duckAt": -5}, c_neta={"duckAt": -5}, c_tum={"duckAt": -5}),
     car=True, carX=150, smoke=True, dog=True, dogX=650, tumX=TUMX, camX=60, hay=True, hayX=-760, fireLevel=0.6, action="night drags on, a stray dog waits",
     visual="subah tak koi aayega")
shot(7, 0, "carside", "closeup", "push-in", family("scared", c_bunty={"expr": "happy", "arm": "point"}), smoke=True, tumX=TUMX, focus="c_bunty",
     action="Bunty has the idea", visual="bunty papa")
shot(7, 4, "carside", "macro", "push-in", [sc("c_tum")], prop=dict(kind="buckle", text=""), action="the metal part of the seat belt",
     visual="seat belt lohe")
shot(7, 6, "carside", "medium", "drift", family("scared", c_tum={"expr": "angry", "arm": "knock", "held": "buckle"}), smoke=True,
     tumX=TUMX, focus="c_tum", action="Papa hits the side glass with the buckle", visual="hisse bagal sheesha")
shot(8, 0, "carside", "wide", "pull-out", family("scared"), smoke=True, zoom=0.85, tumX=TUMX, action="smoke rising",
     visual="dhuaan badh")
shot(8, 4, "dash", "pov", "drift", [], smoke=True, fx={"grip": 0.1}, cracked=False, action="you, at the wheel: who do you listen to?",
     visual="tum kiski sunoge")
shot(8, 7, "carside", "medium", "drift", family("thinking"), smoke=True, zoom=0.8, tumX=TUMX, action="1, 2 or 3",
     visual="ek do teen")
shot(9, 0, "village", "low", "rise", family("scared", c_dadi={"duckAt": -5}, c_bunty={"duckAt": -5}), car=True, carX=0, smoke=True, zoom=0.72, camX=0, tumX=TUMX,
     dog=True, dogX=-650, hay=True, hayX=-900, fireLevel=0.5, action="the car in smoke", visual="dost gaadi aage baithta")
shot(10, 0, "carside", "top", "pull-out", family("thinking"), smoke=True, zoom=0.8, tumX=TUMX,
     action="write the right answer", visual="sahi jawaab wajah naam part")
shot(11, 0, "dash", "pov", "push-in", [], smoke=True, fx={"grip": 0.2}, action="for trouble like this", visual="aisi musibat")
shot(11, 6, "carside", "macro", "push-in", [sc("c_tum")], prop=dict(kind="hammer", text=""), action="emergency hammer",
     visual="emergency hammer")
shot(11, 10, "carside", "closeup", "drift", [d for d in family("happy", c_dadi={"x": -0.3}) if d["id"] != "c_bunty"]
     + [sc("c_bunty", x=-0.6, y=SEAT["c_bunty"][1], expr="happy", arm="phone", held="hammer", facing=-1)], smoke=True,
     tumX=TUMX, focus="c_bunty", action="Bunty holds up the hammer", visual="link product tag khareedo")
shot(11, 17, "mascot", "medium", "drift", [], offset=1.6, action="series sting", visual="")

ek, do_, teen = at(8, 7), at(8, 8), at(8, 10)
hud = dict(
    series="Agyani Paheli", tag="Agyani Paheli #47",
    objective=dict(text="SABKO GAADI SE BAAHAR NIKAALO", from_=0),
    meter=dict(label="DHUAAN", keys=[[16.9, 0], [17.3, 10], [17.9, 25], [19.4, 35], [21.3, 40], [25.9, 45], [27.0, 50],
                                      [31.0, 55], [33.9, 65], [35.0, 70], [40.0, 75], [56.0, 75]]),
    options=[dict(n=1, text="AAGE KA SHEESHA", at=round(at(5, 0) + 0.6, 2), hi=[[ek, do_]]),
             dict(n=2, text="SUBAH TAK RUKO", at=round(at(6, 7), 2), hi=[[do_, teen]]),
             dict(n=3, text="BELT SE BAGAL KA SHEESHA", at=round(at(7, 8), 2), hi=[[teen, teen + 1.0]])],
    cards=[dict(lines=["DAAKU AUR", "GAADI MEIN DHUAAN!"], accent="#ffd23f", from_=0, to=1.65, y=380, size=84),
           dict(lines=["TUM KISKI SUNOGE?"], from_=round(at(8, 4), 2), to=38.6, y=380, size=80, accent="#ffd23f"),
           dict(lines=["NAAM KAL", "PART 2 MEIN"], accent="#7ee08a", from_=round(at(10, 13), 2), to=48.3, y=380, size=84)],
)
hud["objective"]["from"] = round(at(4, 1), 2)
del hud["objective"]["from_"]
for c in hud["cards"]:
    c["from"] = c.pop("from_")

project = {
    "id": "p_agyani47", "name": "Agyani Paheli #47 · Daaku aur gaadi mein dhuaan", "created": "2026-12-16T00:00:00Z",
    "series": {"name": "Agyani Paheli", "outline": 5, "ink": "#1f1a2e", "font": "Baloo 2, Arial Rounded MT Bold, Arial Black, sans-serif",
               "palette": ["#1b1f5e", "#86d3c8", "#e63946", "#ffd23f", "#f8f4e8", "#8e5cc4", "#c4553f", "#7ee08a", "#2b2d42", "#e86fa0"],
               "captionColors": {"NARRATOR": "#ffffff", "NETA JI": "#7ee0ff", "DADI": "#d7b8ff", "BUNTY": "#ffd23f"}, "shake": 0.2},
    "ideas": [{"title": "Daaku lock the family in their own car; smoke fills it; whose advice do you follow?", "feeling": "suspense",
               "structure": "situation → 3 advisers → viewer picks", "pain": "everyone fears being trapped in a car",
               "sendTo": "the friend who always sits in front", "hero": "you, the driver", "twist": "answer only in Part 2", "experiment": False}],
    "chosenIdea": 0,
    "script": {"title": "Agyani Paheli #47 · Daaku aur gaadi mein dhuaan", "limit": 60, "wps": 2.6,
               "frame0": "Dadi and Bunty at home at 2 a.m., jumping awake as something smashes the door",
               "feeling": "suspense", "hookText": "", "ending": "Mascot sting; answer promised in Part 2.",
               "drift": "Audio is the creator's original; visuals rebuilt in Shorts Studio. Answer is not given (Part 2).",
               "lines": [{"speaker": s, "text": t, "punch": False, "beatAfter": 0, "gap": ""} for s, t in LINES], "versions": []},
    "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
    "characters": chars,
    "voice": {"source": "whisper", "clock": clock, "heard": [], "audioName": "agyani-paheli-47.m4a", "offset": 0, "audioDuration": 55.97},
    "shots": SHOTS,
    "sounds": [{"id": "a_orig", "name": "Original mix (voice + music + SFX) from the creator's video", "kind": "music", "shot": 0,
                "offset": 0, "source": "creator's own video", "licence": "own recording", "url": "", "until": ""}],
    "post": {"title": "Daaku ne gaadi mein band kar diya", "description": "Tum kiski sunoge? 1, 2 ya 3? #paheli #riddle #shorts",
             "hashtags": "#paheli #riddle #hindi #shorts", "ask": "Ye us dost ko bhejo jo gaadi mein hamesha aage baithta hai", "coverTime": 21.7},
    "checks": {}, "approvals": {"script": True, "sheets": False},
    "hud": hud,
}
json.dump(project, open(os.path.join(HERE, "agyani-paheli-47.json"), "w"), indent=1, ensure_ascii=False)
print(len(clock), "words,", len(SHOTS), "shots")
