# Shorts Studio

A browser app for making 15-35 s vertical 2D cartoon comedy Shorts/Reels, built around [`RULES.md`](RULES.md).
It walks one video through the order of work in RULES section 1, draws the animation from code + data,
and checks the result against the rules before anyone sees it.

No install needed to use it: open `index.html` from any static host (GitHub Pages works) in Chrome, Edge or Firefox.
Everything you type is saved in your browser. Use **Export** to keep a project as a JSON file.

## The 9 steps

| Step | What you do | What the app checks |
|---|---|---|
| 1 Idea | 3 ideas with different feelings, one experiment, share test (4 lines). Pick one. | feelings differ, experiment present, share test 4/4 |
| 2 Script | Lines in the fixed format (RULES 3.6), punchline flag, held beats, gap notes, score 0-2 × 8. Save versions; changed lines are marked **(new)**. | word count, length vs limit, max 2 voices, lines ≤ 9 words, score ≥ 12/16 |
| 3 Characters | Series style guide (outline, ink, 8-12 colour palette, font). Design each character from parameters, see the turnaround (front · 3/4 · side · back) and the 9 expressions live, then **lock**. | distinct designs, child ≈ 0.7 adult, brief per character, all locked |
| 4 Voice + word clock | Acting direction per speaker, spoken spelling, voice plan to copy. Attach the voice file. Paste Whisper word times: the app shows the heard transcript next to the script (dropped / extra words) and builds the word clock. | real word times used, words/s, long silences inside lines |
| 5 Shots + camera | One shot per clause, each pinned to its trigger word (+ offset). Place, angle (8 kinds), camera move, key prop, people with view / face / gesture / held prop. “Auto shot list” makes a first pass. | 6+ angles, no repeat in a row, a new picture every ≤ 5 s, person in 0-3 s, every noun has a visual |
| 6 Sound | Sound list pinned to shots (moves with the word), kind, licence, source. CREDITS.md export. | room tone, silence before the punchline, licences, not a sound on every move |
| 7 Preview + sheets | Player with captions (2-3 words, highlighted on the real word time, at 62 % height), safe-area overlay, loop. 1 s contact sheets (20 per sheet), 1:1 frame view, 5-word sync check, motion-bar measurement, WebM recording. | motion ≥ 96 %, camera ≥ 83 %, no still window > 0.5 s, a person in every checked frame of 0-3 s |
| 8 Checks | All automatic checks + the by-eye checklist + a findings summary to send the creator. | RULES 12 and 16 |
| 9 Render + post | Cloud render instructions, post title / description / hashtags / the ONE ask, cover frame, and the log (skip %, share %, avg watch %) across all videos. | title 4-8 words, 3-5 hashtags |

