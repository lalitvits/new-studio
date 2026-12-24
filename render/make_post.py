#!/usr/bin/env python3
"""Package a finished video for Instagram: publish/<name>/ with video.mp4, cover.jpg, caption.txt and post.json.

    python3 render/make_post.py projects/gyan-04/gyan-04.json            (video from out/gyan-04.mp4)
    python3 render/make_post.py projects/gyan-04/gyan-04.json --video out/other.mp4

Caption = project.post.caption if written, else title + description; then, for a Part 2, the commenters who
answered right (project.winners, or the @handles on the SHOUTOUT card) as @mentions; the ask; the channel handle;
hashtags (project + channel.json). Cover = projects/<name>/<name>_cover_9x16.png (the thumbnail), as JPEG; if there is
none, the frame at post.coverTime. Checked against Instagram's limits (2200 characters, 30 hashtags, 20 @mentions).
The folder is committed, so the Instagram workflow (.github/workflows/instagram.yml) can send it.
"""
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def channel_for(name):
    """The page a project belongs to: channel.json, or its 'pages' entry whose key starts the project's name (dk- = @dharam.gita.gyan)."""
    channel = json.load(open(os.path.join(ROOT, "channel.json")))
    for prefix, page in channel.get("pages", {}).items():
        if name.startswith(prefix):
            return page
    return channel


def winners_of(p):
    if p.get("winners"):
        return [w if w.startswith("@") else "@" + w for w in p["winners"]]
    for c in (p.get("hud") or {}).get("cards", []):
        lines = c.get("lines") or []
        if lines and "SHOUTOUT" in lines[0].upper():
            return [l for l in lines[1:] if l.startswith("@")]
    return []


def build_caption(p, channel):
    post = p.get("post") or {}
    parts = []
    if post.get("caption"):
        parts.append(post["caption"].strip())
    else:
        title = post.get("title") or p.get("name", "")
        desc = re.sub(r"#\w+", "", post.get("description", "")).strip()
        parts.append(title.strip())
        if desc:
            parts.append(desc)
    win = winners_of(p)
    if win and not all(w in "\n".join(parts) for w in win):
        parts.append("Sahi jawaab dene walon ko shoutout 🏆\n" + " ".join(win))
    if post.get("ask") and post["ask"] not in "\n".join(parts):
        parts.append(post["ask"].strip() + " 👇")
    handle = "@" + channel["instagram"].lstrip("@")
    if handle not in "\n".join(parts):
        parts.append(channel.get("follow") or f"Follow {handle} for more Gyan 💡")
    tags = []
    for t in (post.get("hashtags", "").split() + channel.get("always_hashtags", [])):
        if t.startswith("#") and t.lower() not in [x.lower() for x in tags] and t.lower() not in "\n".join(parts).lower().split():
            tags.append(t)
    caption = "\n\n".join(parts) + ("\n\n" + " ".join(tags) if tags else "")
    problems = []
    if len(caption) > 2200:
        problems.append(f"caption is {len(caption)} characters (Instagram allows 2200)")
    if len(re.findall(r"#\w+", caption)) > 30:
        problems.append("more than 30 hashtags")
    if len(re.findall(r"@[\w.]+", caption)) > 20:
        problems.append("more than 20 @mentions")
    first = caption.split("\n")[0]
    if len(first) > 125:
        problems.append(f"first line is {len(first)} chars; Instagram cuts it at ~125, put the topic words (e.g. 'lift phans gayi') first")
    if "follow" not in channel and not re.search(r"[1-3]\b|comment|jawaab|answer", first, re.I):
        problems.append("first line has no topic/answer hook (RULES 14: topic words and the comment ask first)")
    return caption, problems


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    proj = os.path.abspath(args[0])
    p = json.load(open(proj))
    name = os.path.splitext(os.path.basename(proj))[0]
    video = os.path.abspath(args[args.index("--video") + 1]) if "--video" in args else os.path.join(ROOT, "out", name + ".mp4")
    if not os.path.exists(video):
        sys.exit(f"no video at {video}: render it first")
    channel = channel_for(name)
    out = os.path.join(ROOT, "publish", name)
    os.makedirs(out, exist_ok=True)
    shutil.copyfile(video, os.path.join(out, "video.mp4"))
    cover_png = os.path.join(os.path.dirname(proj), f"{name}_cover_9x16.png")
    cover = os.path.join(out, "cover.jpg")
    if os.path.exists(cover_png):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", cover_png, "-q:v", "2", cover], check=True)
        cover_src = os.path.relpath(cover_png, ROOT)
    else:
        at = str((p.get("post") or {}).get("coverTime") or 0)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", at, "-i", video, "-frames:v", "1", "-q:v", "2", cover], check=True)
        cover_src = f"frame at {at} s (no thumbnail made yet)"
    caption, problems = build_caption(p, channel)
    open(os.path.join(out, "caption.txt"), "w").write(caption + "\n")
    meta = {"name": name, "project": os.path.relpath(proj, ROOT), "video": "video.mp4", "cover": "cover.jpg", "coverFrom": cover_src,
            "winners": winners_of(p), "account": channel["instagram"], "sizeMB": round(os.path.getsize(video) / 1e6, 1), "problems": problems}
    pinned = (p.get("post") or {}).get("pinned") or channel.get("pinned") or "Kal ka jawaab chahiye? Follow karo @%s aur apna jawaab (1, 2 ya 3) comment karo 👇" % channel["instagram"].lstrip("@")
    open(os.path.join(out, "pinned_comment.txt"), "w").write(pinned + "\n")
    json.dump(meta, open(os.path.join(out, "post.json"), "w"), indent=1, ensure_ascii=False)
    print(f"publish/{name}: video {meta['sizeMB']} MB, cover from {cover_src}, caption {len(caption)} chars, winners {meta['winners'] or 'none'}")
    for pr in problems:
        print("PROBLEM:", pr)
    print("\n" + caption)
    print("\nPinned comment (post it by hand and pin it; also reply to early comments within the hour):\n" + pinned)


if __name__ == "__main__":
    main()
