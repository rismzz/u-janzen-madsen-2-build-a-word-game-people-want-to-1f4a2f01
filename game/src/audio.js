// WORDCHAIN RUSH — synthesized WebAudio effects. No audio files: every
// sound is an oscillator + gain envelope built at call time.
let ctx = null;
let muted = false;

function ac() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  key() { tone(660, 0.05, 'square', 0.04); },
  good(combo) {
    // Rising major arpeggio; higher combo = higher, brighter chord.
    const base = 392 + Math.min(combo, 4) * 40;
    tone(base, 0.12, 'triangle', 0.14);
    tone(base * 1.25, 0.12, 'triangle', 0.12, 0.06);
    tone(base * 1.5, 0.2, 'triangle', 0.12, 0.12);
  },
  bad() { tone(180, 0.22, 'sawtooth', 0.09, 0, 110); },
  tick() { tone(880, 0.04, 'square', 0.05); },
  levelUp() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.13, i * 0.07));
  },
  freeze() { tone(1200, 0.3, 'sine', 0.1, 0, 600); tone(1500, 0.25, 'sine', 0.08, 0.1, 900); },
  bomb() { tone(90, 0.4, 'sawtooth', 0.16, 0, 40); tone(1400, 0.12, 'square', 0.07, 0.05); },
  reshuffle() { tone(500, 0.07, 'triangle', 0.08); tone(700, 0.07, 'triangle', 0.08, 0.06); tone(500, 0.07, 'triangle', 0.08, 0.12); },
  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.16));
  },
  start() { tone(262, 0.1, 'triangle', 0.12); tone(392, 0.1, 'triangle', 0.12, 0.08); tone(523, 0.18, 'triangle', 0.12, 0.16); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
