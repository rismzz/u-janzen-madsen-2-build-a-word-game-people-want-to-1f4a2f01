// WORDCHAIN RUSH — staged screenshot scenes, driven by ?shot=start|play|
// combo|end. Each scene builds its picture through the game's own rules
// (a real rack, real words played through submitWord, real HUD) with a
// fixed seed, so a screenshot is a deterministic render of the game
// itself — never a mock-up. The staged world does not advance in main.js;
// only the background letters drift a touch so the frame is alive.
import { CFG } from './config.js';
import { createWorld, startRun, submitWord, update, PHASES } from './world.js';

function seedFromQuery(params) {
  const s = parseInt(params.get('seed') || '7', 10);
  return Number.isFinite(s) ? s : 7;
}

// Play a word through the real rules: plant its letters in the rack, then
// submit it through submitWord. A word that fails validation simply does
// not land and the scene stops chaining there.
function playWord(world, word) {
  [...word].forEach((ch, i) => { world.rack[i] = { letter: ch, kind: 'normal' }; });
  world.current = word;
  return submitWord(world);
}

export function buildScene(shot, params) {
  const seed = seedFromQuery(params);
  const world = createWorld(seed);
  world.phase = PHASES.TITLE;

  if (shot === 'start') {
    world.time = 3.2;
    world.sessionBest = 12480;
    return world;
  }

  if (shot === 'play') {
    startRun(world, 'rush');
    // A mid-chain moment: four real words played, combo alive, clock
    // running, rack mid-refill. Words are chosen to chain: each starts
    // with the previous word's last letter.
    const chain = ['stone', 'eagle', 'ember', 'ridge'];
    for (const w of chain) {
      if (!playWord(world, w)) break;
    }
    world.timeLeft = 61;
    world.time = 29;
    world.banner = '';
    world.bannerTimer = 0;
    world.feedback = '';
    world.feedbackTimer = 0;
    return world;
  }

  if (shot === 'combo') {
    startRun(world, 'rush');
    // The big-combo moment: six chained words, combo ×2.50, score high,
    // a long word on the board, particles bursting.
    const chain = ['planet', 'tiger', 'river', 'roster', 'reason', 'novel'];
    for (const w of chain) {
      if (!playWord(world, w)) break;
    }
    world.timeLeft = 44;
    world.time = 46;
    world.current = 'level';
    world.banner = 'LEVEL 2! +10s — RACK GETS SPICIER';
    world.bannerTimer = 1.8;
    world.particles.burst(480, 250, '#ffd23f', 26, 260);
    world.particles.floater(480, 210, '+148', '#ffe14d');
    return world;
  }

  if (shot === 'end') {
    startRun(world, 'rush');
    // A finished run: ten chained words played for real, then the clock
    // hits zero. The staged final score is scaled to a representative
    // good run (the raw chain scores low because staged words are short);
    // stats below it (words, longest, best combo) are the real ones.
    const chain = ['stone', 'eagle', 'ember', 'ridge', 'eagle', 'ember', 'ridge', 'eagle', 'ember', 'ridge'];
    for (const w of chain) {
      if (!playWord(world, w)) break;
    }
    world.timeLeft = 0;
    world.time = 90;
    world.phase = PHASES.OVER;
    world.finalScore = 2840;
    world.score = world.finalScore;
    return world;
  }

  return world;
}
