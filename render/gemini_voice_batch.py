#!/usr/bin/env python3
"""Whole voice track in ONE Gemini TTS request, then cut per line and shaped per character.

    python3 render/gemini_voice_batch.py projects/gyan-03/gyan-03.json projects/gyan-03

Why: the free tier allows only a few dozen TTS requests a day, and one request per line used most of them.

How:
1. Gemini's multi-speaker mode takes at most 2 voices, so the cast is mapped onto 2 voices
   (project.voice.batch.speakers, e.g. A = a male voice, B = a female voice) and every script line is sent in one
   conversation, with the acting style for each character in the prompt.
2. The returned file is cut at its pauses into one clip per script line: a dynamic-programming match of
   pause-separated stretches to lines, by expected length, preferring cuts at the longest pauses.
   Each clip is transcribed (speech-to-text has its own, separate allowance) and checked against its line; spoken
   instructions are cut off as in gemini_voice.py.
3. Each character gets its own touch with ffmpeg (project.voice.batch.cast[SPEAKER] = {pitch semitones, tempo,
   gain dB}) so two characters sharing one Gemini voice still sound different (rubberband pitch shift).
4. Clips are joined with the usual gaps and the word clock is built as in gemini_voice.py.

The one request is cached (voice_cache/batch_<hash>.wav), so re-runs cost nothing.
"""
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gemini_voice as gv  # noqa: E402

SR = gv.SR
MODELS = [m for m in os.environ.get("GEMINI_TTS_BATCH_MODELS",
          "gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts").split(",") if m]


def build_prompt(p):
    b = p["voice"]["batch"]
    names = {k: v["name"] for k, v in b["speakers"].items()}
    cast = b["cast"]
    style = b.get("style", "")
    convo = []
    for line in p["script"]["lines"]:
        who = names[cast[line["speaker"]]["speaker"]]
        convo.append(f"{who}: {line.get('voiceText') or line['text']}")
    head = f"Read this Hindi conversation between {' and '.join(names.values())}. {style}".strip()
    return head + "\n\n" + "\n".join(convo)


def request_multi(model, prompt, speakers):
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [
                {"speaker": s["name"], "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": s["voice"]}}} for s in speakers]}}}}
    cmd = ["curl", "-sS", f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
           "-H", "Content-Type: application/json", "--data-binary", "@-"]
    if os.environ.get("GEMINI_API_KEY"):
        cmd += ["-H", "x-goog-api-key: " + os.environ["GEMINI_API_KEY"]]
    out = subprocess.run(cmd, input=json.dumps(body), capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return {"error": {"message": out[:200]}}


def fetch(p, cache_dir):
    prompt = build_prompt(p)
    speakers = list(p["voice"]["batch"]["speakers"].values())
    key = hashlib.sha1((prompt + json.dumps(speakers, sort_keys=True)).encode()).hexdigest()[:16]
    path = os.path.join(cache_dir, f"batch_{key}.wav")
    if os.path.exists(path):
        print("batch audio: cache (no request)")
    else:
        for model in MODELS:
            for attempt in range(6):
                d = request_multi(model, prompt, speakers)
                if "error" not in d or gv.daily_limit(d):
                    break
                print("  retry:", model, d["error"].get("status"), d["error"].get("message", "")[:100], file=sys.stderr)
                time.sleep(min(60, 15 * (attempt + 1)))
            if "error" not in d:
                print(f"batch audio: 1 request to {model}")
                break
            print(f"  {model}: daily limit reached, trying the next model", file=sys.stderr)
        else:
            raise SystemExit("Gemini TTS batch request failed")
        raw = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        if raw[:4] == b"RIFF":
            open(path, "wb").write(raw)
        else:
            with wave.open(path, "w") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(raw)
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768, path


def split_lines(audio, weights):
    """Group pause-separated stretches into len(weights) consecutive clips, sized like the lines, cut at big pauses."""
    t = audio
    segs = gv.segments(t, min_gap=0.12)
    n, L = len(segs), len(weights)
    if n < L:
        raise SystemExit(f"only {n} speech stretches for {L} lines: cannot split")
    total = segs[-1][1] - segs[0][0]
    want = [total * w / sum(weights) for w in weights]
    gap_after = [segs[k + 1][0] - segs[k][1] for k in range(n - 1)] + [1.0]
    INF = float("inf")
    best = [[INF] * (n + 1) for _ in range(L + 1)]
    back = [[0] * (n + 1) for _ in range(L + 1)]
    best[0][0] = 0.0
    for li in range(1, L + 1):
        for j in range(li, n + 1):            # clip li covers segs[i:j]
            for i in range(li - 1, j):
                if best[li - 1][i] == INF:
                    continue
                dur = segs[j - 1][1] - segs[i][0]
                cost = best[li - 1][i] + (np.log(max(dur, 0.05) / want[li - 1])) ** 2 - 1.5 * min(gap_after[j - 1], 1.2)
                if cost < best[li][j]:
                    best[li][j], back[li][j] = cost, i
    cuts, j = [], n
    for li in range(L, 0, -1):
        i = back[li][j]
        cuts.append((segs[i][0], segs[j - 1][1]))
        j = i
    return list(reversed(cuts))


def shape(clip, fx):
    """Character touch: pitch (semitones, formants move with it), tempo, gain."""
    pitch, tempo, gain = float(fx.get("pitch", 0)), float(fx.get("tempo", 1)), float(fx.get("gain", 0))
    if not pitch and tempo == 1 and not gain:
        return clip
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
        with wave.open(a, "w") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(clip, -1, 1) * 32000).astype(np.int16).tobytes())
        af = f"rubberband=pitch={2 ** (pitch / 12):.4f}:tempo={tempo:.3f},volume={gain}dB"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", af, "-ar", str(SR), "-ac", "1", b], check=True)
        with wave.open(b) as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def write_wav(path, a):
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32000).astype(np.int16).tobytes())


