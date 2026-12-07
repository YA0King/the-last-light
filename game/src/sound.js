// The Last Light — synthesized sound. No audio files: every effect is
// built from WebAudio oscillators and filtered noise, and starts only
// after the player's first gesture (browser autoplay policy).

let audio = null;
let muted = false;

function ensureAudio() {
  if (audio) return audio;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio = new Ctx();
  } catch {
    audio = null;
  }
  return audio;
}

export function isMuted() { return muted; }
export function toggleMuted() {
  muted = !muted;
  return muted;
}

/** Unlock the context on a user gesture; safe to call on every click. */
export function unlockAudio() {
  const ctx = ensureAudio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, when = 0, type = 'lowpass') {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
  src.stop(t0 + dur);
}

/** One named effect per game event. */
export function playSound(name) {
  if (muted) return;
  ensureAudio();
  switch (name) {
    case 'click':
      tone(660, 0.07, 'sine', 0.10);
      break;
    case 'denied':
      tone(196, 0.16, 'square', 0.05);
      tone(147, 0.2, 'square', 0.05, 0.09);
      break;
    case 'page':
      noise(0.28, 0.12, 2400, 0, 'bandpass');
      break;
    case 'key':
      tone(1320, 0.09, 'triangle', 0.12);
      tone(1760, 0.12, 'triangle', 0.10, 0.07);
      tone(2093, 0.16, 'triangle', 0.08, 0.14);
      break;
    case 'unlock':
      tone(520, 0.1, 'triangle', 0.12);
      tone(780, 0.14, 'triangle', 0.12, 0.09);
      noise(0.12, 0.08, 3000, 0.05, 'highpass');
      break;
    case 'pour':
      noise(0.5, 0.10, 500, 0);
      tone(300, 0.4, 'sine', 0.05, 0, 180);
      break;
    case 'oil':
      noise(0.3, 0.08, 700, 0);
      tone(440, 0.12, 'sine', 0.07, 0.12);
      break;
    case 'crank':
      for (let i = 0; i < 7; i += 1) tone(220 + i * 24, 0.07, 'square', 0.045, i * 0.09);
      noise(0.7, 0.05, 900, 0);
      break;
    case 'thunder':
      noise(1.6, 0.16, 120, 0);
      noise(0.7, 0.08, 90, 0.25);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, i * 0.13));
      tone(1319, 0.9, 'sine', 0.07, 0.55);
      break;
    default:
      tone(440, 0.07, 'sine', 0.08);
      break;
  }
}
