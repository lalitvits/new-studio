#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #9 from Freesound (credentials added by the network proxy); older dk sets reused."""
import json, os, shutil, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
for d, keys in (("dk-05-hanuman-shakti", ("sea", "gulls", "wind", "whoosh", "flute", "tabla", "chime", "bell", "conch", "rumble")), ("dk-08-ram-naam", ("birds", "steps", "river", "sparkle"))):
    S = os.path.join(HERE, "..", d, "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
    for k in keys: src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
# key: (query, min s, max s, a word the chosen name should hold)
WANT = {"scratch": ("stone scrape", 0.8, 20, "tone"), "splash": ("big water splash rock", 0.8, 8, "plash"), "under": ("underwater ambience bubbles", 3, 90, "nder"), "stone": ("heavy stone drag", 0.6, 12, "tone")}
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
