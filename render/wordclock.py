#!/usr/bin/env python3
"""Word clock (RULES 5.3): real start/end time of every spoken word, as JSON the app can paste.

    pip install faster-whisper
    python render/wordclock.py projects/bunty-01-password.mp3 > projects/bunty-01-password.words.json

Then open the app → Voice + word clock → paste the JSON → Compare → Use these word times.
"""
import json
import sys

import av
from faster_whisper import WhisperModel

# newer PyAV versions no longer take metadata_errors, which faster-whisper still passes
_open = av.open
def _open_compat(*a, **k):
    try:
        return _open(*a, **k)
    except TypeError:
        k.pop("metadata_errors", None)
        return _open(*a, **k)
av.open = _open_compat

audio = sys.argv[1]
model_size = sys.argv[2] if len(sys.argv) > 2 else "small"
lang = sys.argv[3] if len(sys.argv) > 3 else None
model = WhisperModel(model_size, device="cpu", compute_type="int8")
segments, info = model.transcribe(audio, word_timestamps=True, language=lang, vad_filter=False)
words = []
for seg in segments:
    for w in seg.words or []:
        words.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})
json.dump({"language": info.language, "words": words}, sys.stdout, ensure_ascii=False, indent=1)
