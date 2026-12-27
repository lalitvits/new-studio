#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #8 from Freesound (credentials added by the network proxy); the dk-07 set reused."""
import json, os, shutil, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
S = os.path.join(HERE, "..", "dk-07-bhishma-pratigya", "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
for k in ("flute", "bell", "chime", "birds", "whoosh", "wind", "tabla", "conch", "arrows", "steps"): src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
# key: (query, min s, max s, a word the chosen name should hold)
WANT = {"river": ("river water gentle flowing", 8, 120, "iver"), "bowdraw": ("bow draw", 0.3, 8, "ow"), "bowshot": ("bow arrow", 0.2, 6, "ow"), "sparkle": ("magic sparkle chimes", 0.8, 8, "Celesta"), "crowd": ("people murmur hall indoor", 6, 90, "")}
def get(url): return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
for key, (q, lo, hi, must) in WANT.items():
    u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 30, "sort": "rating_desc"})
    res = json.loads(get(u)).get("results", [])
    ok = [x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]]
    ok = [x for x in ok if must in x["name"]] or ok
    if not ok: print("NO MATCH", key, q); continue
    pick = ok[0]; print(key, [(x["name"], round(x["duration"], 1)) for x in ok[:5]])
    open(os.path.join(OUT, key + ".mp3"), "wb").write(get(pick["previews"]["preview-hq-mp3"]))
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
