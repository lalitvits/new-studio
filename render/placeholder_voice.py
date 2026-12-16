#!/usr/bin/env python3
"""Offline PLACEHOLDER voice + word clock for a project, using espeak-ng (robotic, free, no network).

Use it to preview timing before the real voice exists. Replace it with a real voice (and Whisper word
times, RULES 5.3) before publishing.

    sudo apt-get install -y espeak-ng
    python3 render/placeholder_voice.py projects/bunty-01-password.json projects/sample

Writes <out>/<name>.wav and <out>/<name>.json (the project with voice.clock filled in).
Word times: each line is spoken in one go (natural rhythm); the line is split at its pauses, the pauses
are matched to the punctuation, and words inside a stretch get time in proportion to how long each word
takes when spoken alone. Accurate to roughly ±0.1 s, good enough for a sample, not a substitute for Whisper.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 22050
VOICES = {  # speaker → espeak-ng voice, speed (wpm), pitch
    "NARRATOR": ("en-us+Andy", 168, 45),
}
FALLBACK_FEMALE = ("en-gb+Auntie", 138, 58)
FALLBACK_MALE = ("en-us+Michael", 160, 40)


def say(text, voice):
    v, speed, pitch = voice
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        path = f.name
    subprocess.run(["espeak-ng", "-v", v, "-s", str(speed), "-p", str(pitch), "-w", path, text], check=True)
    with wave.open(path) as w:  # noqa: SIM117
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        assert w.getframerate() == SR
    os.unlink(path)
    return a


def frames_rms(a, hop=int(SR * 0.01)):
    n = len(a) // hop
    return np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12), hop


def trim(a):
    r, hop = frames_rms(a)
    on = np.where(r > r.max() * 0.04)[0]
    if not len(on):
        return a
    return a[max(0, on[0] - 1) * hop: (on[-1] + 2) * hop]


def segments(a, min_gap=0.09):
    """Speech stretches separated by silences ≥ min_gap seconds, in seconds."""
    r, hop = frames_rms(a)
    voiced = r > r.max() * 0.04
    segs, start, quiet = [], None, 0
    for i, v in enumerate(voiced):
        if v:
            if start is None:
                start = i
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * hop / SR >= min_gap:
                segs.append([start * hop / SR, (i - quiet + 1) * hop / SR])
                start, quiet = None, 0
    if start is not None:
        segs.append([start * hop / SR, len(r) * hop / SR])
    return segs


def spoken(token):
    t = token.strip('"“”')
    t = re.sub(r"([a-z])([A-Z])", r"\1 \2", t)  # BuntyGetYourOwnWiFi → Bunty Get Your Own Wi Fi
    return t.replace("Wi Fi", "WiFi").replace("Wi-Fi", "WiFi")


def voice_for(speaker, characters, custom=None):
    if custom and speaker in custom:
        return tuple(custom[speaker])
    if speaker in VOICES:
        return VOICES[speaker]
    ch = next((c for c in characters if c["name"].upper() == speaker.upper()), None)
    female = ch and ("Mrs" in ch["name"] or ch.get("hair") in ("bun", "long"))
    return FALLBACK_FEMALE if female else FALLBACK_MALE


def main(project_path, out_dir):
    p = json.load(open(project_path))
    name = os.path.splitext(os.path.basename(project_path))[0]
    os.makedirs(out_dir, exist_ok=True)
    out, clock, heard = [np.zeros(int(SR * 0.25), np.float32)], [], []
    t = 0.25
    for line in p["script"]["lines"]:
        toks = line["text"].split()
        if not toks:
            continue
        voice = voice_for(line["speaker"], p["characters"], p["voice"].get("placeholderVoices"))
        text = line.get("voiceText") or " ".join(spoken(x) for x in toks)
        audio = trim(say(text, voice))
        # groups of words between punctuation ↔ speech stretches between pauses
        groups, cur = [], []
        for i, tok in enumerate(toks):
            cur.append(i)
            if re.search(r'[.,:;!?]["”]?$', tok):
                groups.append(cur)
                cur = []
        if cur:
            groups.append(cur)
        segs = segments(audio)
        while len(segs) > len(groups):  # merge the shortest gap until counts match
            k = min(range(len(segs) - 1), key=lambda j: segs[j + 1][0] - segs[j][1])
            segs[k] = [segs[k][0], segs[k + 1][1]]
            del segs[k + 1]
        if len(segs) != len(groups):
            segs, groups = [[0, len(audio) / SR]], [list(range(len(toks)))]
        for (a, b), g in zip(segs, groups):
            if line.get("voiceText"):  # spoken text is in another script (e.g. Devanagari): weigh by word length
                weights = [len(re.sub(r"[^\w]", "", toks[i])) + 2 for i in g]
            else:
                weights = [len(trim(say(spoken(toks[i]), voice))) for i in g]
            total = sum(weights)
            x = a
            for i, wgt in zip(g, weights):
                d = (b - a) * wgt / total
                clock.append({"t": round(t + x, 3), "end": round(t + x + d * 0.95, 3)})
                heard.append({"w": toks[i].strip('"“”.,:;!?'), "start": round(t + x, 3), "end": round(t + x + d * 0.95, 3)})
                x += d
        out.append(audio)
        gap = 0.25 + float(line.get("beatAfter") or 0)
        out.append(np.zeros(int(SR * gap), np.float32))
        t += len(audio) / SR + gap
    audio = np.concatenate(out)
    wav = os.path.join(out_dir, name + ".wav")
    with wave.open(wav, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(audio, -1, 1) * 32000).astype(np.int16).tobytes())
    p["voice"].update({"source": "whisper", "clock": clock, "heard": heard, "audioName": os.path.basename(wav), "offset": 0})
    p["voice"].pop("env", None)
    json.dump(p, open(os.path.join(out_dir, name + ".json"), "w"), indent=1, ensure_ascii=False)
    print(f"{wav}: {len(audio) / SR:.2f} s, {len(clock)} words")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
