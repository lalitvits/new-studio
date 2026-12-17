#!/usr/bin/env python3
"""Voice track with Gemini text-to-speech: one clip per script line, one voice per speaker, then a word clock.

    python3 render/gemini_voice.py projects/gyan-02/gyan-02.json projects/gyan-02

Reads project.voice.geminiVoices = {SPEAKER: [voiceName, "acting note"]}. Write the note as "Say <how>"
(e.g. "Say in a fast, urgent voice"): other wordings get read aloud. Each line is spoken from
line.voiceText (e.g. Devanagari) or line.text. Clips are cached in <out>/voice_cache/, so a re-run only
pays for lines that changed. Writes <out>/<name>.wav and puts the word clock into <out>/<name>.json.

Key: the request carries no key itself. In a Claude cloud session the network secret for
generativelanguage.googleapis.com (header x-goog-api-key) is added by the proxy; elsewhere set GEMINI_API_KEY.
Word times inside a line: the line is split at its pauses, pauses matched to its punctuation, words weighted
by length. About +-0.1 s; use Whisper for exact times.
"""
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import wave

import numpy as np

SR = 24000
MODEL = os.environ.get("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")


FALLBACKS = [m for m in os.environ.get("GEMINI_TTS_FALLBACKS", "gemini-3.8-flash-lite-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts").split(",") if m]
USED_MODELS = {}


