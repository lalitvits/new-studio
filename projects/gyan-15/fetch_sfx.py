"""Fetch the CC0 sounds of Gyan #15 from Freesound (previews) and copy the ones reused from #13/#14."""
import json, os, shutil, subprocess, time
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(H, "sfx"); src = {}
for n, keys in (("04", ["dial"]), ("10-part2", ["breath"]), ("13", ["skid", "scooty", "thud", "horn"]), ("14", ["drone", "tick", "click", "sting", "whoosh"])):
    d = os.path.join(H, "..", "gyan-" + n, "sfx"); m = json.load(open(os.path.join(d, "sources.json")))
    for k in keys:
        shutil.copy(os.path.join(d, k + ".mp3"), S); src[k] = m[k]
NEW = dict(scrape=543625, impact=530486, carhorn=182474, honks=451496, traffic=319360, crowd=491405, helmetbreath=747772)
Q = dict(scrape="Metal Drag Short", impact="Metal Impact", carhorn="car horn", honks="traffic heavy busy street deep tone throaty horn honks short India", traffic="MUMBAI TRAFFIC", crowd="Crowd in panic", helmetbreath="knight's breath in his helmet")
def get(kv):  # through the search, by name: the single-sound address is not open to this session
    k, i = kv
    r = json.loads(subprocess.run(["curl", "-sf", "-G", "https://freesound.org/apiv2/search/text/", "--data-urlencode", "query=" + Q[k], "--data-urlencode", 'filter=license:"Creative Commons 0"', "--data-urlencode", "page_size=60",
                                   "--data-urlencode", "sort=" + ("downloads_desc" if k in ("carhorn", "impact", "dial") else "score"), "--data-urlencode", "fields=id,name,username,license,url,duration,previews"], capture_output=True, check=True).stdout)["results"]
    m = next(x for x in r if x["id"] == i)
    subprocess.run(["curl", "-sf", "-o", os.path.join(S, k + ".mp3"), m.pop("previews")["preview-hq-mp3"]], check=True); assert "publicdomain/zero" in m["license"], m
    return k, m
MF = os.path.join(S, "sources.json")
if os.path.exists(MF): src = {**src, **json.load(open(MF))}
for n, kv in enumerate((k, i) for k, i in NEW.items() if k not in src):  # one at a time: the service limits how often it answers
    time.sleep(6 if n else 0)
    try: k, m = get(kv); src[k] = m; print("ok", k)
    except Exception as e: print("not now", kv[0], type(e).__name__)
json.dump(src, open(MF, "w"), indent=1); print(len(src), "missing", [k for k in NEW if k not in src])
