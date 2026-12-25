#!/usr/bin/env python3
"""Instagram post scheduler: a list of posts with a time, sent by the Instagram workflow when the time comes.

    python3 render/schedule_post.py add gyan-09-part2 "2026-12-26 19:00" [--mode post|draft] [--ref BRANCH]
    python3 render/schedule_post.py cancel gyan-09-part2
    python3 render/schedule_post.py list
    python3 render/schedule_post.py due            (prints the posts whose time has come, as JSON; used by the workflow)
    python3 render/schedule_post.py mark gyan-09-part2 sent|failed|skipped [note]

Times are India time (IST, +05:30) unless they carry their own offset. The list is publish/schedule.json on the
repository's default branch; .github/workflows/instagram-schedule.yml looks at it every 15 minutes, marks a due post
"sent" and commits that BEFORE it starts the Instagram workflow, so a post is never sent twice. A post more than
6 hours late (the scheduler was off) is not sent: it is marked "skipped" so nothing goes out at a strange hour.
"""
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PATH = os.path.join(ROOT, "publish", "schedule.json")
IST = timezone(timedelta(hours=5, minutes=30))
LATE = timedelta(hours=6)


def load():
    return json.load(open(PATH)) if os.path.exists(PATH) else {"posts": []}


def save(d):
    os.makedirs(os.path.dirname(PATH), exist_ok=True)
    json.dump(d, open(PATH, "w"), indent=1, ensure_ascii=False)
    open(PATH, "a").write("\n")


def parse_time(s):
    s = s.strip().replace("T", " ")
    m = re.fullmatch(r"(\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})(?::\d{2})?\s*(Z|[+-]\d{2}:?\d{2})?", s)
    if not m:
        sys.exit(f"time not understood: {s!r} (use e.g. 2026-12-26 19:00, India time)")
    t = datetime.strptime(f"{m[1]} {int(m[2]):02d}:{m[3]}", "%Y-%m-%d %H:%M")
    z = m[4]
    if not z:
        tz = IST
    elif z == "Z":
        tz = timezone.utc
    else:
        z = z.replace(":", "")
        tz = timezone((1 if z[0] == "+" else -1) * timedelta(hours=int(z[1:3]), minutes=int(z[3:5])))
    return t.replace(tzinfo=tz)


def show(t):
    return datetime.fromisoformat(t).astimezone(IST).strftime("%d %b %Y, %I:%M %p IST")


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    cmd, d, now = a[0], load(), datetime.now(timezone.utc)
    opt = lambda k, dflt: a[a.index(k) + 1] if k in a else dflt  # noqa: E731
    if cmd == "add":
        name, when = a[1], parse_time(a[2])
        if not re.fullmatch(r"[a-z0-9._-]+", name):
            sys.exit(f"bad name: {name}")
        mode = opt("--mode", "post")
        if mode not in ("post", "draft"):
            sys.exit("mode must be post or draft")
        if when <= now:
            sys.exit(f"{show(when.isoformat())} is already past")
        for p in d["posts"]:
            if p["name"] == name and p["status"] == "waiting":
                sys.exit(f"{name} is already waiting for {show(p['at'])}: cancel it first")
        d["posts"].append({"name": name, "at": when.isoformat(), "mode": mode, "ref": opt("--ref", ""), "status": "waiting",
                           "added": now.isoformat(timespec="seconds")})
        save(d)
        print(f"{name}: {mode} at {show(when.isoformat())}")
    elif cmd == "cancel":
        hit = [p for p in d["posts"] if p["name"] == a[1] and p["status"] == "waiting"]
        if not hit:
            sys.exit(f"nothing waiting for {a[1]}")
        for p in hit:
            p["status"] = "cancelled"
        save(d)
        print(f"{a[1]}: cancelled")
    elif cmd == "list":
        for p in d["posts"]:
            print(f"{p['status']:9s} {p['name']:24s} {p['mode']:5s} {show(p['at'])}  {p.get('note', '')}")
    elif cmd == "due":
        due, late = [], []
        for p in d["posts"]:
            if p["status"] != "waiting":
                continue
            t = datetime.fromisoformat(p["at"])
            if t <= now:
                (late if now - t > LATE else due).append(p)
        print(json.dumps({"due": due, "late": late}))
    elif cmd == "mark":
        name, status, note = a[1], a[2], " ".join(a[3:])
        for p in d["posts"]:
            if p["name"] == name and p["status"] in ("waiting", "sent"):
                p["status"], p["note"], p["done"] = status, note, now.isoformat(timespec="seconds")
                break
        else:
            sys.exit(f"no waiting post {name}")
        save(d)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
