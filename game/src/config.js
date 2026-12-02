// WORDCHAIN RUSH — every tuning number in one place.
export const CFG = {
  width: 960,
  height: 720,
  rackSize: 9,
  rushTime: 90, // seconds per Rush run
  comboWindow: 8, // seconds between valid words before the combo resets
  levelEvery: 5, // chain links per level-up
  levelTimeBonus: 10, // +seconds on level-up (Rush)
  minWord: 3,
  maxWord: 8,
  // Special-tile odds on each freshly drawn tile.
  specialOdds: { double: 0.06, wild: 0.02, freeze: 0.03, bomb: 0.015 },
  freezeBonus: 5, // +seconds when a FREEZE tile is played
  bombBonus: 50, // flat bonus when a BOMB tile is played
  // A rack that cannot chain at all is auto-refilled by world.js; these
  // odds keep special tiles rare enough to feel earned, common enough to
  // matter (about one special tile per rack on average).
};

// Scrabble-style letter values.
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5,
  l: 1, m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1,
  v: 4, w: 4, x: 8, y: 4, z: 10,
};

// Frequency-weighted draw bag (roughly English letter frequency, so the
// rack usually holds vowels and common consonants and rarely strands you).
export const LETTER_BAG =
  'aaaaaaaaabbccddddeeeeeeeeeeeeffggghhiiiiiiiiiijkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz';
