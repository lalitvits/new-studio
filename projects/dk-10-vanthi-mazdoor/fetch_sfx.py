#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #10 from Freesound (credentials added by the network proxy); older dk sets reused."""
import json, os, shutil, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
for d, keys in (("dk-05-hanuman-shakti", ("whoosh", "flute", "tabla", "chime", "bell", "conch", "rumble")), ("dk-08-ram-naam", ("birds", "steps", "river"))):
    S = os.path.join(HERE, "..", d, "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
    for k in keys: src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
# key: (query, min s, max s, a word the chosen name should hold)
WANT = {"rain": ("rain", 20, 180, "ain"), "flood": ("river", 15, 180, "iver"), "thunder": ("thunder rumble distant", 3, 30, "hunder"), "neigh": ("horse neigh", 0.8, 6, "orse"),
        "swish": ("stick swish fast", 0.1, 1.5, "ish"), "hit": ("whip crack", 0.1, 2.5, "crack"), "mud": ("gravel pour", 0.5, 2.5, "ravel"), "ankle": ("jingle bells shake", 0.8, 40, "ingl")}
PICK = {"rain": 1, "flood": 1, "ankle": 2}  # the first hit was too quiet or late
def get(url): return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
for key, (q, lo, hi, must) in WANT.items():
    u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 30, "sort": "rating_desc"})
    res = json.loads(get(u)).get("results", [])
    ok = [x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]]
    ok = [x for x in ok if must in x["name"]] or ok
    if not ok: print("NO MATCH", key, q); continue
    pick = ok[min(PICK.get(key, 0), len(ok) - 1)]; print(key, [(x["name"], round(x["duration"], 1)) for x in ok[:5]])
    open(os.path.join(OUT, key + ".mp3"), "wb").write(get(pick["previews"]["preview-hq-mp3"]))
    if key in ("swish", "hit", "mud", "ankle", "neigh"):  # the sound must start at once: cut the silence before it
        f = os.path.join(OUT, key); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f + ".mp3", "-af", "silenceremove=start_periods=1:start_threshold=-38dB,alimiter=limit=0.8", "-q:a", "3", f + "_c.mp3"], check=True); os.replace(f + "_c.mp3", f + ".mp3")
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
