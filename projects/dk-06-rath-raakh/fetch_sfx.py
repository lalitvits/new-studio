#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #6 from Freesound (credentials added by the network proxy); flute/bell/chime/birds/whoosh/wind/tabla/conch reused."""
import json, os, shutil, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
for proj, keys in (("dk-01-karm-phal", ("flute", "bell", "chime", "birds")), ("dk-02-man-ruk", ("whoosh", "wind")), ("dk-04-ganesh-dant", ("tabla",)), ("dk-05-hanuman-shakti", ("conch",))):
    S = os.path.join(HERE, "..", proj, "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
    for k in keys: src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
# key: (query, min s, max s, a word the chosen name should hold)
WANT = {"fire": ("fire crackling", 15, 180, "ire"), "fireburst": ("fire ignition burst", 1, 10, "fire"), "steps": ("footsteps dirt", 2, 20, ""), "arrows": ("arrows flying whoosh", 1, 20, "rrow")}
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
