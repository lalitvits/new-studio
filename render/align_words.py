#!/usr/bin/env python3
"""Real word clock from Whisper (RULES 5.3): match Whisper's words (words.json from the Word clock action) to the script.

    align(project, words_json) -> (clock, heard)

Whisper hears Devanagari when run with language hi, so its words are matched to each line's voiceText (also Devanagari),
by a sequence alignment on spelling similarity: Whisper often splits ("नुकी ली") or joins ("सरके") words, and a script
word it did not hear on its own gets a time between its neighbours. Then each voiceText word is mapped back to the
written word of the same line; a written number ("112") takes the extra spoken words ("एक सौ बारह").
"""
import difflib
import re


def _norm(w):
    w = re.sub(r"[^\w\u0900-\u097F]", "", w.lower())
    w = re.sub("[\u093C\u0901\u0902\u0903]", "", w)            # nukta, chandrabindu, anusvara, visarga: often missing
    return w.replace("ॉ", "ो").replace("ू", "ु").replace("ी", "ि").replace("ा", "")


def _sim(a, b):
    a, b = _norm(a), _norm(b)
    return difflib.SequenceMatcher(None, a, b).ratio() if a and b else 0.0


def _align(script, heard):
    """Needleman-Wunsch: script tokens vs heard tokens; returns for each script token the index of its heard word or None."""
    n, m, GAP = len(script), len(heard), -0.35
    S = [[0.0] * (m + 1) for _ in range(n + 1)]
    B = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        S[i][0], B[i][0] = S[i - 1][0] + GAP, 1
    for j in range(1, m + 1):
        S[0][j], B[0][j] = S[0][j - 1] + GAP, 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            opts = [(S[i - 1][j - 1] + _sim(script[i - 1], heard[j - 1]) * 2 - 0.6, 0), (S[i - 1][j] + GAP, 1), (S[i][j - 1] + GAP, 2)]
            S[i][j], B[i][j] = max(opts)
    out, i, j = [None] * n, n, m
    while i > 0 or j > 0:
        b = B[i][j] if i > 0 and j > 0 else (1 if i > 0 else 2)
        if b == 0:
            out[i - 1] = j - 1; i -= 1; j -= 1
        elif b == 1:
            i -= 1
        else:
            j -= 1
    return out


def align(p, words_json):
    lines = p["script"]["lines"]
    heard = [w for w in words_json["words"] if w["word"].strip()]
    spoken, owner = [], []                                      # every voiceText token, and (line, written-word index) it belongs to
    for li, l in enumerate(lines):
        text = l["text"].split()
        vt = (l.get("voiceText") or l["text"]).split()
        extra = len(vt) - len(text)
        nums = [i for i, x in enumerate(text) if re.search(r"\d", x)]
        own, ti = [], 0
        for k in range(len(vt)):
            own.append(min(ti, len(text) - 1))
            if extra > 0 and nums and ti == max(nums, key=lambda i: len(text[i])) and own.count(ti) <= extra:
                continue                                        # the number keeps the next spoken word too
            ti += 1
        spoken += vt
        owner += [(li, o) for o in own]
    match = _align(spoken, [w["word"] for w in heard])
    t = [heard[j]["start"] if j is not None else None for j in match]
    e = [heard[j]["end"] if j is not None else None for j in match]
    if t and t[0] is not None and t[0] < 0.05 and e[0]:         # Whisper puts the first word at 0.0
        t[0] = max(0.0, e[0] - 0.4)
    known = [i for i, x in enumerate(t) if x is not None]
    for i in range(len(t)):                                     # words it did not hear on their own: between the neighbours
        if t[i] is None:
            a = max([k for k in known if k < i], default=None)
            b = min([k for k in known if k > i], default=None)
            if a is None:
                t[i] = t[b] - 0.25 * (b - i)
            elif b is None:
                t[i] = (e[a] or t[a] + 0.3) + 0.25 * (i - a - 1)
            else:
                t[i] = t[a] + (t[b] - t[a]) * (i - a) / (b - a)
            e[i] = None
    for i in range(1, len(t)):
        t[i] = max(t[i], t[i - 1] + 0.04)
    clock, heard_out, seen = [], [], set()
    for i, (li, wi) in enumerate(owner):
        if (li, wi) in seen:
            continue
        seen.add((li, wi))
        j = i
        while j + 1 < len(owner) and owner[j + 1] == (li, wi):
            j += 1
        end = e[j] if e[j] is not None else (t[j + 1] - 0.03 if j + 1 < len(t) else t[j] + 0.35)
        end = max(end, t[i] + 0.08)
        clock.append({"t": round(t[i], 3), "end": round(end, 3)})
        heard_out.append({"w": lines[li]["text"].split()[wi].strip('"“”.,:;!?'), "start": round(t[i], 3), "end": round(end, 3)})
    return clock, heard_out