def request(model, prompt, voice):
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    cmd = ["curl", "-sS", f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
           "-H", "Content-Type: application/json", "--data-binary", "@-"]
    if os.environ.get("GEMINI_API_KEY"):
        cmd += ["-H", "x-goog-api-key: " + os.environ["GEMINI_API_KEY"]]
    out = subprocess.run(cmd, input=json.dumps(body), capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return {"error": {"message": out[:200]}}


def daily_limit(d):
    return any("PerDay" in (v.get("quotaId") or "") for det in d.get("error", {}).get("details", []) for v in det.get("violations", []))


def tts(text, voice, note, cache_dir):
    prompt = f"{note}: {text}" if note else text
    old = os.path.join(cache_dir, hashlib.sha1(f"{MODEL}|{voice}|{prompt}".encode()).hexdigest()[:16] + ".wav")
    path = old if os.path.exists(old) else os.path.join(cache_dir, hashlib.sha1(f"{voice}|{prompt}".encode()).hexdigest()[:16] + ".wav")
    if not os.path.exists(path):
        for model in [MODEL] + FALLBACKS:  # each model has its own daily free allowance
            for attempt in range(8):
                d = request(model, prompt, voice)
                if "error" not in d or daily_limit(d):
                    break
                print("  retry:", model, d["error"].get("status"), d["error"].get("message", "")[:100], file=sys.stderr)
                time.sleep(min(60, 15 * (attempt + 1)))  # free tier: a few requests per minute
            if "error" not in d:
                USED_MODELS[text] = model
                break
            print(f"  {model}: daily limit reached, trying the next model", file=sys.stderr)
        else:
            raise SystemExit("Gemini TTS failed for: " + text)
        time.sleep(float(os.environ.get("GEMINI_TTS_PACE", "6")))  # stay under the per-minute limit
        part = d["candidates"][0]["content"]["parts"][0]["inlineData"]
        raw = base64.b64decode(part["data"])
        if raw[:4] != b"RIFF":  # raw 16-bit PCM at 24 kHz → wrap in a WAV header
            with wave.open(path, "w") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(raw)
        else:
            open(path, "wb").write(raw)
    with wave.open(path) as w:
        assert w.getframerate() == SR, w.getframerate()
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def transcribe(path):
    """Speech-to-text with a Gemini flash-lite model (separate, larger free allowance than TTS)."""
    b64 = base64.b64encode(open(path, "rb").read()).decode()
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/wav", "data": b64}},
                                    {"text": "Transcribe exactly every word spoken in this audio (English words in Latin letters, Hindi in Devanagari). Output only the transcript."}]}]}
    for m in ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash-lite"]:
        cmd = ["curl", "-sS", f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", "-H", "Content-Type: application/json", "--data-binary", "@-"]
        if os.environ.get("GEMINI_API_KEY"):
            cmd += ["-H", "x-goog-api-key: " + os.environ["GEMINI_API_KEY"]]
        try:
            d = json.loads(subprocess.run(cmd, input=json.dumps(body), capture_output=True, text=True).stdout)
        except json.JSONDecodeError:
            d = {}
        if "candidates" in d:
            return d["candidates"][0]["content"]["parts"][0]["text"].strip()
        time.sleep(3)
    return None


def note_spoken(transcript, note):
    t = (transcript or "").lower()
    words = [w for w in re.findall(r"[a-z]+", note.lower()) if len(w) > 3][:4]
    if re.search(r"dramat|traumat|urgent|\bvoice\b", t):
        return True
    deva = ["वॉइस", "वॉयस", "वाइस", "ड्रामैटिक", "ड्रामेटिक", "अर्जेंट", "फ़ास्ट", "फास्ट"]  # the note heard in Devanagari spelling
    return t.startswith("say") or t.startswith("scene") or sum(w in t for w in words) >= 2 or sum(w in t for w in deva) >= 2


def verify_clip(path, note, expected=""):
    """RULES 5.4: TTS models sometimes read the acting note aloud. Detect it and cut it off at the pause before the line."""
    if not note:
        return "no note"
    # The transcriber misses the spoken note on some passes, so listen 3 times and trust any pass that hears it.
    passes = [x for x in (transcribe(path) for _ in range(3)) if x]
    if not passes:
        return "not checked (transcriber busy)"
    tr = next((x for x in passes if note_spoken(x, note)), passes[0])
    if not note_spoken(tr, note):
        if expected and len(re.sub(r"\W", "", tr)) < 0.6 * len(re.sub(r"\W", "", expected)):
            return "SHORT: words may be missing → " + tr[:60]
        return "clean"
    with wave.open(path) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    t = trim(a)
    segs = segments(t, min_gap=0.08)
    gaps = [(segs[k][1], segs[k + 1][0]) for k in range(len(segs) - 1) if 1.0 <= segs[k][1] <= 4.0]
    for g0, g1 in sorted(gaps, key=lambda x: x[0] - x[1]):  # widest pause first
        cut = t[int((g1 - 0.04) * SR):]
        tmp = path + ".cut.wav"
        with wave.open(tmp, "w") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(cut, -1, 1) * 32000).astype(np.int16).tobytes())
        checks = [x for x in (transcribe(tmp) for _ in range(3)) if x]
        tr2 = checks[0] if checks else None
        long_enough = all(len(re.sub(r"\W", "", x)) >= 0.6 * len(re.sub(r"\W", "", expected)) for x in checks) if expected else True
        if checks and not any(note_spoken(x, note) for x in checks) and long_enough:
            os.replace(tmp, path)
            return f"note was spoken: cut at {g1:.2f}s → {tr2[:60]}"
        os.remove(tmp)
    return "NOTE STILL SPOKEN: check by ear"


def rms(a, hop=int(SR * 0.01)):
    n = len(a) // hop
    return np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12), hop


def trim(a):
    r, hop = rms(a)
    on = np.where(r > r.max() * 0.03)[0]
    return a if not len(on) else a[max(0, on[0] - 2) * hop: (on[-1] + 4) * hop]


def cap_pauses(a, cap=0.35):
    """Shorten silences inside a line to at most `cap` seconds (RULES 5.2) instead of speeding the voice."""
    r, hop = rms(a)
    quiet = r < r.max() * 0.03
    keep, i = [], 0
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j] == quiet[i]:
            j += 1
        seg = a[i * hop: j * hop]
        if quiet[i] and (j - i) * hop / SR > cap:
            seg = seg[: int(cap * SR)]
        keep.append(seg)
        i = j
    return np.concatenate(keep + [a[len(quiet) * hop:]])


