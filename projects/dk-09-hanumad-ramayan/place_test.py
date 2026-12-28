"""Himalaya check: four looks of the new place with the locked cast. Writes <out>.json for render/stills.mjs."""
import json, sys, os, copy
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, "..", "dk-08-ram-naam", "dk-08-ram-naam.json")
p = json.load(open(os.path.join(H, "dk-09-hanumad-ramayan.json"))); q = json.load(open(R)); cast = json.load(open(os.path.join(H, "cast.json")))
p["series"] = {**q["series"], **cast["series"]}; p["characters"] = cast["characters"]; p["hud"] = {}; p["sounds"] = []; p["post"] = {}; p["ideas"] = []
for k in ("chosenIdea", "score", "checks", "approvals"): p[k] = copy.deepcopy(q.get(k))
ch = lambda i, x, f, **k: {"id": i, "x": x, "enterFrom": 0, "view": "three", "expr": "neutral", "arm": "down", "held": "none", "look": 0, "facing": f, "armNow": True, **k}
V, N = "c_valmiki", "c_hanuman"
def shot(i, line, chars, path, **k):
    return {**copy.deepcopy(q["shots"][1]), "id": f"t{i}", "trigger": {"line": line, "word": 0}, "place": "himalaya", "chars": chars, "path": [path], "ay": None, "action": "", "visual": "", **k}
warm = {"warm": "#ffd9a0", "cool": "#29456e", "coolAmt": 0.05, "warmAmt": 0.14, "bloom": 0.14, "shafts": 0.06, "dust": 10, "vignette": 0.3}
cold = {**warm, "coolAmt": 0.14, "warmAmt": 0.04}
p["shots"] = [
 shot(1, 0, [ch(N, 0.0, 1, expr="serene", scale=0.8)], {"x": 0, "y": -640, "z": 0.62}, calm=0.1, grade=cold, hm={"carve": 0}),
 shot(2, 2, [ch(N, 0.25, 1, expr="serene", scale=0.95)], {"x": 380, "y": -520, "z": 0.95}, calm=0.45, grade=warm, hm={"carve": {"from": 0.2, "to": 1, "at": 0, "dur": 4}}),
 shot(3, 3, [ch(V, -0.62, 1, expr="sad", held="pothi"), ch(N, 0.55, -1)], {"x": 0, "y": -520, "z": 0.86}, calm=0.75, grade=warm, hm={"carve": 1}),
 shot(4, 8, [ch(V, -0.55, 1, expr="happy", arm="pothi"), ch(N, 0.5, -1, expr="serene", arm="pranam")], {"x": 0, "y": -600, "z": 0.72}, calm=1, grade=warm, hm={"carve": 1, "glow": 0.9, "snow": 0.2}),
]
json.dump(p, open(sys.argv[1], "w"), ensure_ascii=False)
