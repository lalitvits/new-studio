#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #11 from Freesound (credentials added by the network proxy); older dk sets reused."""
import json, os, shutil, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
for d, keys in (("dk-05-hanuman-shakti", ("whoosh", "flute", "tabla", "chime", "bell", "conch", "rumble")), ("dk-08-ram-naam", ("birds", "river")), ("dk-10-vanthi-mazdoor", ("thunder", "ankle"))):
    S = os.path.join(HERE, "..", d, "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
    for k in keys: src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
# key: (query, min s, max s, a word the chosen name should hold)
WANT = {"wind": ("wind gust howling", 6, 120, "ind"), "leaves": ("leaves rustle", 1, 12, "ustling"), "flowers": ("cloth", 0.2, 3, "loth"), "breath": ("deep breath inhale exhale", 1, 5, "reath"), "drum": ("low drum hit", 0.4, 6, "rum")}
PICK = {"wind": 2}  # the first hits were too quiet
def get(url): return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
for key, (q, lo, hi, must) in WANT.items():
    u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 30, "sort": "rating_desc"})
    res = json.loads(get(u)).get("results", [])
    ok = [x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]]
    ok = [x for x in ok if must in x["name"]] or ok
    if not ok: print("NO MATCH", key, q); continue
    pick = ok[min(PICK.get(key, 0), len(ok) - 1)]; print(key, [(x["name"], round(x["duration"], 1)) for x in ok[:5]])
    open(os.path.join(OUT, key + ".mp3"), "wb").write(get(pick["previews"]["preview-hq-mp3"]))
    if key in ("flowers", "breath", "drum"):  # the sound must start at once: cut the silence before it
        f = os.path.join(OUT, key); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f + ".mp3", "-af", "silenceremove=start_periods=1:start_threshold=-46dB,alimiter=limit=0.8", "-q:a", "3", f + "_c.mp3"], check=True); os.replace(f + "_c.mp3", f + ".mp3")
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
