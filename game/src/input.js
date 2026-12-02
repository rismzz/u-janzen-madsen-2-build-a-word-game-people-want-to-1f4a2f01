// WORDCHAIN RUSH — keyboard + mouse. Keyboard-first: type letters, Enter
// to play the word, Backspace to fix it, Shift+R to reshuffle, Esc to end
// a Zen run, Shift+M to mute. (Bare R and M are letters to type, so the
// commands need Shift.) Clicking a rack tile appends its letter;
// title-screen buttons are clickable too (regions published by render.js
// in world.ui).
import { PHASES, MODES, startRun, typeLetter, backspace, submitWord, reshuffle, endRun, createWorld } from './world.js';
import { toggleMute } from './audio.js';

export function attachInput(canvas, world) {
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (world.phase === PHASES.TITLE) {
      if (k === '1') startRun(world, MODES.RUSH);
      else if (k === '2') startRun(world, MODES.ZEN);
      else if (k === '3') startRun(world, MODES.DAILY);
      else if (k === 'Enter') startRun(world, MODES.RUSH);
      return;
    }
    if (world.phase === PHASES.OVER) {
      if (k === 'r' || k === 'R' || k === 'Enter') {
        // Play again in the same mode — not back to the title screen.
        startRun(world, world.mode);
      }
      return;
    }
    // Shift+R / Shift+M are commands; bare R and M are letters to type.
    if (e.shiftKey && (k === 'R' || k === 'r')) { reshuffle(world); return; }
    if (e.shiftKey && (k === 'M' || k === 'm')) { toggleMute(); return; }
    if (k === 'Enter') { submitWord(world); e.preventDefault(); }
    else if (k === 'Backspace') { backspace(world); e.preventDefault(); }
    else if (k === 'Escape') { if (world.mode === MODES.ZEN) endRun(world); }
    else if (/^[a-zA-Z]$/.test(k)) typeLetter(world, k);
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    for (const b of world.ui.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        b.action();
        return;
      }
    }
    for (const t of world.ui.tiles) {
      if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) {
        // Wild tiles publish an empty letter (no fixed letter to type);
        // clicking one is a no-op, it covers typed letters automatically.
        if (t.letter) typeLetter(world, t.letter);
        return;
      }
    }
  });
}
