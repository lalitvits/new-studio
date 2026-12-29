# Project: 2D animated Shorts / Reels for two pages

| Page | Content | Read before working | Projects |
|---|---|---|---|
| **@gyan.chordas** | comedy, survival paheli (15-35 s) | `RULES.md` | `projects/gyan-*` |
| **@dharam.gita.gyan** | Hindu gods, Gita, dharma stories | `RULES.md` **and** `RULES-DHARMA.md` (start at its section 0) | `projects/dk-*` |

**First decide which page the request is for.** Gods, Gita, Ramayana, Mahabharata, bhakti, "Hindu page", "dharam page" = @dharam.gita.gyan;
paheli, survival, Gyan / Papa / Chhotu = @gyan.chordas. Ask only if it is really unclear. Never mix the casts, looks, handles or accounts.

## First, always
**Read `RULES.md` fully before starting any new video, and again before showing any result.** It is the quality bar:
person + problem in the first 3 s, voice first, every action lands on its spoken word, punchline on the last word,
motion in every frame, camera in a 3D world, characters designed first, real sounds, checks before you show.

## How to work with the creator
- Reply in the language the creator writes in, short and clear. No long essays.
- Do not assume they can install software or run commands locally. Prefer web previews and cloud rendering; if something
  needs a tool, say exactly which one and why, once.
- If they paste only a script or only a topic: run the whole pipeline in `RULES.md` section 1. Do not ask what you can decide yourself.
- When you give ideas: three, each different in feeling and structure; at least one deliberate experiment.
- Always use the script format of `RULES.md` 3.6 so versions can be compared.
- Before building: show the script, **frame 0 (who, doing what, which problem)** and the camera plan, and wait for OK.
- Before rendering: show the 1 s contact sheets and the check findings (RULES.md section 12), and wait for OK.
- Report faithfully: what you checked, what is still weak. Never say "perfect" or "done" without looking at frames at full size.
- Do not publish, post or share anything without being asked.

## Characters
The creator designs their own characters. Ask for (or propose, then confirm) a one-line brief per character, make the
turnaround sheet, lock it, and only then build scenes (`RULES.md` section 8). Never mix art styles inside one video.
**Gyan cast is locked in the "real" look** (`series.look = "real"`, `projects/real-style/cast.json`, `RULES.md` 8.0): use it for every new Gyan video.

## Water: always `WaterFX` (both pages, hard rule)
For any water, sweat, rain, spills, puddles, splashes, or condensation, ALWAYS import and use `WaterFX` primitives (`WaterDropletCluster`, `WaterDrip`, `WaterPuddle`, `WaterRipple`, `WaterSplash`, `WaterStream`). Never draw water as flat solid circles or static dots.
Module `js/fx/water.js`, import from `js/fx/index.js`; how to use it: `RULES.md` 9.1. After changing it: `node render/water_sheet.mjs --out <dir>`.

## Look: always `CinematicFX` (both pages, hard rule)
All scenes (2D and 3D) MUST use the shared `CinematicFX` pipeline (`materials`, `lighting`, `PracticalLight`, `Reflection`, `Steam`, and `CinematicPost`). Never ship flat unlit shapes, raw ungraded renders, or non-deterministic frame animations.
2D canvas: import from `js/fx/index.js`. 3D (three.js): the same names from `js/fx/three/index.js`. How to use it: `RULES.md` 9.2. After changing it: `node render/cinema_sheet.mjs --out <dir>`.

## Secrets
Never write API keys into files or messages. Keys live in the platform's secret store (e.g. repository secrets) or an
untracked `.env`. If a key is needed, name the secret and say where to add it.

## After every finished video: Post / Draft on Instagram (@gyan.chordas)
- When a video is rendered and checked, end the turn with two buttons: **Post to Instagram** and **Save as draft**
  (plus the thumbnail and the caption shown in the message). Never post or draft before the creator presses one.
- On a press: `python3 render/make_post.py projects/<name>/<name>.json` (packs `publish/<name>/`: video, the 9:16
  thumbnail as cover, caption with title/answer, the Part 2 winners as @mentions, ask, @gyan.chordas, hashtags),
  commit + push it, then run the workflow:
  `gh api -X POST repos/lalitvits/new-studio/actions/workflows/instagram.yml/dispatches -f ref=<branch> -f 'inputs[name]=<name>' -f 'inputs[mode]=post|draft'`.
  Report the run's result (permalink, or the draft id). A draft is uploaded and checked but not posted (Instagram's
  API has no app drafts); "Post this draft" within 24 h uses `inputs[draft_id]`.
- **Schedule for a time** (creator gives a time, India time): pack + push as above, then
  `gh api -X POST repos/lalitvits/new-studio/actions/workflows/instagram-schedule.yml/dispatches -f ref=<default branch> -f 'inputs[action]=add' -f 'inputs[name]=<name>' -f 'inputs[at]=2026-12-26 19:00' -f 'inputs[mode]=post' -f 'inputs[ref]=<branch with publish/<name>>'`.
  The scheduler (`.github/workflows/instagram-schedule.yml`, list in `publish/schedule.json` on the default branch) checks every 15 min,
  so a post can go out up to ~20 min late; more than 6 h late it is skipped. `inputs[action]=cancel` removes one. Say the time back in IST.
- Part 2 videos: put the commenters who answered right in the project (`winners` or the SHOUTOUT card) so they are in
  the video AND tagged in the caption. Write the answer explanation in `post.caption`.
- Needs repository secrets `IG_ACCESS_TOKEN` and `IG_USER_ID` (see README, "Posting to Instagram"). Never ask for
  the key in chat.

## Growth notes (from the week-1 read of @gyan.chordas, details in `RULES.md` 14.1)
- Weak spot is **followers (~0.07% of plays) and comments**, not reach. Put the follow ask in the voice before the last line,
  the "comment 1, 2 ya 3" ask first in the caption, and give the pinned comment from `publish/<name>/pinned_comment.txt`.
- Post once a day, Part 2 about 2 days after Part 1. Caption first line = topic words, under ~125 characters.
- vidIQ's Instagram connection is another account (@chintukiduniaofficial): never present its numbers as ours. Our public stats: `vidiq_ig_profile` / `vidiq_ig_profile_reels` with handle `gyan.chordas`.

## Page dharam.gita.gyan (Hindu gods, Gita, dharma)
Where `RULES-DHARMA.md` and `RULES.md` differ, `RULES-DHARMA.md` wins: no comedy, a source for every verse and story, respect and
timeline checks, its own look, voices and palette. The Gyan cast, the Part 1 / Part 2 format, the "comment 1, 2 ya 3" ask and the growth notes above do not apply.
After a finished video: same two buttons and the same steps as above; the `dk-` folder name sends it to @dharam.gita.gyan (secrets
`DK_IG_ACCESS_TOKEN`, `DK_IG_USER_ID`). If those are not added yet, say so and give the video, cover, caption and pinned comment for posting by hand.
Never post it to @gyan.chordas.
