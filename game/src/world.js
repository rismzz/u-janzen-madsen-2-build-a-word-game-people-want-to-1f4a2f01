// WORDCHAIN RUSH — game state and rules. DOM-free: Node can import this
// file and drive a full run (the logic test does exactly that).
import { CFG } from './config.js';
import { mulberry32, dailySeed } from './random.js';
import { drawRack, drawTile, tilesFor, validateWord, scoreWord, hasPlay, comboFor } from './logic.js';
import { createParticles } from './particles.js';
import { sfx } from './audio.js';

export const PHASES = { TITLE: 'title', PLAY: 'play', OVER: 'over' };
export const MODES = { RUSH: 'rush', ZEN: 'zen', DAILY: 'daily' };

export function createWorld(seed = 1) {
  return {
    seed,
    rng: mulberry32(seed),
    phase: PHASES.TITLE,
    mode: MODES.RUSH,
    time: 0,
    rack: [],
    current: '',
    score: 0,
    chain: 0,
    streak: 0,
    combo: 1,
    comboTimer: 0,
    level: 1,
    timeLeft: CFG.rushTime,
    lastLetter: null, // required first letter of the next word
    history: [], // { word, points } — the chain trail, newest last
    stats: { words: 0, longest: '', bestCombo: 1, bestChain: 0, letters: 0, invalid: 0 },
    banner: '',
    bannerTimer: 0,
    feedback: '',
    feedbackTimer: 0,
    shake: 0,
    particles: createParticles(),
    ui: { buttons: [], tiles: [] }, // click regions, rebuilt by render.js
    finalScore: 0,
    dailyLabel: '',
  };
}

export function startRun(world, mode) {
  world.mode = mode;
  world.rng = mulberry32(mode === MODES.DAILY ? dailySeed() : (world.seed ^ (Date.now() % 2147483647)));
  world.phase = PHASES.PLAY;
  world.score = 0;
  world.chain = 0;
  world.streak = 0;
  world.combo = 1;
  world.comboTimer = 0;
  world.level = 1;
  world.timeLeft = CFG.rushTime;
  world.lastLetter = null;
  world.current = '';
  world.history = [];
  world.stats = { words: 0, longest: '', bestCombo: 1, bestChain: 0, letters: 0, invalid: 0 };
  world.feedback = '';
  world.feedbackTimer = 0;
  world.banner = mode === MODES.DAILY ? 'DAILY SEED — SAME RACKS FOR EVERYONE TODAY' : mode === MODES.ZEN ? 'ZEN MODE — NO TIMER, JUST THE CHAIN' : 'RUSH — 90 SECONDS, CHAIN EVERY WORD!';
  world.bannerTimer = 2.6;
  world.dailyLabel = mode === MODES.DAILY ? new Date().toISOString().slice(0, 10) : '';
  world.rack = drawRack(world.rng, CFG.rackSize, null);
  world.particles.list.length = 0;
  sfx.start();
}

export function typeLetter(world, ch) {
  if (world.phase !== PHASES.PLAY) return;
  ch = ch.toLowerCase();
  if (!/^[a-z]$/.test(ch)) return;
  if (world.current.length >= CFG.maxWord) return;
  // Only accept the letter if the rack (plus wilds) can still spell the word.
  const trial = world.current + ch;
  if (tilesFor(trial, world.rack) === null) {
    world.feedback = `NO “${ch.toUpperCase()}” LEFT IN THE RACK`;
    world.feedbackTimer = 1.2;
    sfx.bad();
    return;
  }
  world.current = trial;
  sfx.key();
}

export function backspace(world) {
  if (world.phase !== PHASES.PLAY) return;
  world.current = world.current.slice(0, -1);
}

