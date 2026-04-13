/** @type {AudioContext|null} */
let ctx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    ctx = new (window.AudioContext || /** @type {any} */ (window).webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/**
 * Play a single tone.
 * @param {number} freq
 * @param {number} duration seconds
 * @param {'sine'|'square'|'triangle'|'sawtooth'} type
 * @param {number} volume 0-1
 * @param {number} [startOffset] seconds from now
 */
function tone(freq, duration, type = 'sine', volume = 0.25, startOffset = 0) {
  const c = getCtx();
  if (!c) return;

  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);

  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + startOffset);

  gain.gain.setValueAtTime(0, c.currentTime + startOffset);
  gain.gain.linearRampToValueAtTime(volume, c.currentTime + startOffset + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + startOffset + duration);

  osc.start(c.currentTime + startOffset);
  osc.stop(c.currentTime + startOffset + duration + 0.01);
}

/** Sounds keyed by event type */
export const sounds = {
  place() {
    tone(440, 0.08, 'sine', 0.18);
    tone(660, 0.06, 'sine', 0.12, 0.06);
  },

  win() {
    // Rising fanfare: C E G C
    tone(523.25, 0.12, 'sine', 0.28, 0.00);
    tone(659.25, 0.12, 'sine', 0.28, 0.13);
    tone(783.99, 0.12, 'sine', 0.28, 0.26);
    tone(1046.5, 0.35, 'sine', 0.30, 0.40);
  },

  draw() {
    // Descending wah-wah
    tone(440, 0.15, 'sine', 0.25, 0.00);
    tone(415.3, 0.15, 'sine', 0.25, 0.16);
    tone(391.99, 0.30, 'sine', 0.20, 0.32);
  },

  hover() {
    tone(880, 0.04, 'sine', 0.04);
  },

  select() {
    tone(600, 0.08, 'sine', 0.2);
    tone(800, 0.1, 'sine', 0.2, 0.07);
  }
};

/**
 * @param {keyof typeof sounds} name
 */
export function playSound(name) {
  try {
    sounds[name]?.();
  } catch {
    // Silently fail — audio is non-critical
  }
}
