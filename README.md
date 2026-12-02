# u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rismzz/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rismzz/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**WORDCHAIN RUSH — a timed word-chain game.** Every word you play must start with the last letter of the previous word. Words are built from a shared 9-tile rack against a 90-second clock; longer chains build a combo multiplier up to ×4, levels add time every 5 links, and special tiles change the tactics mid-chain: Double Letter (×2), Wild (★, any letter), Freeze (+5s), Bomb (fresh rack +50). Three modes: Rush (90s), Zen (no timer, endless chain), Daily (one seeded rack sequence for everyone, same date = same game). A built-in 14,468-word dictionary validates every play offline — no network requests, no library, no build step. Synthesized WebAudio sound, particles, letter pops, and a results screen with chain stats.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and play: type letters from your rack, Enter to play the word, Backspace to fix it, Shift+R to reshuffle the rack (combo resets), Shift+M to mute, Esc to end a Zen run. Or open `game/index.html` from any static server — the game makes zero network requests.

## How it is built

- `game/index.html` + `game/src/` — the whole game, plain ES modules, no library, no build step.
  - `config.js` — every tuning number in one place.
  - `words-data.js` — 14,468 common English words (3–8 letters), compiled from a public frequency list plus a small hand-compiled supplement.
  - `words.js` — word lookup + start-letter index for dead-rack checks.
  - `logic.js` — pure chain rules: validation, rack spelling (wild tiles cover any letter), scoring, combo math, guaranteed-playable rack draws.
  - `world.js` — game state, modes, timer, levels, stats.
  - `render.js` — procedural canvas art, HUD (SCORE / CHAIN / COMBO / TIME / LEVEL) and screens.
  - `input.js` — keyboard-first + clickable tiles. `audio.js` — synthesized WebAudio effects, no files.
  - `particles.js` — bursts, letter pops, floating score text.
  - `scenes.js` — the four staged screenshot scenes (`?shot=start|play|combo|end`).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via the vendored `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (title, mid-chain play, big-combo moment, results).

---

<sub>Entered on [make.fun](https://make.fun/?ref=aa4mcy45&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
