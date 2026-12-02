// WORDCHAIN RUSH — word-list access: a Set for validation plus a
// start-letter index so dead-rack checks stay fast. 14,468 words.
import { WORDS } from './words-data.js';

export { WORDS };

export const WORD_SET = new Set(WORDS);

// Words grouped by first letter, longest first — used to test whether any
// legal play exists from a rack (dead-rack detection).
export const WORDS_BY_START = new Map();
for (const w of WORDS) {
  const k = w[0];
  if (!WORDS_BY_START.has(k)) WORDS_BY_START.set(k, []);
  WORDS_BY_START.get(k).push(w);
}
for (const list of WORDS_BY_START.values()) list.sort((a, b) => b.length - a.length);

export function isWord(w) {
  return w.length >= 3 && WORD_SET.has(w);
}

export const WORD_COUNT = WORDS.length;
