# RULES-DHARMA: dharam.gita.gyan (Hindu gods, Gita, dharma), bhakti-and-knowledge Shorts / Reels

Read this file AND `RULES.md` before every dharam.gita.gyan video, and again before showing a result.
`RULES.md` stays the craft bar (motion, camera, voice first, word clock, sound, checks). **Where this file differs, this file wins
for dharam.gita.gyan.** The comedy rules (joke, punchline, rule of three) do not apply here; they are replaced by section 3.

Account: **@dharam.gita.gyan** (new, separate). Never post to @gyan.chordas from here (section 9).

---

## 0. Start here in a new chat
Everything the page needs is in this repo; no old chat is needed.

1. Read `RULES.md`, then this file. Look at `projects/dk-05-hanuman-shakti/sheets/sheet_1s.jpg` and `turnaround.png`: that is the current look and bar.
2. **Next number:** the highest `projects/dk-<nn>-*` plus one. Another chat may hold a newer reel on its own branch: run `git fetch`, then
   `git branch -r --no-merged HEAD`, and look for `projects/dk-*` or `js/draw/*` changes there; if there are any, tell the creator before building.
3. The creator sends a topic, a script, or just "next reel" (then propose three topics not in the list below, with the source of each).
4. Copy the structure of the newest `dk-*` project (`voice_stage.py`, `fetch_sfx.py`, `make_project.py`, `cast.json`), not `gyan-*`.
5. Follow section 11, stopping at both "wait for OK" points.

### Reels so far (do not repeat a story or verse)
| # | Folder | Story | Source | Closing comment ask |
|---|---|---|---|---|
| 1 | `dk-01-karm-phal` | Bal Krishna, Bal Hanuman, the mango seed (imagined) | Gita 2.47 | जय श्री कृष्ण |
| 2 | `dk-02-man-ruk` | Arjun cannot hold his mind | Gita 6.34-35 | जय श्री कृष्ण |
| 3 | `dk-03-main-peeche` | Neha compares herself at 2 a.m. (imagined) | Gita 6.5 | जय श्री कृष्ण |
| 4 | `dk-04-ganesh-dant` | Why Ganesha broke his tusk | Mahabharata, Adi Parva (popular editions) | गणपति बप्पा मोरया |
| 5 | `dk-05-hanuman-shakti` | Hanuman reminded of his strength | Ramcharitmanas, Kishkindha Kand | जय बजरंगबली |
| 6 | `dk-06-rath-raakh` | Arjun's chariot burns when Krishna steps down | Mahabharata, Shalya Parva | जय श्री कृष्ण |
| 7 | `dk-07-bhishma-pratigya` | Krishna breaks his own vow (the wheel) to keep Bhishma's | Mahabharata, Bhishma Parva; vow: Udyoga Parva | जय श्री कृष्ण |
| 8 | `dk-08-ram-naam` | Hanuman ji stands before Shri Ram's arrows with only the name of Ram | Folk tale (लोककथा), not in the Valmiki Ramayana or Ramcharitmanas | जय श्री राम |
| 9 | `dk-09-hanumad-ramayan` | Hanuman ji sinks his own Ramayan so that Valmiki's is read | Folk tale (लोककथा, हनुमद् रामायण), not in the Valmiki Ramayana or Ramcharitmanas | जय बजरंगबली |
| 10 | `dk-10-vanthi-mazdoor` | Mahadev works as a labourer for old Vanthi amma of Madurai; the king's blow is felt by everybody | Halasya Mahatmya / Tiruvilaiyadal Puranam, leela 61 (not the Shiva Purana) | हर हर महादेव |
| 11 | `dk-11-ganesh-tulsi` | why tulsi is not offered to Ganesh ji: two shraap given in anger, then a blessing | Brahmavaivarta Purana, Ganapati Khanda (chapter not confirmed); "do vivah" and the tapasya scene are the popular telling | गणपति बप्पा मोरया |
| 12 | `dk-12-ram-anguthi` | Hanuman ji finds a mountain of identical Ram rings in Patal: in every kalpa the ring falls again, accept change | folk tale of the Ramayana tradition (not in Valmiki), told in several versions | जय श्री राम |

Add a row for every new reel, in the same commit as its render.

