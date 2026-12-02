// WORDCHAIN RUSH — bootstrap: canvas, the game loop, input, and the
// ?shot= staged scenes used for screenshots. A staged scene is a frozen
// world: the loop keeps drawing it (background drift + particles only)
// but never advances its clock.
import { CFG } from './config.js';
import { createWorld, startRun, update, PHASES } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { buildScene } from './scenes.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let world;
let staged = false;
if (shot) {
  world = buildScene(shot, params);
  staged = true;
} else {
  const seed = (Date.now() % 2147483647) >>> 0;
  world = createWorld(seed);
}

// Title-screen buttons and the game-over restart go through these hooks
// so render.js stays free of world construction.
window.__startMode = (mode) => startRun(world, mode);
window.__restart = () => {
  const best = Math.max(world.sessionBest || 0, world.finalScore || 0);
  const mode = world.mode;
  const fresh = createWorld((world.seed + 7) >>> 0);
  Object.assign(world, fresh);
  world.sessionBest = best;
  startRun(world, mode); // play again in the same mode, not the title
};

// Debug/test hook: the headless playtest reads the live world through
// this (rack letters, phase, score) and drives the real keyboard path.
window.__world = world;

attachInput(canvas, world);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) {
    update(world, dt);
    if (world.phase === PHASES.OVER && world.finalScore > (world.sessionBest || 0)) {
      world.sessionBest = world.finalScore;
    }
  } else {
    // A staged scene only breathes: background letters drift, particles
    // settle. Its clock, score and rack never move.
    world.time += dt;
    world.particles.update(dt);
    if (world.bannerTimer > 0) world.bannerTimer = Math.max(0, world.bannerTimer - dt);
  }
  draw(g, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
