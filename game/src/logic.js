// WORDCHAIN RUSH — pure word-chain logic. No DOM, no canvas: Node can
// import this file directly, which is how the logic test drives it.
//
// The hook: every word you play must start with the LAST LETTER of the
// previous word. Words are built from a shared 9-tile rack; longer chains
// build a combo multiplier; special tiles (Double, Wild, Freeze, Bomb)
// change the tactics mid-chain.
import { CFG, LETTER_VALUES, LETTER_BAG } from './config.js';
import { WORDS, WORDS_BY_START, isWord } from './words.js';

// A tile: { letter, kind } — kind is 'normal' | 'double' | 'wild' |
// 'freeze' | 'bomb'. A wild tile shows as ★ and stands in for any letter;
// a double tile scores its letter ×2; freeze adds +5s when played; bomb
// clears and refills the whole rack and pays +50.
export function drawTile(rng, forcedLetter) {
  const letter = forcedLetter ?? LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
  const roll = rng();
  let kind = 'normal';
  if (!forcedLetter) {
    if (roll < CFG.specialOdds.bomb) kind = 'bomb';
    else if (roll < CFG.specialOdds.bomb + CFG.specialOdds.wild) kind = 'wild';
    else if (roll < CFG.specialOdds.bomb + CFG.specialOdds.wild + CFG.specialOdds.freeze) kind = 'freeze';
    else if (roll < CFG.specialOdds.bomb + CFG.specialOdds.wild + CFG.specialOdds.freeze + CFG.specialOdds.double) kind = 'double';
  }
  return { letter, kind };
}

// Which rack tiles cover `word`? A wild tile covers any single letter.
// Returns the tile indexes used, or null when the rack cannot spell it.
export function tilesFor(word, tiles) {
  const used = [];
  const free = tiles.map((_, i) => i);
  for (const ch of word) {
    let idx = free.findIndex((i) => tiles[i].letter === ch && tiles[i].kind !== 'wild');
    if (idx === -1) idx = free.findIndex((i) => tiles[i].kind === 'wild');
    if (idx === -1) return null;
    used.push(free[idx]);
    free.splice(idx, 1);
  }
  return used;
}

export function validateWord(word, tiles, requiredStart) {
  if (word.length < CFG.minWord) return { ok: false, reason: 'TOO SHORT — 3+ LETTERS' };
  if (word.length > CFG.maxWord) return { ok: false, reason: 'TOO LONG — 8 LETTERS MAX' };
  if (requiredStart && word[0] !== requiredStart) {
    return { ok: false, reason: `CHAIN! MUST START WITH “${requiredStart.toUpperCase()}”` };
  }
  if (!isWord(word)) return { ok: false, reason: 'NOT A WORD' };
  if (tilesFor(word, tiles) === null) return { ok: false, reason: 'NOT IN YOUR RACK' };
  return { ok: true, used: tilesFor(word, tiles) };
}

// Score: letter values (double tiles ×2, wild = 2 flat) × length bonus ×
// combo multiplier. Returns { points, freeze, bomb, base }.
export function scoreWord(word, used, tiles, combo) {
  let base = 0;
  let freeze = false;
  let bomb = false;
  used.forEach((tileIdx, i) => {
    const tile = tiles[tileIdx];
    const ch = word[i];
    let v = tile.kind === 'wild' ? 2 : LETTER_VALUES[ch];
    if (tile.kind === 'double') v *= 2;
    if (tile.kind === 'freeze') freeze = true;
    if (tile.kind === 'bomb') bomb = true;
    base += v;
  });
  const lengthBonus = 1 + 0.1 * (word.length - CFG.minWord);
  let points = Math.round(base * lengthBonus * combo);
  if (bomb) points += CFG.bombBonus;
  return { points, freeze, bomb, base };
}

// Is there ANY legal word the rack can spell (starting with `start` when
// set)? Used to detect a dead rack and auto-refill it.
export function hasPlay(tiles, requiredStart) {
  const pool = requiredStart ? (WORDS_BY_START.get(requiredStart) ?? []) : WORDS;
  for (const w of pool) {
    if (w.length > tiles.length) continue;
    if (tilesFor(w, tiles) !== null) return true;
  }
  return false;
}

// Draw a fresh rack that is guaranteed playable: up to 20 random draws,
// then (if still dead) plant the letters of a real chain word into it.
export function drawRack(rng, size, requiredStart) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const rack = Array.from({ length: size }, () => drawTile(rng));
    if (hasPlay(rack, requiredStart)) return rack;
  }
  const pool = requiredStart ? (WORDS_BY_START.get(requiredStart) ?? []) : WORDS;
  // Every letter a–z has words in the list (min 8 for X), so the pool is
  // never empty; the fallback below is belt-and-braces only.
  const word = pool[Math.floor(rng() * pool.length)] ?? 'chain';
  const rack = Array.from({ length: size }, () => drawTile(rng));
  [...word].forEach((ch, i) => { rack[i] = { letter: ch, kind: 'normal' }; });
  return rack;
}

// Combo multiplier from the current streak (consecutive valid words inside
// the combo window). Caps at x4.
export function comboFor(streak) {
  return Math.min(1 + 0.25 * streak, 4);
}
