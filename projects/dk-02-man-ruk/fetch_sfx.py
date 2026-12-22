#!/usr/bin/env python3
"""Fetch the new CC0 sounds for dharam.gita.gyan #2 from Freesound (credentials added by the network proxy); flute/bell/chime/birds are reused from #1."""
import json, os, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx")
src = json.load(open(os.path.join(HERE, "..", "dk-01-karm-phal", "sfx", "sources.json")))
src = {k: src[k] for k in ("flute", "bell", "chime", "birds")}
WANT = {"wind": ("strong wind howling storm", 8, 60), "whoosh": ("whoosh swish wind", 0.4, 3), "breeze": ("gentle breeze wind soft", 8, 60)}
def get(url): return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
for key, (q, lo, hi) in WANT.items():
    u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 20, "sort": "rating_desc"})
    res = json.loads(get(u)).get("results", [])
    pick = next((x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]), None)
    if not pick: print("NO MATCH", key, q); continue
    data = get(pick["previews"]["preview-hq-mp3"]); open(os.path.join(OUT, key + ".mp3"), "wb").write(data)
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
    print(f"{key:7} {pick['duration']:6.1f}s  {pick['name']} / {pick['username']}  ({len(data)//1024} KB)")
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
