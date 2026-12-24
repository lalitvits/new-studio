#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #4 from Freesound (credentials added by the network proxy); flute/bell/chime/birds/whoosh are reused from #1 and #2."""
import json, os, shutil, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
for proj, keys in (("dk-01-karm-phal", ("flute", "bell", "chime", "birds")), ("dk-02-man-ruk", ("whoosh",))):
    S = os.path.join(HERE, "..", proj, "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
    for k in keys: src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
WANT = {"write": ("pencil writing paper", 3, 40), "snap": ("wood stick snap break", 0.2, 3), "dip": ("water drip plop single", 0.2, 3), "tabla": ("tabla loop", 4, 90), "night": ("crickets night", 8, 90)}
def get(url): return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
for key, (q, lo, hi) in WANT.items():
    u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 30, "sort": "rating_desc"})
    res = json.loads(get(u)).get("results", [])
    ok = [x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]]
    if not ok: print("NO MATCH", key, q); continue
    pick = ok[0]; print(key, [(x["name"], round(x["duration"], 1)) for x in ok[:5]])
    open(os.path.join(OUT, key + ".mp3"), "wb").write(get(pick["previews"]["preview-hq-mp3"]))
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
