// Every sound in the game, synthesised with WebAudio — no audio files are shipped.
// Sounds are created lazily on the first click, so the page never needs audio
// permission before the player has touched it. M toggles mute.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (context) return context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  context = new AudioContext();
  return context;
}

/** Unlock audio on the first pointer gesture, as browsers require. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/** One short oscillator blip: the building block every effect below uses. */
function blip(frequency, seconds, type, volume, delay = 0, slideTo = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** Named effects. Each name is one game moment, so callers never pick raw notes. */
export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'click':
      blip(660, 0.07, 'triangle', 0.12);
      break;
    case 'pickup':
      blip(523, 0.09, 'sine', 0.16);
      blip(784, 0.12, 'sine', 0.16, 0.08);
      break;
    case 'unlock':
      blip(392, 0.08, 'square', 0.08);
      blip(523, 0.1, 'square', 0.08, 0.09);
      break;
    case 'creak':
      blip(180, 0.5, 'sawtooth', 0.05, 0, 90);
      break;
    case 'splash':
      blip(300, 0.25, 'sine', 0.1, 0, 120);
      break;
    case 'error':
      blip(160, 0.16, 'square', 0.08);
      blip(120, 0.2, 'square', 0.08, 0.12);
      break;
    case 'crank':
      blip(220, 0.12, 'triangle', 0.1);
      blip(220, 0.12, 'triangle', 0.1, 0.16);
      blip(220, 0.12, 'triangle', 0.1, 0.32);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.28, 'sine', 0.16, i * 0.14));
      break;
    default:
      blip(440, 0.06, 'triangle', 0.1);
  }
}