def segments(a, min_gap=0.12):
    r, hop = rms(a)
    voiced = r > r.max() * 0.03
    segs, start, quiet = [], None, 0
    for i, v in enumerate(voiced):
        if v:
            start = i if start is None else start
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * hop / SR >= min_gap:
                segs.append([start * hop / SR, (i - quiet + 1) * hop / SR])
                start, quiet = None, 0
    if start is not None:
        segs.append([start * hop / SR, len(r) * hop / SR])
    return segs


def main(project_path, out_dir):
    p = json.load(open(project_path))
    name = os.path.splitext(os.path.basename(project_path))[0]
    cache = os.path.join(out_dir, "voice_cache")
    os.makedirs(cache, exist_ok=True)
    voices = p["voice"]["geminiVoices"]
    out, clock, heard, t = [np.zeros(int(SR * 0.25), np.float32)], [], [], 0.25
    for li, line in enumerate(p["script"]["lines"]):
        toks = line["text"].split()
        voice, note = voices[line["speaker"]]
        note = line.get("voiceNote", note)  # per-line override ("" = no acting note)
        spoken = line.get("voiceText") or line["text"]
        tts(spoken, voice, note, cache)
        if spoken in USED_MODELS:  # a new clip: check it before using it
            ph = os.path.join(cache, hashlib.sha1(f"{voice}|{(note + ': ') if note else ''}{spoken}".encode()).hexdigest()[:16] + ".wav")
            if os.path.exists(ph):
                print(f"    voice check (line {li + 1}):", verify_clip(ph, note, spoken))
        audio = cap_pauses(trim(tts(spoken, voice, note, cache)))
        groups, cur = [], []
        for i, tok in enumerate(toks):
            cur.append(i)
            if re.search(r'[.,:;!?]["”]?$', tok):
                groups.append(cur); cur = []
        if cur:
            groups.append(cur)
        segs = segments(audio)
        while len(segs) > len(groups):
            k = min(range(len(segs) - 1), key=lambda j: segs[j + 1][0] - segs[j][1])
            segs[k] = [segs[k][0], segs[k + 1][1]]
            del segs[k + 1]
        if len(segs) != len(groups):
            segs, groups = [[0, len(audio) / SR]], [list(range(len(toks)))]
        for (a, b), g in zip(segs, groups):
            w = [len(re.sub(r"[^\w]", "", toks[i])) + 2 for i in g]
            x = a
            for i, wi in zip(g, w):
                d = (b - a) * wi / sum(w)
                clock.append({"t": round(t + x, 3), "end": round(t + x + d * 0.95, 3)})
                heard.append({"w": toks[i].strip('"“”.,:;!?'), "start": round(t + x, 3), "end": round(t + x + d * 0.95, 3)})
                x += d
        used = USED_MODELS.get(line.get("voiceText") or line["text"], "cache")
        print(f"line {li + 1:2d} {line['speaker']:9s} {voice:10s} {len(audio) / SR:5.2f}s  [{used}]  {line['text'][:44]}")
        out.append(audio)
        gap = 0.22 + float(line.get("beatAfter") or 0)
        out.append(np.zeros(int(SR * gap), np.float32))
        t += len(audio) / SR + gap
    audio = np.concatenate(out)
    wav = os.path.join(out_dir, name + ".wav")
    with wave.open(wav, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(audio, -1, 1) * 32000).astype(np.int16).tobytes())
    p["voice"].update({"source": "whisper", "clock": clock, "heard": heard, "audioName": os.path.basename(wav), "offset": 0,
                       "engine": f"gemini:{MODEL}"})
    p["voice"].pop("env", None)
    json.dump(p, open(os.path.join(out_dir, name + ".json"), "w"), indent=1, ensure_ascii=False)
    print(f"{wav}: {len(audio) / SR:.2f} s, {len(clock)} words")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