The app opens with a demo project (“Bunty #1 · The Password”) so you can see every step filled in.

## How the animation works

- **Characters are code + data** (`js/draw/character.js`): design parameters from the locked sheet plus a pose
  contract per frame (view, face, gesture, held prop, mouth). Arms are one jointed drawing with computed hand
  positions (2-bone IK); held props sit in the fist with fingers drawn over them.
- **Faces live:** seeded blinks every ~2-5 s, eye darts, brows on emphasis, the mouth opens by the real loudness of
  the attached voice (or by syllables without one). Listeners look at the speaker.
- **Camera in a 2.5D world** (`js/draw/renderer.js`): background / mid / foreground layers with parallax, contact
  shadows, push-in, pull-out, pans, rise, drift and a light handheld shake. Shots join with a 0.5 s dissolve centred on
  the trigger word.
- **Places** (`js/draw/places.js`): room, door/porch, shop, office, each with 3 layers, 6+ props and something moving
  (clouds, curtains, cars, lamp flicker, dust, steam).
- Every frame is a pure function of time, so the preview, the checks and the cloud render show the same pictures.

## Cloud render (MP4)

The full-quality video is rendered on GitHub Actions, not on your laptop (RULES 13):

1. In the app: **Render + post → Export project JSON**. Commit it as `projects/<name>.json`.
2. Commit the voice next to it as `projects/<name>.mp3` (or `.wav` / `.m4a`).
   For each sound effect you want in the mix, commit the file (e.g. `projects/sfx/knock.wav`) and add
   `"file": "sfx/knock.wav"` to that sound in the JSON.
3. GitHub → **Actions → Render Short → Run workflow** with the project path.
4. Download the `short` artifact: `<name>.mp4` (1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz, faststart) and
   `<name>.qa.md` (duration, loudness, true peak, silence gaps, black / frozen frames, A/V length, words/s).

Audio master: voice on top, effects ducked under the voice (sidechain), ambience muted in planned silences,
loudness normalised to −14 LUFS with true peak −1.5 dB.

**Word clock:** commit the voice file and run **Actions → Word clock (Whisper)**, then paste `words.json` into the
Voice tab. Or locally: `pip install faster-whisper && python render/wordclock.py voice.mp3`.

Locally (optional, needs Node 18+, ffmpeg and `npx playwright install chromium`):

```bash
npm install
```

```bash
node render/render.mjs --project projects/bunty-01-password.json --out out/bunty.mp4
```

## Sample video

`projects/sample/` holds a ready-to-render copy of the demo with a **placeholder** voice (espeak-ng, made by
`render/placeholder_voice.py`, word times matched to its pauses) and **generated placeholder** sound effects in
`projects/sample/sfx/`. Run the *Render Short* action with `projects/sample/bunty-01-password.json` to get the MP4.
Replace the voice and the sounds with a real voice and CC0 recordings before publishing anything.

## Voice: one Gemini request per video

`render/gemini_voice_batch.py` makes the whole voice track in **one** Gemini TTS request (the free tier allows only a
few dozen a day). Gemini's multi-speaker mode takes 2 voices, so the cast is mapped onto 2 voices
(`voice.batch.speakers`), the result is cut at its pauses into one clip per script line (each clip checked by
speech-to-text, which has its own allowance), and each character gets its own touch with ffmpeg rubberband
(`voice.batch.cast`: pitch in semitones, tempo, gain). The request is cached, so re-runs are free.
Example config: `projects/gyan-03/make_project.py` (`BATCH`).

## Files

| Path | What |
|---|---|
| `index.html`, `css/`, `js/` | The app (plain ES modules, no build step) |
| `render/frame.html` | Headless frame renderer used by the cloud render |
| `render/render.mjs` | Frames → MP4, audio master, QA report; `--plan/--cuts/--part/--join` for parallel machines (cut by work, not by length) |
| `render/wordclock.py` | Whisper word timestamps |
| `.github/workflows/` | `render.yml` (parallel render), `wordclock.yml` |
| `projects/` | Exported projects (the demo is here) |
| `RULES.md`, `CLAUDE.md`, `RULES-PACK.md` | The rules pack this app follows |

## Limits (honest list)

- Inside the claude.ai hosted page, downloads (Export, PNG, WebM, CSV) are blocked by its sandbox: use **Copy JSON / Paste JSON** and the Copy buttons there, or host the app on GitHub Pages for downloads.
- The browser cannot transcribe speech; word times come from Whisper (Action above, or any Whisper tool).
- Sounds are planned in the app but mixed only in the cloud render, from files you commit with a known licence.
- Characters are drawn from parameters (body, head, hair, eyes, hook, colours). For a fully custom drawing style,
  extend `js/draw/character.js`; keep one style per series.
- The “every noun has a visual” check is a word-match heuristic; it can flag verbs or miss synonyms.
- Numbers in the checks are RULES.md’s starting bars. Replace them with your own after ~10 videos.

## Posting to Instagram (Post / Draft)

After a video is rendered, Claude offers two buttons: **Post to Instagram** and **Save as draft**. A press packs
`publish/<name>/` with `render/make_post.py` (video, the 9:16 thumbnail as the Reel cover, the caption with the
answer, the Part 2 winners as @mentions, the ask, @gyan.chordas and hashtags) and runs the GitHub workflow
**Instagram (post or draft)** (`.github/workflows/instagram.yml`, which runs `render/instagram_publish.py`).
You can also run that workflow yourself from the repository's **Actions** tab: pick the video folder and draft/post.

- **draft**: the video is uploaded to Instagram and checked, but not posted. Instagram's API cannot put it in the
  Instagram app's drafts; post it from the same workflow within 24 hours with the draft id from the run.
- **post**: uploaded and posted as a Reel now; the run shows the link.

### One-time setup (in a browser, Meta's "Instagram API with Unified login")
1. @gyan.chordas is a **Professional** account and is added to the business portfolio (business.facebook.com →
   Settings → Accounts → Instagram accounts).
2. developers.facebook.com → app **gyan_chordas_ig** (use case "Manage messaging & content on Instagram", business
   portfolio connected) → Use cases → Customise → **API setup with Unified login**.
3. **Create new configuration**: system-user access token, expiration **Never**, business asset = the @gyan.chordas
   Instagram account, permissions incl. `instagram_basic` and `instagram_content_publish`. Generate the token.
4. GitHub → repository **Settings → Secrets and variables → Actions → New repository secret**:
   `IG_ACCESS_TOKEN` = the token, `IG_USER_ID` = the Instagram account's ID (Business settings → Accounts →
   Instagram accounts → @gyan.chordas). Never paste the token in a chat or a file.
   For **@dharam.gita.gyan** (videos named `dk-*`) do steps 1-4 for that account and name the secrets
   `DK_IG_ACCESS_TOKEN` and `DK_IG_USER_ID`. A `dk-*` video never uses the @gyan.chordas key.
5. The script picks Facebook's or Instagram's API from the token itself, so a 60-day Instagram Login token
   (starts with "IG") also works; that one must be renewed before it runs out.

## Camera paths (learned from a reference Short)

The camera can travel **inside a shot** to whatever is being said, without a cut (face → display, faces → ceiling,
finger → hatch, hand → button):

- `shot.path = [{x, y, z}, {at, x, y, z, dur}, …]`: world point (x, y) in the frame centre with zoom z; each key is
  reached over `dur` seconds starting `at` seconds into the shot (smootherstep, light drift between keys).
- `char.lookUpAt`: from that second the character looks up (pairs with a path that tilts up).
- `shot.wipe = 'dust'`: a dust / smoke cloud sweeps across instead of the plain dissolve.
- Keep faces low with headroom when something is about to happen above them, but ABOVE the caption band (~60% of
  the height): in this series the captions and the 1-2-3 options sit at 62-80%. Prefer moving the camera to the object
  over cutting to a separate close-up card.