### Ready to reuse
- **Characters** (`style`, `accessory` in `cast.json`; copy the entry from that reel's cast):
  grown Krishna, Arjun (`epic`, dk-02) · Neha, Maa (`real`, dk-03) · Ganesha, Vyasa (`epic`, seated, dk-04; never mirror Ganesha) ·
  Hanuman, Jambavan, Angad, vanaras (`epic`, dk-05). Valmiki (`epic`, dk-09; `held`/`arm: 'pothi'`, `view: 'back'`) ·
  Hanuman arms `overhead` (+ `fx.slab`), `carve`, `give`, `heart`, flying `fx.carry` (dk-09). Mahadev, king on horse or on foot, Vanthi amma, labourer (dk-10; arms `back`, `dance`, `cheek`, `tip`, `eat`, `give`; face `pain`; `weep: 0..1` = tears). Devi Tulsi, Riddhi, Siddhi, the bhakt with her thali (dk-11; arms `offer` with `held: 'tulsi' / 'durva'`, `mala` with `held: 'mala'`, `heart`; `po.wind` moves the hair; Ganesh ji: arm `dhyan`, expression `stern` = firm, never angry). Yamraj (`king+yam`, danda = `held: 'trishul'`), Nagraj Vasuki (`vasuki`), Hanuman's `fx.palmRing` with arm `give`, face `wonder` (dk-12). The bal (child) versions in dk-01 are the old cartoon look: do not use them in new reels.
- **Places:** `banyan`, `kurukshetra`, `bedroom`, `ashram`, `sagar` (sea shore), `gagan` (sky), `himalaya` (`hm: {carve, glow, wall, big, slabs}`), `sindhu` (sea cliff; `hm: {edge, stones, deep}`), `verse` (the card). 3D with the flying camera: `vaigai` (`js/world3d/vaigai.js`: river in flood or calm, breach, bank, huts, Madurai gopurams, storm to golden sky), hooked up as in `projects/dk-10-vanthi-mazdoor/scene.js`. `mandir` (`js/world3d/mandir.js`: home mandir with the Ganesh murti, diyas, bells, tulsi pot at the door) and `ganga` (`js/world3d/ganga.js`: ghat, peepal, river, Himalaya; `update(t, {storm, gold, flash, asur})`), both flown through in `projects/dk-11-ganesh-tulsi/scene.js` (two worlds, the change hidden in a flame). `patal` (`js/world3d/patal.js`: Patal lok, the mountain of राम rings, Vasuki's coils, crystals; `one()` = a single ring), `ayodhya3d` and `dive` (`js/world3d/ayodhya3d.js`: the palace with a sunset jharokha, the city gate at `GX`, the crack and the rock throat; `aim('palace' | 'gate')`), all flown through in `projects/dk-12-ram-anguthi/scene.js` (also the wheel of ages; `fly(..., move)` keeps a thing the camera rides with sharp). `calm` 0→1 turns the mood from storm/night to
- **Asks in the middle, no end card (dk-12, creator's wish):** `hud.followMid = {handle, from, to, tapAt, y, comment: {at, text, typeAt}}`: pill and a comment box that types itself; leave out the `verse` shot and name the source in the voice and caption.
  golden light (in `ashram` it is the time of day: 0 morning, 1 night). A new place goes in its own `js/draw/<name>.js` and is registered in `places.js`
  (PLACES, WITH_OVER, WITH_FAR) and `js/store.js`.
- **Voices** (Gemini, one batch request): Sutradhar = Charon, tempo 1.10-1.20 · Krishna = Achird · Ganesha = Achird · Hanuman = Orus, pitch -1 · Vyasa = Charon, pitch -2 ·
  Jambavan = Algenib · Neha / Maa = Sulafat, pitch +2 / -1.
- **Tools:** `python3 projects/<n>/voice_stage.py`, `fetch_sfx.py`, `make_project.py`; `node render/cast_sheet.mjs <cast.json> <out.png>`;
  `node render/stills.mjs --project <json> --out <dir> --sheet 1`; `node render/motion_check.mjs <json>`; `node render/render.mjs --project <json> --out out/<n>.mp4`;
  `node render/cover.mjs --project <json> --t <s> --title "l1|l2" --sub ".." --handle "@dharam.gita.gyan" --out projects/<n>/<n>_cover_9x16.png`.
- Shared drawing code also serves @gyan.chordas: after changing it, compare one still of an older `dk-*` and one `gyan-*` project with the version before.

### What the creator has asked for (standing)
- Story-telling style with a narrator (Sutradhar); the lesson at the end; the hook in the first line.
- Dialogue not slow. Deep, grown-up, expressive storyteller voice. The follow line is said by the Sutradhar, not by the deity.
- Characters grown up and realistic, not cartoon children; hair that looks like hair.
- Background visible, not only characters: zoom in **and** out, wide shots, details of the place.
- Joined palms must look right (palms together, elbows low, eyes closed): use `namaste()` in `js/draw/human.js`.

---

## 1. What the page is
One short story or one verse, one lesson, told warmly in simple Hindi. The viewer should feel calm, understood, and want to
share it with a family member. Not comedy, not debate, not news.

## 2. Respect and accuracy (hard gates; nothing is shown to the creator until these pass)
1. **Source for every verse and story.** Gita verse: chapter + verse number + the exact Sanskrit from a trusted edition
   (Gita Press Gorakhpur or similar). Story: name the source (Valmiki Ramayana, Ramcharitmanas, Bhagavata Purana, Mahabharata...).
   Write the source in the project file and on the end card. If unsure, say so and ask the creator; never invent a verse or a "Gita says...".
2. **Check the Sanskrit letter by letter** against the source (matras, visarga, danda) after it is typed, and again on the rendered end card.
3. **Meaning in simple Hindi, close to the verse.** Do not add a meaning the verse does not hold. No made-up "Krishna said..." quotes
   unless the video says it is an imagined story.
4. **Timeline honesty.** Do not put gods or figures together who do not meet in the tradition without saying so
   (e.g. Bal Krishna and Hanuman ji are from different yugas). Either use a figure from the same story, or mark the video as
   "काल्पनिक कथा" in the caption and on a small corner tag. Prefer the first.
5. **Dignity.** Deities are never the butt of a joke, never shown in a silly, rude, scared-and-ridiculous or undignified way,
   no slapstick, no mocking voices, no memes. Cute is fine; disrespectful is not.
6. **No other faith or community** is mocked, compared down, or named negatively. No politics, no "us vs them", no hate, no
   claims about miracles curing illness or money, no fear selling ("share in 10 min or bad luck").
7. **Sacred things:** no deity face on shoes, floors, trash, or behind text that covers the face. Om / swastika drawn correctly.
8. **Facts vs belief:** state beliefs as the tradition's ("मान्यता है...", "कथा के अनुसार..."). Dates, places and numbers only if sourced.
9. Unsure about anything sensitive: ask the creator before building. Report what was checked.

## 3. Story shape (replaces comedy structure)
Hook (person + problem, 0-3 s) → Story / question → Teaching (the verse or lesson, in plain words) → One feeling beat (held 0.6-1.2 s: a smile, a bow, a deep breath) → Verse card → One ask.
- Frame 0 is still a **person with a visible problem** (RULES 0.1, 3.1): "मेहनत का फल नहीं मिला", "मन अशांत है". Not a glow, not a temple wide shot, not text only.
- **One lesson per video.** One verse at most.
- **Plant and return:** show a small thing early (a bare patch of soil) and return to it at the end changed (a sprout). This is the bhakti equivalent of the callback.
- Lines 3-9 words; the teaching line is ≤ 9 words and carries the verse's meaning in everyday terms.
- The lesson must be something a person can do today ("आज एक काम पूरे मन से करो"), not only a quote.
- Share test for this page: who will send it (माँ, दादी, a friend who is stressed)? What real struggle does it answer? Write 3 lines.
- Score the script 0-2 on: hook person+problem · real-life relevance · accuracy of source · simple words · teaching clarity ·
  feeling beat · plant-and-return · length fit. Aim ≥ 12/16.

## 4. Length and pace
- 35-45 s is the norm (`limit` 45), up to ~60 s when the story needs it (creator's OK, dk-02); the verse card (4-6 s, flute only) counts.
  Warm storytelling pace ~2.4-2.6 words/s: not slow (creator's note), not rushed; cut words instead.
- Silence (0.4-0.8 s) right before the teaching line and before the verse card.
- Hindi first. English words only where people say them (Follow, Comment).

## 5. Look (series style guide, fixed for the page)
- **Semi-realistic illustrated look since dk-02** (`style: 'epic'` for figures of the epics, `'real'` for people of today): natural proportions, shaded skin,
  strands of hair, folds in cloth, painted backgrounds. Not the round cartoon of dk-01, and not the Gyan cast. Never mix the two in one video.
- Warm light, 4-6 px dark-brown ink; no harsh red/black; no horror lighting.
- Palette (10): saffron `#F28C28`, marigold `#FFC83D`, deep maroon `#5A0F12`, cream `#FFF3D6`, banyan green `#3F7D3A`,
  river teal `#2E8A8F`, peach sky `#FFD9B0`, bark brown `#5B3A21`, peacock blue `#1F5F8B`, soft ink `#2B1A12`.
- Deity skin tones follow the traditional iconography (Krishna a soft blue-grey, Shiva pale/ash-blue, Ram dark-green/blue
  tone), kept gentle and the same in every shot. Mortals use natural skin tones.
- Iconography is correct and fixed on the locked sheet: crown + mor-pankh + bansuri + peetambar (Krishna), gada + tail +
  saffron (Hanuman), etc. Check each deity against a reliable reference before locking.
- Deities are shown grown up unless the story itself is of their childhood (then ≈ 0.7 of an adult, in the semi-realistic look). Faces calm and kind; expressions limited to: neutral, happy, sad, thinking, wonder, pranam.
- Text: one bold Devanagari font family (needs a Devanagari font on the render machine), big, outline/shadow, never thin.
- Backgrounds: rich, alive (river, banyan roots, fireflies, diya flicker, petals); every shot 3 depth layers.
- Fresh place per video; recurring main characters are fine.
- Light, materials and grade: `CinematicFX` for every scene, see `RULES.md` 9.2. This page keeps its own warm grade (`series.grade`); diyas, lamps and halos are lights (`PracticalLight` / `emitSpot`), soft and calm, never harsh.
- Water (pouring, rain, tears, puddles): only `WaterFX`, see `RULES.md` 9.1. Painted sea and river landscapes stay as they are.

## 6. Sound
- Soft bansuri / flute or tanpura, **licensed (CC0 / Freesound) and low, ducked under the voice**; nature ambience (river, birds, wind).
  No film-style loud music, no sound effects that mock (boing, trombone).
- Real recorded sounds only; keep `CREDITS.md` as in RULES 10.
- Voice: warm, calm, kind (Krishna: gentle, smiling; Hanuman child: earnest, soft). Max 2 voices. Check the heard transcript word for word,
  especially Sanskrit words, as in RULES 5.4. Verse is read slowly and clearly if voiced.
- Silence before the teaching line and over the verse card (flute only).

## 7. Captions and end card
- Captions as RULES 11 (2-3 words, real word times, ~62 % height). Devanagari must be spelled right; read every caption once.
- End card: verse in Sanskrit (large), source line (भगवद्गीता 2.47), and the one-line Hindi meaning. Held 4-6 s with petals / light moving.
- Language of caption text matches the voice.

## 8. Post text (dharam.gita.gyan)
- **Title/first line** (<125 chars) with the words people search: "गीता 2.47 कर्म फल", "कृष्ण की सीख", "मेहनत का फल नहीं मिले तो".
- Caption: 1-2 warm lines of meaning → the verse in full with the source → **ONE ask** (comment "जय श्री कृष्ण" or Follow, chosen per video) → 4-6 hashtags
  (niche + topic: #BhagavadGita #GitaGyan #SanatanDharma #ShriKrishna #DharamGitaGyan + one broad).
- Follow ask in the voice before the last line; the comment ask on the card or in the caption. Pin the comment; reply to early comments in a kind tone.
- If imagined, add a line "यह एक काल्पनिक कथा है" in the caption.
- No clickbait, no fake scarcity, no tagging real people without consent.

## 9. Accounts, posting and secrets
- **The folder name picks the page:** `dk-*` goes to @dharam.gita.gyan with the secrets `DK_IG_ACCESS_TOKEN` and `DK_IG_USER_ID`; everything else goes to
  @gyan.chordas. So every project of this page MUST be named `dk-...`. `render/make_post.py` writes the page into `post.json`, and
  `render/instagram_publish.py` stops if the key belongs to another account.
- **Until those two secrets are added, the workflow stops and nothing is posted:** the creator posts by hand (give the video, cover, caption, pinned comment).
  Setup is the same as README "Posting to Instagram", for this account; add them in GitHub → Settings → Secrets and variables → Actions.
  Never in chat, never in files.
- Same rule as before: never post or draft until the creator presses **Post to Instagram** or **Save as draft**.
- Projects live in `projects/dk-<nn>-<slug>/`; publish folders in `publish/dk-<nn>-<slug>/`. Keep them apart from gyan.chordas.

## 10. Checks before the creator sees anything (RULES 12, plus)
1. Source line written; verse matches the source letter by letter (rendered card checked at 1:1).
2. Timeline honesty (2.4) and dignity (2.5) checked and written as a one-line finding.
3. All RULES 12 checks: frame 0 person+problem, 1 s contact sheets, full-size contact points, sound-off test, loop/return test, sync of 5 words, motion bar, gap check.
4. Meaning check: read the Hindi lesson aloud once; does it say only what the verse says?
Show the sheets and a 5-line findings summary. Never say "perfect".

## 11. Order of work
1 Idea + share test → 2 Script in RULES 3.6 format (add `Source:` and `Imagined: yes/no` lines) → 3 show script, frame 0, camera plan, **wait for OK** →
4 Voice → 5 Word clock → 6 Characters (turnaround, locked, iconography checked) → 7 Shots → 8 Build → 9 Sound → 10 Checks + sheets → 11 **wait for OK** →
12 Render + QA → 13 Post text → **Post / Draft buttons** → 14 Read skip %, share %, saves, follows per video.
Metrics for this page: **saves and shares** matter most (people save verses), then follows and comments.

## 12. Fixed creator rules
- **Married / unmarried** (creator rule): bindi, sindoor and mangalsutra only on married women. Unmarried women and girls get none of them.
- **Handle on screen** (creator rule): @dharam.gita.gyan must be readable, so the follow pill (`hud.follow`) comes in with the follow line and stays to the last frame, at least 6 s. Never a card of under 3 s.