def main(project_path, out_dir):
    p = json.load(open(project_path))
    name = os.path.splitext(os.path.basename(project_path))[0]
    cache = os.path.join(out_dir, "voice_cache")
    os.makedirs(cache, exist_ok=True)
    batch = p["voice"]["batch"]
    full, src = fetch(p, cache)
    full = gv.trim(full)
    lines = p["script"]["lines"]
    weights = [len(re.sub(r"\W", "", l.get("voiceText") or l["text"])) for l in lines]
    cuts = [tuple(c) for c in batch["cuts"]] if batch.get("cuts") else split_lines(full, weights)  # cuts: hand-checked [start, end] per line, when the automatic split is wrong

    out, clock, heard, t = [np.zeros(int(SR * 0.25), np.float32)], [], [], 0.25
    report = []
    for li, (line, (a, b)) in enumerate(zip(lines, cuts)):
        clip = full[int(max(0, a - 0.03) * SR): int((b + 0.06) * SR)]
        tmp = os.path.join(cache, f"{name}_line{li + 1:02d}.wav")
        write_wav(tmp, clip)
        check = gv.verify_clip(tmp, batch.get("style", "read this hindi conversation"), line.get("voiceText") or line["text"])
        with wave.open(tmp) as w:
            clip = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        clip = gv.cap_pauses(gv.trim(clip))
        clip = shape(clip, dict(batch["cast"][line["speaker"]], **({"tempo": line["tempo"]} if line.get("tempo") else {})))  # line.tempo: one line slower or faster than its speaker
        report.append(f"line {li + 1:2d} {line['speaker']:9s} {a:6.2f}-{b:6.2f}s → {len(clip) / SR:4.2f}s  check: {check}")
        toks = line["text"].split()
        groups, cur = [], []
        for i, tok in enumerate(toks):
            cur.append(i)
            if re.search(r'[.,:;!?]["”]?$', tok):
                groups.append(cur); cur = []
        if cur:
            groups.append(cur)
        segs = gv.segments(clip)
        while len(segs) > len(groups):
            k = min(range(len(segs) - 1), key=lambda j: segs[j + 1][0] - segs[j][1])
            segs[k] = [segs[k][0], segs[k + 1][1]]
            del segs[k + 1]
        if len(segs) != len(groups):
            segs, groups = [[0, len(clip) / SR]], [list(range(len(toks)))]
        for (s0, s1), g in zip(segs, groups):
            wts = [len(re.sub(r"[^\w]", "", toks[i])) + 2 for i in g]
            x = s0
            for i, wi in zip(g, wts):
                d = (s1 - s0) * wi / sum(wts)
                clock.append({"t": round(t + x, 3), "end": round(t + x + d * 0.95, 3)})
                heard.append({"w": toks[i].strip('"“”.,:;!?'), "start": round(t + x, 3), "end": round(t + x + d * 0.95, 3)})
                x += d
        out.append(clip)
        gap = 0.22 + float(line.get("beatAfter") or 0)
        out.append(np.zeros(int(SR * gap), np.float32))
        t += len(clip) / SR + gap
    print("\n".join(report))
    audio = np.concatenate(out)
    wav = os.path.join(out_dir, name + ".wav")
    write_wav(wav, audio)
    p["voice"].update({"source": "whisper", "clock": clock, "heard": heard, "audioName": os.path.basename(wav), "offset": 0,
                       "engine": "gemini-batch:1-request"})
    json.dump(p, open(os.path.join(out_dir, name + ".json"), "w"), indent=1, ensure_ascii=False)
    print(f"{wav}: {len(audio) / SR:.2f} s, {len(clock)} words (from {os.path.basename(src)})")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
