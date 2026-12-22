#!/usr/bin/env python3
"""Fetch the CC0 sounds for dharam.gita.gyan #1 from Freesound (credentials added by the network proxy). Writes sfx/<key>.mp3 + sfx/sources.json."""
import json, os, subprocess, sys, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
WANT = {  # key: (query, min s, max s)
  "river": ("", 0, 1e9), "birds": ("", 0, 1e9), "grass": ("", 0, 1e9), "dig": ("", 0, 1e9),
  "pour": ("pouring water", 1, 10), "chime": ("magic chime sparkle", 1, 8), "bite": ("bite fruit crunch", 0.3, 4),
  "bell": ("temple bell", 2, 14), "flute": ("flute sargam", 8, 40),
}
FIXED = {"flute": 844538, "river": 853672, "birds": 669105, "grass": 571952, "dig": 675977}   # chosen by hand (all CC0)
def get(url):
    return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
src = {}
for key, (q, lo, hi) in WANT.items():
    if key in FIXED:
        r = json.loads(get(f"https://freesound.org/apiv2/sounds/{FIXED[key]}/?fields=id,name,username,license,duration,url,previews"))
        res = [r]
    else:
        u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 15, "sort": "rating_desc"})
        res = json.loads(get(u)).get("results", [])
    pick = next((x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]), None)
    if not pick: print("NO MATCH", key, q); continue
    data = get(pick["previews"]["preview-hq-mp3"]); open(os.path.join(OUT, key + ".mp3"), "wb").write(data)
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
    print(f"{key:6} {pick['duration']:6.1f}s  {pick['name']} / {pick['username']}  ({len(data)//1024} KB)")
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