export function submitWord(world) {
  if (world.phase !== PHASES.PLAY || world.current.length === 0) return false;
  const word = world.current.toLowerCase();
  const check = validateWord(word, world.rack, world.lastLetter);
  if (!check.ok) {
    world.stats.invalid++;
    world.streak = 0;
    world.combo = 1;
    world.comboTimer = 0;
    world.feedback = check.reason;
    world.feedbackTimer = 1.6;
    world.shake = 1;
    world.current = '';
    sfx.bad();
    return false;
  }

  const result = scoreWord(word, check.used, world.rack, world.combo);
  world.score += result.points;
  world.chain++;
  world.streak++;
  world.combo = comboFor(world.streak);
  world.comboTimer = CFG.comboWindow;
  world.lastLetter = word[word.length - 1];
  world.history.push({ word, points: result.points });
  if (world.history.length > 7) world.history.shift();
  world.stats.words++;
  world.stats.letters += word.length;
  if (word.length > world.stats.longest.length) world.stats.longest = word;
  world.stats.bestCombo = Math.max(world.stats.bestCombo, world.combo);
  world.stats.bestChain = Math.max(world.stats.bestChain, world.chain);

  // Special tiles pay off here.
  if (result.freeze && world.mode !== MODES.ZEN) {
    world.timeLeft += CFG.freezeBonus;
    world.banner = `FREEZE TILE! +${CFG.freezeBonus}s`;
    world.bannerTimer = 1.6;
    sfx.freeze();
  }
  if (result.bomb) {
    world.banner = `BOMB TILE! FRESH RACK +${CFG.bombBonus}`;
    world.bannerTimer = 1.6;
    sfx.bomb();
  }

  // Level-up every 5 chain links: more time, faster escalation.
  const newLevel = 1 + Math.floor(world.chain / CFG.levelEvery);
  if (newLevel > world.level) {
    world.level = newLevel;
    if (world.mode !== MODES.ZEN) world.timeLeft += CFG.levelTimeBonus;
    world.banner = `LEVEL ${newLevel}! +${CFG.levelTimeBonus}s — RACK GETS SPICIER`;
    world.bannerTimer = 2.0;
    sfx.levelUp();
  }

  // Refill the spent tiles; a bomb clears the whole rack instead.
  if (result.bomb) {
    world.rack = drawRack(world.rng, CFG.rackSize, world.lastLetter);
  } else {
    for (const i of check.used) world.rack[i] = drawTile(world.rng);
    if (!hasPlay(world.rack, world.lastLetter)) {
      world.rack = drawRack(world.rng, CFG.rackSize, world.lastLetter);
      world.banner = 'DEAD RACK — FRESH LETTERS!';
      world.bannerTimer = 1.6;
    }
  }

  world.particles.burst(480, 300, '#ffd23f', 16, 220);
  world.particles.floater(480, 270, `+${result.points}`, '#ffe14d');
  for (let i = 0; i < word.length; i++) {
    world.particles.letterPop(400 + i * 22, 330, word[i].toUpperCase(), '#7df9ff');
  }
  sfx.good(world.combo);
  world.current = '';
  return true;
}

// Manual reshuffle (Shift+R): a fresh rack, but the streak — and the
// combo with it — resets. A fair trade when the rack feels stale.
export function reshuffle(world) {
  if (world.phase !== PHASES.PLAY) return;
  world.rack = drawRack(world.rng, CFG.rackSize, world.lastLetter);
  world.streak = 0;
  world.combo = 1;
  world.comboTimer = 0;
  world.current = '';
  world.banner = 'RACK RESHUFFLED — COMBO RESET';
  world.bannerTimer = 1.4;
  sfx.reshuffle();
}

export function endRun(world) {
  if (world.phase !== PHASES.PLAY) return;
  world.phase = PHASES.OVER;
  world.finalScore = world.score;
  sfx.gameOver();
}

export function update(world, dt) {
  world.time += dt;
  world.particles.update(dt);
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.feedbackTimer > 0) world.feedbackTimer -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 3);
  if (world.phase !== PHASES.PLAY) return;
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.streak = 0;
      world.combo = 1;
    }
  }
  if (world.mode !== MODES.ZEN) {
    const before = Math.ceil(world.timeLeft);
    world.timeLeft -= dt;
    const after = Math.ceil(world.timeLeft);
    if (after !== before && after <= 5 && after > 0) sfx.tick();
    if (world.timeLeft <= 0) {
      world.timeLeft = 0;
      endRun(world);
    }
  }
}
