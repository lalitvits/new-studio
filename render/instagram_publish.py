#!/usr/bin/env python3
"""Send a packaged video (publish/<name>/ from render/make_post.py) to Instagram as a Reel, with its cover and caption.

    python3 render/instagram_publish.py publish/gyan-04 --mode draft     upload + check, NOT posted
    python3 render/instagram_publish.py publish/gyan-04 --mode post      upload and post now
    python3 render/instagram_publish.py publish/gyan-04 --mode post --draft-id <id>   post a draft made in the last 24 h

Runs in .github/workflows/instagram.yml. Needs two repository secrets (never in files or chat):
  IG_ACCESS_TOKEN  either a system-user token from "Instagram API with Unified login" (instagram_content_publish,
                   never expires; sent to graph.facebook.com) or an Instagram Login token (starts with IG;
                   instagram_business_content_publish; graph.instagram.com). The host is picked from the token.
  IG_USER_ID       the Instagram professional account's ID (Business settings → Accounts → Instagram accounts)
and COVER_URL, a public link to cover.jpg (the workflow builds it from the public repo at the exact commit).

How: Instagram's Content Publishing API. 1) create a REELS container with upload_type=resumable, the caption and
cover_url; 2) upload video.mp4 straight to rupload.facebook.com (no public video link needed); 3) wait until the
container is FINISHED; 4) --mode post: media_publish, then print the permalink. Instagram's API has no "save to
drafts in the Instagram app": a draft here is a checked, uploaded container that is not published; it can be posted
within 24 hours with --draft-id, after that run --mode post again.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = os.environ.get("IG_API", "")  # chosen from the token below when not set
RUPLOAD = os.environ.get("IG_RUPLOAD", "https://rupload.facebook.com/ig-api-upload/v23.0")


class IGError(Exception):
    pass


def call(method, url, params=None, data=None, headers=None, soft=False):
    if params:
        url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        try:
            err = json.loads(body).get("error", {})
            msg = f"{err.get('message')} (code {err.get('code')}, subcode {err.get('error_subcode')})" if err else body[:500]
        except Exception:
            msg = body[:500]
        if soft:
            raise IGError(f"HTTP {e.code}: {msg}")
        sys.exit(f"Instagram said HTTP {e.code}: {msg}")


def summary(text):
    print(text)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
            f.write(text + "\n")


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    folder = a[0]
    mode = a[a.index("--mode") + 1] if "--mode" in a else "draft"
    draft_id = a[a.index("--draft-id") + 1] if "--draft-id" in a and a[a.index("--draft-id") + 1:] else ""
    token, user = os.environ.get("IG_ACCESS_TOKEN", ""), os.environ.get("IG_USER_ID", "")
    if not token or not user:
        sys.exit("Missing secrets: add IG_ACCESS_TOKEN and IG_USER_ID (for dk- videos: DK_IG_ACCESS_TOKEN and DK_IG_USER_ID) in the repository's Settings → Secrets and variables → Actions.")
    global API
    if not API:  # Instagram Login tokens start with "IG"; Facebook Login / Unified login (system user) tokens with "EA"
        API = "https://graph.instagram.com/v23.0" if token.startswith("IG") else "https://graph.facebook.com/v23.0"
    print("using", API.split("/")[2])
    meta = json.load(open(os.path.join(folder, "post.json")))
    if meta.get("problems"):
        sys.exit("Fix these first (re-run render/make_post.py): " + "; ".join(meta["problems"]))
    caption = open(os.path.join(folder, "caption.txt")).read().strip()
    auth = {"access_token": token}
    try:  # never post to the wrong page: the key must belong to the account this video was packed for
        owner = call("GET", f"{API}/{user}", dict(auth, fields="username"), soft=True).get("username", "")
    except (IGError, urllib.error.URLError, OSError) as e:
        sys.exit(f"Could not check which account the key belongs to, nothing was sent: {e}")
    if owner.lower() != meta["account"].lstrip("@").lower():
        sys.exit(f"Wrong account: this video is for @{meta['account']}, but the key belongs to @{owner}. Nothing was sent.")

    if not draft_id:
        params = dict(auth, media_type="REELS", upload_type="resumable", caption=caption, share_to_feed="true")
        if os.environ.get("COVER_URL"):
            params["cover_url"] = os.environ["COVER_URL"]
        video = os.path.join(folder, meta.get("video", "video.mp4"))
        body = open(video, "rb").read()
        # The upload server sometimes answers "ProcessingFailedError" for a good file: try again with a new container.
        # Nothing is published in this step, so a retry can never post twice.
        for n, wait in enumerate((20, 45, 90, 0), 1):
            c = call("POST", f"{API}/{user}/media", params)
            cid = c["id"]
            try:
                r = call("POST", c.get("uri") or f"{RUPLOAD}/{cid}", data=body, soft=True,
                         headers={"Authorization": f"OAuth {token}", "offset": "0", "file_size": str(len(body))})
                if r.get("success", True):
                    break
                why = str(r)
            except (IGError, urllib.error.URLError, OSError) as e:
                why = str(e)
            print(f"upload try {n} failed: {why}", flush=True)
            if not wait:
                sys.exit(f"Video upload failed {n} times, nothing was posted. Last answer: {why}")
            time.sleep(wait)
        print(f"uploaded {len(body) / 1e6:.1f} MB to container {cid} (try {n})")
    else:
        cid = draft_id
    for _ in range(60):  # up to ~10 minutes of processing
        st = call("GET", f"{API}/{cid}", dict(auth, fields="status_code,status"))
        code = st.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            sys.exit(f"Instagram could not process the video: {st.get('status')} ({code})")
        time.sleep(10)
    else:
        sys.exit("Instagram is still processing the video after 10 minutes; try --mode post --draft-id " + cid)

    if mode != "post":
        summary(f"### Draft ready (not posted)\n\n`{meta['name']}` is uploaded and checked by Instagram for @{meta['account']}.\n"
                f"Draft id: `{cid}`. Post it within 24 hours with mode **post** and this draft id, or run **post** again later.")
        return
    pub = call("POST", f"{API}/{user}/media_publish", dict(auth, creation_id=cid))
    link = call("GET", f"{API}/{pub['id']}", dict(auth, fields="permalink")).get("permalink", "")
    summary(f"### Posted on Instagram\n\n`{meta['name']}` is live on @{meta['account']}: {link}")


if __name__ == "__main__":
    main()
