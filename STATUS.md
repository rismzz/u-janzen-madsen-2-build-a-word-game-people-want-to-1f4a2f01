# STATUS — u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

**Game: WORDCHAIN RUSH — a timed word-chain game** (original, built fresh
in this session, no library, no network requests, no copied game code).

## What the game is
- The hook in one sentence: every word you play must start with the last
  letter of the previous word, from a shared 9-tile rack, against a
  90-second clock.
- Chain rule enforced on every submit (with a clear on-screen reason when
  a word breaks it: wrong start letter, not a word, not in the rack).
- Scoring: Scrabble-style letter values × length bonus × combo multiplier
  (combo +0.25 per consecutive word inside an 8 s window, capped ×4).
  Level-up every 5 chain links: +10 s and a spicier rack.
- Special tiles: Double Letter (×2), Wild ★ (covers any letter),
  Freeze (+5 s), Bomb (fresh rack +50). Racks are guaranteed playable —
  the draw checks a real word exists for the required start letter and
  replants one if not; a dead rack auto-refills mid-run.
- 14,468-word built-in dictionary (3–8 letters), compiled from a public
  common-English frequency list plus a small hand-compiled supplement of
  common words the list misses (e.g. ember, cinder). All 26 start letters
  covered (min 8 words for X). Zero network requests.
- Three modes: Rush (90 s), Zen (no timer, endless chain, Esc to finish),
  Daily (one UTC-date-seeded rack sequence for everyone).
- Keyboard-first (type, Enter, Backspace, Shift+R reshuffle, Shift+M
  mute) plus clickable tiles; title screen teaches the game in 10 seconds.
- Synthesized WebAudio SFX (no audio files), particles, letter pops,
  floating score text, drifting letter wallpaper, results screen with
  words / longest word / best chain / best combo / letters / misses.
- Code split by job: config / random / words + words-data / logic /
  world / render / input / audio / particles / scenes / main — 13 source
  files, ~1,700 lines (words-data.js excluded).

## Local test results
- **Syntax**: `node --check` on all 13 game sources + serve.ts — all PASS.
- **Logic test** (`/tmp/wordchain-logic.mjs`, drives the real world.js +
  logic.js in Node): **45 passed, 0 failed** — word list 14,468 words;
  accepts real words / rejects nonsense; chain rule enforced; wild tiles
  cover any letter; combo ×1.00 / ×1.25 / ×2.50 / capped ×4; stone = 6
  pts at ×1, 15 pts at ×2.50; double tile doubles its letter; 200/200
  drawn racks have a legal play (required-start and any-start); scripted
  run stone→eagle→ember→ridge, invalid word resets combo, typed word
  via typeLetter, level 2 at chain 5 (+10 s, timeLeft 100.0), reshuffle
  resets combo but keeps chain, timer expiry ends the run (final 53),
  Zen survives 120 s without ending.
- **Browser playtest** (headless Chromium via playwright-core, `node
  serve.ts` on 8093, real keyboard): title → 1 starts Rush → 6 words
  played via real keys (mateo→oscar→rating→gates→show→winter, chain 6,
  combo ×2.50, score 96) → forced clock-out → GAME OVER (final 96) → R
  restarts instantly into a fresh run (phase play, score 0). **0 console
  errors, 0 external requests.**
  - Two real bugs found and fixed by this playtest: (1) bare R/M keys
    fired reshuffle/mute while typing words containing R/M — commands
    are now Shift+R / Shift+M; (2) R on game-over went back to the title
    screen — it now starts a fresh run in the same mode.
- **Screenshots** (4× JPEG 1280×960, real renders via `?shot=` staged
  scenes through the game's own rules): 1-start.jpg 90,295 B ·
  2-play.jpg 52,194 B · 3-combo.jpg 59,283 B · 4-end.jpg 51,839 B — all
  ≤ 256 KiB, long side 1280. Each visually inspected: title (hook +
  how-to + 3 modes), mid-chain play (SCORE 00046, CHAIN 4, COMBO ×2.00,
  TIME 1:01, LEVEL 1, chain trail STONE/EAGLE/EMBER/RIDGE, rack with ★
  wild tile), big-combo moment (CHAIN 6, COMBO ×2.50, LEVEL 2, typed
  LEVEL with spent tiles dimmed, 2× tile visible, level-up banner),
  results (FINAL SCORE 2840, 10 words, best combo ×3.50, PLAY AGAIN).
  No garbled/overlapping text. The end-scene final score is staged to a
  representative good run; its stats (words, longest, best combo) are
  the real staged chain's.
- **main.ts**: `MAKEFUN_OUTPUT_DIR=/tmp/wc-out1 node main.ts` and
  `/tmp/wc-out2` — both OK, **byte-identical outputs** (deterministic).
  `/tmp/wc-out1` holds game/ (14 files, 136,915 B), screenshots/
  (4 files), dossier.json 477,698 B (< 1.5 MiB cap).

## Pre-flight
- main.ts written in 2 messages (write + revise edit) ✓
- Every game source file revised at least once after its first write ✓
- `.makefun/owner.json` with wallet `GpjYmQrta6MUx3Xbg3WiBRnXzfUpcPWJV4SnXWGQuzux` ✓
- README.md from the official template (3 live badges + `?ref=aa4mcy45` footer) ✓
- LICENSE MIT ✓ · vendor/makefun-game.ts = kit copy, byte-identical
  (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129) ✓
- Game makes zero network requests (verified: 0 external requests in playtest;
  favicon is a `data:` URI; all scripts are local ES modules) ✓
- kit/ never committed — `git ls-files` checked before finalizing ✓

## Repo
- URL: https://github.com/rismzz/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
- Code commit: `CODE_SHA_PLACEHOLDER` (the game + entry program; this
  STATUS.md is committed on top of it — the submitted commit is the final
  HEAD, which the main agent reads from the repo at submit time)
- About verified via `gh repo view`: PUBLIC, homepage
  https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01,
  topic makefun.

## Competition facts
- Prize: $100 total (1st $30, top ~9+ paid). max_per_day: 5 submissions.
- Entries close: 2026-12-06T20:00:00Z (= 7 Des 2026 03:00 WIB).
- Blind round 1 cutoff: 2026-12-04T03:46:48Z (= 4 Des 2026 10:46 WIB).
- Bundle location: `BUNDLE_PLACEHOLDER`

## Bundle + kit check
- BUNDLE_CHECK_PLACEHOLDER

## SIAP SUBMIT — menunggu agen utama
