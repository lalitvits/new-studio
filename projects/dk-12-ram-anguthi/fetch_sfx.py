#!/usr/bin/env python3
"""CC0 sounds for dharam.gita.gyan #12 from Freesound (credentials added by the network proxy); older dk sets reused."""
import json, os, shutil, subprocess, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "sfx"); os.makedirs(OUT, exist_ok=True)
src = {}
for d, keys in (("dk-05-hanuman-shakti", ("whoosh", "flute", "tabla", "chime", "bell", "conch", "rumble")), ("dk-08-ram-naam", ("birds",)), ("dk-11-ganesh-tulsi", ("wind", "drum", "breath"))):
    S = os.path.join(HERE, "..", d, "sfx"); m = json.load(open(os.path.join(S, "sources.json")))
    for k in keys: src[k] = m[k]; shutil.copy(os.path.join(S, k + ".mp3"), OUT)
# key: (query, min s, max s, a word the chosen name should hold)
PICK = {"coins": 2, "fall": 4, "ring": 4}  # a clatter of many coins; a long plain whoosh, no stutter
WANT = {"cave": ("cave ambience drips", 15, 180, "ave"), "ring": ("coin drop", 0.4, 5, "oin"), "coins": ("coins", 0.5, 8, "oin"), "crack": ("stone crack", 0.3, 5, "rack"), "fall": ("long whoosh", 1.5, 9, "hoosh"), "shimmer": ("magic shimmer sparkle", 1.5, 9, "himmer")}
def get(url): return subprocess.run(["curl", "-sS", "-m", "40", url], capture_output=True).stdout
def one(kv):
    key, (q, lo, hi, must) = kv
    u = "https://freesound.org/apiv2/search/text/?" + urllib.parse.urlencode({"query": q, "filter": 'license:"Creative Commons 0"', "fields": "id,name,username,license,duration,url,previews", "page_size": 30, "sort": "rating_desc"})
    for k in range(4):  # Freesound sometimes answers with an empty page
        try: res = json.loads(get(u)).get("results", []); break
        except ValueError: time.sleep(2 * k + 1); res = []
    ok = [x for x in res if lo <= x["duration"] <= hi and "publicdomain/zero" in x["license"]]; ok = [x for x in ok if must in x["name"]] or ok
    if not ok: print("NO MATCH", key, q); return
    pick = ok[min(PICK.get(key, 0), len(ok) - 1)]; print(key, [(x["name"], round(x["duration"], 1)) for x in ok[:5]]); f = os.path.join(OUT, key)
    open(f + ".mp3", "wb").write(get(pick["previews"]["preview-hq-mp3"]))
    if key != "cave":  # the sound must start at once: cut the silence before it
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f + ".mp3", "-af", "silenceremove=start_periods=1:start_threshold=-46dB,alimiter=limit=0.8", "-q:a", "3", f + "_c.mp3"], check=True); os.replace(f + "_c.mp3", f + ".mp3")
    src[key] = {k: pick[k] for k in ("id", "name", "username", "license", "url", "duration")}
with ThreadPoolExecutor(2) as ex: list(ex.map(one, WANT.items()))
json.dump(src, open(os.path.join(OUT, "sources.json"), "w"), indent=1)
