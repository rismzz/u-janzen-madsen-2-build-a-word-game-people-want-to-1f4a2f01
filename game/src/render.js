// WORDCHAIN RUSH — all canvas drawing. One 960×720 stage: title screen,
// HUD (SCORE / CHAIN / COMBO / TIME / LEVEL), the rack, the chain trail,
// and the results screen. No images, no network — everything procedural.
import { CFG, LETTER_VALUES } from './config.js';
import { PHASES, MODES } from './world.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';
const BG_TOP = '#0b1026';
const BG_BOT = '#0e2a33';
const INK = '#f4f7ff';
const DIM = '#9fb3c8';
const TEAL = '#14b8a6';
const AMBER = '#ffd23f';
const CORAL = '#ff6b6b';
const CYAN = '#7df9ff';
const VIOLET = '#b388ff';

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function text(g, s, x, y, size, color, weight = 'bold', align = 'center') {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
}

// Drifting background letters — the wallpaper is the game itself.
function drawBackground(g, world) {
  const grad = g.createLinearGradient(0, 0, 0, CFG.height);
  grad.addColorStop(0, BG_TOP);
  grad.addColorStop(1, BG_BOT);
  g.fillStyle = grad;
  g.fillRect(0, 0, CFG.width, CFG.height);
  const letters = 'WORDCHAINRUSH';
  g.font = `bold 44px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 137 + 40) % 960);
    const y = ((i * 211 + world.time * 12) % 780) - 30;
    g.globalAlpha = 0.05;
    g.fillStyle = i % 3 === 0 ? CYAN : INK;
    g.fillText(letters[i % letters.length], x, y);
  }
  g.globalAlpha = 1;
}

function button(g, world, x, y, w, h, label, sub, action, hot = false) {
  g.save();
  rr(g, x, y, w, h, 14);
  g.fillStyle = hot ? TEAL : '#16233f';
  g.fill();
  g.lineWidth = hot ? 3 : 2;
  g.strokeStyle = hot ? AMBER : '#2c4a6b';
  g.stroke();
  text(g, label, x + w / 2, y + h / 2 - (sub ? 10 : 0), 22, hot ? '#06281f' : INK);
  if (sub) text(g, sub, x + w / 2, y + h / 2 + 16, 13, hot ? '#0b3d33' : DIM, 'normal');
  g.restore();
  world.ui.buttons.push({ x, y, w, h, action });
}

function drawTitle(g, world) {
  text(g, 'WORDCHAIN', 480, 118, 84, AMBER);
  text(g, 'RUSH', 480, 198, 84, CYAN);
  text(g, 'Every word must start with the last letter of the one before it.', 480, 268, 20, INK, 'normal');
  text(g, 'Chain words from your rack. Longer chains = bigger combo. Beat the clock.', 480, 296, 20, INK, 'normal');

  // How-to strip: three steps a first-time judge reads in ten seconds.
  const steps = [
    ['1 · TYPE', 'letters from your rack'],
    ['2 · ENTER', 'to play the word'],
    ['3 · CHAIN', 'next word starts with its last letter'],
  ];
  steps.forEach(([a, b], i) => {
    const x = 150 + i * 220;
    rr(g, x, 330, 200, 74, 12);
    g.fillStyle = '#12203a';
    g.fill();
    g.strokeStyle = '#2c4a6b';
    g.lineWidth = 2;
    g.stroke();
    text(g, a, x + 100, 356, 18, AMBER);
    text(g, b, x + 100, 382, 13, DIM, 'normal');
  });

  // Special tiles legend.
  text(g, 'SPECIAL TILES:  2× double letter   ★ wild (any letter)   FRZ +5s   BOMB fresh rack +50', 480, 434, 15, CYAN, 'normal');

  world.ui.buttons = [];
  button(g, world, 120, 470, 200, 74, '▶  RUSH  [1]', '90 seconds · chase the chain', () => window.__startMode?.('rush'), true);
  button(g, world, 380, 470, 200, 74, 'ZEN  [2]', 'no timer · endless chain', () => window.__startMode?.('zen'));
  button(g, world, 640, 470, 200, 74, 'DAILY  [3]', 'same racks for everyone today', () => window.__startMode?.('daily'));
  text(g, '14,000+ word dictionary built in · keyboard-first · click tiles to type · Shift+R reshuffle · Shift+M mute', 480, 590, 14, DIM, 'normal');
  text(g, 'Best this session: ' + (world.sessionBest || 0) + ' pts', 480, 624, 14, DIM, 'normal');
  text(g, 'TIP: long words pay more — a 7-letter word at combo ×3 is worth 3× a short one.', 480, 664, 14, AMBER, 'normal');
}

function tileColor(kind) {
  switch (kind) {
    case 'double': return { bg: '#3a2c05', edge: AMBER, badge: '2×', badgeColor: AMBER };
    case 'wild': return { bg: '#2a1a4d', edge: VIOLET, badge: '★', badgeColor: VIOLET };
    case 'freeze': return { bg: '#0a2e3d', edge: CYAN, badge: 'FRZ', badgeColor: CYAN };
    case 'bomb': return { bg: '#3d0a0a', edge: CORAL, badge: 'BOMB', badgeColor: CORAL };
    default: return { bg: '#1b2c4a', edge: '#3b5a86', badge: '', badgeColor: INK };
  }
}

function drawRack(g, world) {
  const n = world.rack.length;
  const size = 64;
  const gap = 10;
  const totalW = n * size + (n - 1) * gap;
  const x0 = (CFG.width - totalW) / 2;
  const y = 596;
  world.ui.tiles = [];
  const used = new Set();
  // Which tiles does the word-in-progress consume? Highlight them.
  const trial = world.current.toLowerCase();
  const free = world.rack.map((_, i) => i);
  for (const ch of trial) {
    let idx = free.findIndex((i) => world.rack[i].letter === ch && world.rack[i].kind !== 'wild');
    if (idx === -1) idx = free.findIndex((i) => world.rack[i].kind === 'wild');
    if (idx === -1) break;
    used.add(free[idx]);
    free.splice(idx, 1);
  }
  world.rack.forEach((tile, i) => {
    const x = x0 + i * (size + gap);
    const c = tileColor(tile.kind);
    const dimmed = used.has(i);
    g.save();
    if (dimmed) g.globalAlpha = 0.35;
    rr(g, x, y, size, size, 10);
    g.fillStyle = c.bg;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = c.edge;
    g.stroke();
    const letter = tile.kind === 'wild' ? '★' : tile.letter.toUpperCase();
    text(g, letter, x + size / 2, y + size / 2 - (c.badge ? 6 : 0), tile.kind === 'wild' ? 30 : 34, INK);
    const val = tile.kind === 'wild' ? 2 : LETTER_VALUES[tile.letter];
    text(g, String(val), x + size - 10, y + size - 12, 12, DIM, 'bold', 'right');
    if (c.badge) text(g, c.badge, x + size / 2, y + size - 12, 11, c.badgeColor);
    g.restore();
    // A wild tile has no fixed letter to type — clicking it does nothing;
    // it covers whatever letter the player types that the rack lacks.
    world.ui.tiles.push({ x, y, w: size, h: size, letter: tile.kind === 'wild' ? '' : tile.letter });
  });
  text(g, 'YOUR RACK — click a tile or type its letter  ·  Shift+R reshuffles (combo resets)', 480, y + 88, 13, DIM, 'normal');
}

function drawHUD(g, world) {
  world.ui.buttons = []; // title buttons must not stay clickable mid-game
  // Top bar: SCORE | TIME | LEVEL.
  rr(g, 24, 16, 912, 64, 12);
  g.fillStyle = 'rgba(10, 18, 38, 0.72)';
  g.fill();
  text(g, 'SCORE', 70, 36, 13, DIM, 'bold', 'left');
  text(g, String(world.score).padStart(5, '0'), 70, 60, 26, AMBER, 'bold', 'left');
  const modeLabel = world.mode === MODES.ZEN ? 'ZEN ∞' : world.mode === MODES.DAILY ? `DAILY ${world.dailyLabel}` : 'RUSH';
  text(g, modeLabel, 480, 36, 13, DIM, 'bold');
  if (world.mode === MODES.ZEN) {
    text(g, '∞', 480, 60, 26, CYAN);
  } else {
    const t = Math.max(0, Math.ceil(world.timeLeft));
    const urgent = t <= 10;
    text(g, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, 480, 60, 26, urgent ? CORAL : INK);
  }
  text(g, 'LEVEL', 890, 36, 13, DIM, 'bold', 'right');
  text(g, String(world.level), 890, 60, 26, CYAN, 'bold', 'right');

  // Chain + combo row.
  const chainLabel = world.lastLetter
    ? `CHAIN ${world.chain}  ·  NEXT WORD STARTS WITH “${world.lastLetter.toUpperCase()}”`
    : `CHAIN ${world.chain}  ·  PLAY ANY WORD TO START`;
  text(g, chainLabel, 480, 108, 19, world.lastLetter ? AMBER : INK);
  const comboTxt = `COMBO ×${world.combo.toFixed(2)}`;
  text(g, comboTxt, 480, 140, 24, world.combo > 1 ? '#ff9f43' : DIM);
  if (world.combo > 1) {
    const w = 220 * Math.max(0, world.comboTimer / 8);
    rr(g, 370, 156, 220, 8, 4);
    g.fillStyle = '#1b2c4a';
    g.fill();
    rr(g, 370, 156, Math.max(0, w), 8, 4);
    g.fillStyle = '#ff9f43';
    g.fill();
  }

  // Current word, big and central, with a caret.
  const cur = world.current.toUpperCase();
  const need = world.lastLetter ? world.lastLetter.toUpperCase() : '';
  text(g, cur || (need ? `…${need} _ _ _` : 'TYPE A WORD'), 480, 250, 54, cur ? INK : DIM);
  if (world.feedbackTimer > 0) {
    text(g, world.feedback, 480, 300, 18, CORAL);
  } else {
    text(g, 'ENTER plays the word · BACKSPACE fixes it', 480, 300, 14, DIM, 'normal');
  }

  // Chain trail: the last words played, newest at the bottom.
  text(g, 'THE CHAIN SO FAR', 830, 340, 13, DIM, 'bold', 'right');
  const trail = world.history.slice(-6);
  trail.forEach((h, i) => {
    const y = 368 + i * 26;
    const alpha = 0.45 + 0.55 * ((i + 1) / trail.length);
    g.globalAlpha = alpha;
    text(g, `${h.word.toUpperCase()}  +${h.points}`, 830, y, 17, i === trail.length - 1 ? AMBER : INK, 'bold', 'right');
    g.globalAlpha = 1;
  });
  if (trail.length === 0) text(g, '— no words yet —', 830, 368, 15, DIM, 'normal', 'right');

  // Banner (level-ups, freeze, bomb, dead rack).
  if (world.bannerTimer > 0) {
    g.globalAlpha = Math.min(1, world.bannerTimer);
    text(g, world.banner, 480, 430, 22, AMBER);
    g.globalAlpha = 1;
  }

  drawRack(g, world);
}

function drawGameOver(g, world) {
  text(g, 'TIME UP — CHAIN COMPLETE', 480, 110, 40, AMBER);
  text(g, 'FINAL SCORE', 480, 178, 16, DIM, 'bold');
  text(g, String(world.finalScore), 480, 238, 84, AMBER);
  const s = world.stats;
  const rows = [
    ['WORDS PLAYED', String(s.words)],
    ['LONGEST WORD', s.longest ? s.longest.toUpperCase() : '—'],
    ['BEST CHAIN', `${s.bestChain} words`],
    ['BEST COMBO', `×${s.bestCombo.toFixed(2)}`],
    ['LETTERS PLAYED', String(s.letters)],
    ['MISSED WORDS', String(s.invalid)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 330 + i * 40;
    text(g, k, 330, y, 17, DIM, 'bold', 'left');
    text(g, v, 630, y, 19, INK, 'bold', 'right');
  });
  world.ui.buttons = [];
  button(g, world, 330, 590, 300, 56, 'PLAY AGAIN  [R]', '', () => window.__restart?.(), true);
  text(g, `Mode: ${world.mode.toUpperCase()}${world.dailyLabel ? ' · ' + world.dailyLabel : ''} — press R or click to run it back`, 480, 676, 14, DIM, 'normal');
}

export function draw(g, world) {
  g.save();
  if (world.shake > 0) {
    g.translate((Math.random() - 0.5) * 10 * world.shake, (Math.random() - 0.5) * 10 * world.shake);
  }
  drawBackground(g, world);
  if (world.phase === PHASES.TITLE) drawTitle(g, world);
  else if (world.phase === PHASES.PLAY) drawHUD(g, world);
  else drawGameOver(g, world);
  world.particles.draw(g);
  g.restore();
}
