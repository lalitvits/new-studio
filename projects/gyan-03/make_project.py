#!/usr/bin/env python3
"""Gyan ChorDas · Kitchen mein bhayanak aag (Survival Paheli).

Answer (for Part 2, checked): water on burning oil explodes into a fireball; carrying a burning kadhai spills fire
and burns you; the right move is 3: gas off, then cover the kadhai fully with a metal lid/thali to cut off oxygen.

Run:  python3 projects/gyan-03/make_project.py              (Gemini voice: ONE request for the whole track, cached)
      python3 projects/gyan-03/make_project.py --voice lines (old way: one request per line)
      python3 projects/gyan-03/make_project.py --voice espeak
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
NAME = "gyan-03"
G2 = json.load(open(os.path.join(ROOT, "projects", "gyan-02", "gyan-02.json")))

LINES = [
    ("NARRATOR", "Shaam ko kitchen mein poori talte waqt achanak garam tel ne aag pakad li!",
     "शाम को किचन में पूरी तलते वक़्त अचानक गरम तेल ने आग पकड़ ली!"),
    ("NARRATOR", "Dekhte hi dekhte kadhai se oonchi laptein uthne lagi aur upar lagi chimney tak pahunchne wali hain.",
     "देखते ही देखते कढ़ाई से ऊँची लपटें उठने लगीं और ऊपर लगी चिमनी तक पहुँचने वाली हैं।"),
    ("NARRATOR", "Agar 10 second mein aag nahi bujhi, toh poora ghar jal sakta hai!",
     "अगर दस सेकंड में आग नहीं बुझी, तो पूरा घर जल सकता है!"),
    ("PAPA", "Arre jaldi ek baalti paani laao aur seedha kadhai mein daal do, aag turant bujh jayegi!",
     "अरे जल्दी एक बाल्टी पानी लाओ और सीधा कढ़ाई में डाल दो, आग तुरंत बुझ जाएगी!"),
    ("CHHOTU", "Nahi! Kapde se kadhai pakdo aur bhaag kar sink mein phenk do!",
     "नहीं! कपड़े से कढ़ाई पकड़ो और भाग कर सिंक में फेंक दो!"),
    ("MUMMY", "Ruko! Pehle gas ka knob band karo aur ek badi steel ki thali se kadhai ko poora dhak do!",
     "रुको! पहले गैस का नॉब बंद करो और एक बड़ी स्टील की थाली से कढ़ाई को पूरा ढक दो!"),
    ("NARRATOR", "Aag poore kitchen mein failne wali hai, tum kiski sunoge? 1, 2 ya 3?",
     "आग पूरे किचन में फैलने वाली है, तुम किसकी सुनोगे? एक, दो या तीन?"),
    ("NARRATOR", "Yeh video apni mummy aur un doston ko zaroor bhejo jo roz cooking karte hain!",
     "ये वीडियो अपनी मम्मी और उन दोस्तों को ज़रूर भेजो जो रोज़ कुकिंग करते हैं!"),
    ("NARRATOR", "Sabse pehle sahi jawaab aur wajah likhne walon ko kal Part 2 mein shoutout milega.",
     "सबसे पहले सही जवाब और वजह लिखने वालों को कल पार्ट टू में शाउटआउट मिलेगा।"),
]
GEMINI_VOICES = {
    "NARRATOR": ["Puck", "Say in a fast, urgent, dramatic voice"],
    "PAPA": ["Algenib", ""],
    "CHHOTU": ["Leda", ""],
    "MUMMY": ["Kore", ""],
}
# One Gemini request for the whole track (render/gemini_voice_batch.py): 2 voices, 4 characters, per-character touch.
BATCH = {
    "speakers": {"A": {"name": "Aman", "voice": "Puck"}, "B": {"name": "Riya", "voice": "Kore"}},
    "cast": {"NARRATOR": {"speaker": "A", "pitch": 0, "tempo": 0.88},
             "PAPA": {"speaker": "A", "pitch": -3, "tempo": 0.9, "gain": 1},
             "MUMMY": {"speaker": "B", "pitch": 0, "tempo": 0.88},
             "CHHOTU": {"speaker": "B", "pitch": 3, "tempo": 0.95}},
    "style": "Aman speaks fast, urgent and dramatic; his lines that ask for water sound panicked. "
             "Riya's line that starts with Ruko is calm but firm; her line that starts with Nahi is excited and quick.",
}
ESPEAK = {"NARRATOR": ["hi+m3", 178, 45], "PAPA": ["hi+m1", 165, 30], "CHHOTU": ["hi+f4", 180, 85], "MUMMY": ["hi+f3", 172, 62]}


def C(cid, name, **kw):
    base = dict(id=cid, name=name, brief="", age="adult", body="slim", height=1, head="round", hair="short", eyes="round",
                skin="#d9a07a", hairColor="#1c140f", shirt="#8d99ae", pants="#495057", accent="#ffd23f", accessory="none",
                captionColor="#ffffff", direction="", locked=False)
    base.update(kw)
    return base


def main():
    keep = {c["id"]: c for c in G2["characters"]}
    chars = [
        dict(keep["c_tum"], brief="you, at the stove with the jhara; hook: grey kurta"),
        C("c_papa", "Papa", brief="50, flustered dad; wants water on it; hook: glasses + moustache, blue shirt", body="stocky", head="square",
          hairColor="#5c5c5c", skin="#d49a72", shirt="#3a6ea5", pants="#2b2d42", accessory="glasses+mustache", captionColor="#7ec8ff",
          direction="loud, panicky", locked=True),
        C("c_chhotu", "Chhotu", brief="12, quick kid; wants to run to the sink; hook: red cap, green tee", age="child", hair="cap",
          accent="#e63946", skin="#c98d68", shirt="#2e8b57", pants="#3d5a99", eyes="big", captionColor="#7ee08a", direction="fast, excited", locked=True),
        dict(keep["c_mummy"], brief="40, calm in a crisis; gas off and cover it; hook: long hair, pink saree, bindi", captionColor="#ffa6c9"),
    ]
    p = {
        "id": "p_gyan03", "name": "Gyan ChorDas · Kitchen mein bhayanak aag", "created": "2026-12-17T00:00:00Z",
        "series": dict(G2["series"], name="Gyan ChorDas", captionColors={"NARRATOR": "#ffffff", "PAPA": "#7ec8ff", "CHHOTU": "#7ee08a", "MUMMY": "#ffa6c9"}),
        "ideas": [{"title": "Oil fire in the kadhai: water, sink or cover it?", "feeling": "suspense", "structure": "situation → 3 advisers → viewer picks",
                   "pain": "everyone fries at home", "sendTo": "mummy + friends who cook daily", "hero": "you at the stove",
                   "twist": "answer in Part 2", "experiment": False}],
        "chosenIdea": 0,
        "script": {"title": "Gyan ChorDas · Kitchen mein bhayanak aag", "limit": 60, "wps": 3.0,
                   "frame0": "Tum frying poori at the stove; the kadhai bursts into flames",
                   "feeling": "suspense", "hookText": "", "ending": "Freeze on Tum, 1-2-3 flashing, PART 2 KAL, bulb end card.",
                   "drift": "Script as given. Emoji drawn as plain text.",
                   "lines": [dict({"speaker": sp, "text": tx, "voiceText": vt, "punch": False, "beatAfter": 0, "gap": ""}, **({"voiceNote": ""} if i == 8 else {}))
                             for i, (sp, tx, vt) in enumerate(LINES)],
                   "versions": []},
        "score": {k: {"v": 0, "r": ""} for k in ["hook", "open", "escalation", "specific", "twist", "reaction", "ending", "length"]},
        "characters": chars,
        "voice": {"source": "estimate", "clock": [], "heard": [], "audioName": "", "offset": 0, "geminiVoices": GEMINI_VOICES, "placeholderVoices": ESPEAK, "batch": BATCH},
        "shots": [], "sounds": [],
        "post": {"title": "Kadhai mein aag lagi, tum kya karoge?", "description": "1, 2 ya 3? Comment karo wajah ke saath. #gyan #kitchensafety #shorts",
                 "hashtags": "#gyanchordas #kitchensafety #firesafety #shorts", "ask": "Apni mummy ko bhejo", "coverTime": 0},
        "checks": {}, "approvals": {"script": True, "sheets": False},
    }
    tmp = os.path.join(HERE, NAME + ".json")
    json.dump(p, open(tmp, "w"), ensure_ascii=False)
    mode = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "batch"
    engine = {"espeak": "placeholder_voice.py", "lines": "gemini_voice.py"}.get(mode, "gemini_voice_batch.py")  # default: ONE request
    env = dict(os.environ)
    env.setdefault("GEMINI_TTS_MODEL", "gemini-3.8-flash-lite-tts")
    env.setdefault("GEMINI_TTS_FALLBACKS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-3.8-flash-tts")
    subprocess.run([sys.executable, os.path.join(ROOT, "render", engine), tmp, HERE], check=True, env=env)
    p = json.load(open(tmp))
    clock = p["voice"]["clock"]
    tokens = [(li, wi) for li, l in enumerate(p["script"]["lines"]) for wi, _ in enumerate(l["text"].split())]
    at = lambda line, word: clock[tokens.index((line, word))]["t"]  # noqa: E731
    end_t = clock[-1]["end"]

    def sc(cid, **kw):
        d = dict(id=cid, x=0, enterFrom=0, view="front", expr="neutral", arm="down", held="none", look=0)
        d.update(kw)
        return d

    TUM = lambda **kw: sc("c_tum", **dict(dict(x=-0.5, view="three", facing=1, arm="point", held="jhara"), **kw))  # noqa: E731
    shots = []

    def shot(line, word, angle, move, chars=(), offset=0, place="kitchen", **kw):
        s = dict(id=f"s{len(shots) + 1}", trigger=dict(line=line, word=word), offset=offset, place=place, angle=angle, move=move,
                 chars=list(chars), prop=dict(kind="none", text=""), sign="", signX=-0.48, action="", visual="", fg="", bg="", light="day",
                 firemeter=True)
        s.update(kw)
        shots.append(s)

    family = [sc("c_papa", x=-1.25, view="three", facing=1, expr="scared"), sc("c_chhotu", x=1.0, view="three", facing=-1, expr="scared"),
              sc("c_mummy", x=1.45, view="three", facing=-1, expr="scared")]
    # line 1: frying → flames on "aag pakad li"
    shot(0, 0, "medium", "dolly-in", [TUM(expr="neutral")], camX=-150, camY=-400, zoom=0.85, fx={"shake": round(at(0, 10) - at(0, 0), 2), "punch": round(at(0, 10) - at(0, 0), 2)},
         action="Tum frying poori, oil flares up", visual="shaam kitchen poori garam tel aag")
    shot(1, 0, "low", "crane", [TUM(expr="shocked", arm="head", held="none")], camX=0, zoom=0.9, tilt=-4, action="flames climb to the chimney",
         visual="kadhai oonchi laptein chimney")
    shot(2, 0, "closeup", "dolly-in", [TUM(expr="scared", arm="head", held="none", view="three")], focus="c_tum", tilt=5, fx={"punch": 0.05},
         action="10 seconds", visual="second ghar")
    shot(3, 0, "medium", "orbit", [TUM(expr="scared", held="none", arm="down"), sc("c_papa", x=-1.2, view="three", facing=1, expr="angry", arm="point", enterFrom=-1)],
         focus="c_papa", zoom=0.95, action="Papa: water!", visual="papa arre")
    shot(3, 4, "macro", "push-in", [sc("c_papa")], prop=dict(kind="bucket", text=""), action="bucket of water", visual="baalti paani")
    shot(4, 0, "closeup", "push-in", [TUM(expr="scared", held="none"), sc("c_chhotu", x=0.85, view="three", facing=-1, expr="happy", arm="point", enterFrom=1)],
         focus="c_chhotu", tilt=-3, action="Chhotu: to the sink!", visual="chhotu nahi")
    shot(4, 1, "macro", "drift", [], prop=dict(kind="cloth", text="", noHand=True), action="cloth on the burning kadhai handle",
         visual="kapde kadhai pakdo sink phenk")
    shot(5, 0, "closeup", "dolly-in", [TUM(expr="scared", held="none"), sc("c_mummy", x=1.0, view="three", facing=-1, expr="angry", arm="point", enterFrom=1)],
         focus="c_mummy", action="Mummy: gas off, cover it", visual="mummy ruko")
    shot(5, 2, "macro", "push-in", [], prop=dict(kind="gasknob", text="", noHand=True), action="gas knob", visual="gas knob band")
    shot(5, 9, "macro", "drift", [sc("c_mummy")], prop=dict(kind="thali", text=""), action="big steel thali", visual="badi steel thali dhak")
    shot(6, 0, "closeup", "dolly-in", [TUM(expr="scared", arm="head", held="none", view="three")], focus="c_tum", tilt=6, fx={"punch": round(at(6, 9) - at(6, 0), 2)}, action="freeze: 1, 2 or 3?",
         visual="aag poore kitchen tum")
    shot(7, 0, "wide", "crane", [TUM(expr="scared", held="none")] + family, camX=0, zoom=0.72, action="whole kitchen in smoke",
         visual="video mummy doston cooking")
    shot(8, 0, "top", "orbit", [TUM(expr="thinking", held="none")] + family, camX=0, zoom=0.75, action="comment card, Part 2 tomorrow",
         visual="sahi jawaab wajah part shoutout")
    shot(8, 13, "medium", "drift", [], place="mascot", offset=round(end_t - at(8, 13) + 0.6, 2), firemeter=False, action="end card", visual="")

    p["shots"] = shots
    p["voice"]["audioDuration"] = round(end_t + 2.0, 2)
    ek, do_, teen = at(6, 9), at(6, 10), at(6, 12)
    p["hud"] = dict(
        series="Gyan ChorDas", tag="Gyan #3", tagIcon="bulb", mascot="bulb", handle="@gyan.chordas",
        objective=dict(text="AAG KO FAILNE SE ROKO", **{"from": 0.0}),
        meter=dict(label="AAG", keys=[[0, 0], [at(0, 10) - 0.05, 0], [at(0, 10) + 0.4, 20], [at(1, 0), 30], [at(3, 0), 45], [at(5, 0), 60],
                                      [at(6, 0), 70], [at(6, 6), 90], [end_t + 3, 90]]),
        options=[dict(n=1, text="PAANI DAALO", at=round(at(3, 1), 2), hi=[[ek, do_]]),
                 dict(n=2, text="SINK MEIN PHENKO", at=round(at(4, 1), 2), hi=[[do_, teen]]),
                 dict(n=3, text="THALI SE DHAK DO", at=round(at(5, 1), 2), hi=[[teen, teen + 1.0]])],
        cards=[dict(lines=["KADHAI MEIN", "LAGI AAG!"], accent="#ff4d4d", **{"from": round(at(0, 10), 2)}, to=round(at(1, 0), 2), y=380, size=88),
               dict(lines=["CHIMNEY JALNE", "WALI HAI!"], accent="#ffd23f", **{"from": round(at(1, 12), 2)}, to=round(at(2, 0), 2), y=380, size=80),
               dict(lines=["10 SECOND!"], accent="#ff4d4d", blink=True, **{"from": round(at(2, 1), 2)}, to=round(at(3, 0), 2), y=380, size=110),
               dict(lines=["TUM KYA KAROGE?"], accent="#ffd23f", **{"from": round(at(6, 6), 2)}, to=round(at(6, 9), 2), y=380, size=86),
               dict(lines=["1, 2 YA 3?"], accent="#ffd23f", blink=True, **{"from": round(at(6, 9), 2)}, to=round(at(7, 0), 2), y=380, size=110),
               dict(lines=["COMMENT: 1, 2 YA 3", "+ WAJAH"], accent="#7ee08a", **{"from": round(at(8, 0), 2)}, to=round(at(8, 10), 2), y=380, size=70),
               dict(lines=["PART 2 KAL"], accent="#7ee08a", **{"from": round(at(8, 10), 2)}, to=round(end_t + 3, 2), y=380, size=96)],
    )
    p["sounds"] = sounds(p, at, end_t) if os.path.exists(os.path.join(HERE, "sfx", "sources.json")) else []
    json.dump(p, open(tmp, "w"), indent=1, ensure_ascii=False)
    print(f"{len(clock)} words, {len(shots)} shots, voice {end_t:.1f}s, {len(p['sounds'])} sounds")


def sounds(p, at, end_t):
    """Real CC0 recordings from Freesound (sfx/sources.json, CREDITS.md). Times are absolute seconds."""
    src = json.load(open(os.path.join(HERE, "sfx", "sources.json")))

    import re as _re

    def lufs(path):
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(_re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

    voice_lufs = lufs(os.path.join(HERE, NAME + ".wav"))

    def snd(sid, name, kind, at_s, key, until="", under=10, **kw):
        """`under` = how many dB below the voice this effect should sit (RULES 10); gain is computed from measured loudness."""
        m = src[key]
        kw.setdefault("gain", round(voice_lufs - under - lufs(os.path.join(HERE, "sfx", key + ".mp3")), 1))
        d = {"id": sid, "name": name, "kind": kind, "shot": 0, "offset": round(max(0, at_s), 2), "source": f"Freesound: {m['name']} by {m['username']}",
             "licence": "CC0", "url": m["url"], "until": until if until == "" else round(until, 2), "file": f"sfx/{key}.mp3"}
        d.update(kw)
        return d

    flare = at(0, 10)
    out = [snd("a_sizzle", "Frying sizzle", "ambience", 0, "sizzle", until=flare + 0.6, under=9)]
    if "whoosh" in src:
        out.append(snd("a_whoosh", "Oil flares up", "cue", flare - 0.1, "whoosh", under=3))
    if "fire" in src:
        out.append(snd("a_fire", "Fire roaring", "ambience", flare, "fire", under=9))
    if "tick" in src:
        out.append(snd("a_tick", "10-second ticking", "cue", at(2, 1), "tick", until=at(3, 0), under=7))
    if "alarm" in src:
        out.append(snd("a_alarm", "Smoke alarm", "cue", at(6, 0), "alarm", until=at(7, 0) + 1.5, under=9))
    if "sting" in src:
        out.append(snd("a_sting", "End-card sting", "gag", end_t + 0.7, "sting", under=3))
    credits = ["# CREDITS · Gyan ChorDas · Kitchen mein bhayanak aag", "", "Sound effects (all CC0 1.0, public domain), from Freesound:", ""]
    credits += [f"- {m['name']} by {m['username']}: {m['url']}" for m in src.values()]
    credits += ["", "Voice: Gemini text-to-speech (render/gemini_voice.py)."]
    open(os.path.join(HERE, "CREDITS.md"), "w").write("\n".join(credits) + "\n")
    return out


if __name__ == "__main__":
    main()
