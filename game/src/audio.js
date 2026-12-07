// Small synthesised sounds, WebAudio only, no audio files. The context is
// created lazily on the first user gesture so a quiet page load stays silent.

let ctx = null;
let muted = false;

/** Create (or reuse) the audio context. Call from a user gesture. */
export function ensureAudio() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Toggle sound on and off. Returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** True when sound is off. */
export function isMuted() {
  return muted;
}

function tone(freq, start, dur, type, vol) {
  if (muted || !ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

/** A soft click for ordinary interactions. */
export function sfxClick() {
  tone(660, 0, 0.07, 'triangle', 0.12);
}

/** A bright two-note chime for picking something up. */
export function sfxPickup() {
  tone(523.25, 0, 0.12, 'sine', 0.16);
  tone(783.99, 0.09, 0.18, 'sine', 0.16);
}

/** A low wooden knock for a door or a cupboard. */
export function sfxKnock() {
  tone(180, 0, 0.1, 'square', 0.08);
  tone(120, 0.08, 0.14, 'square', 0.08);
}

/** A rising arpeggio for solving a puzzle step. */
export function sfxSolve() {
  tone(392, 0, 0.14, 'triangle', 0.16);
  tone(523.25, 0.1, 0.14, 'triangle', 0.16);
  tone(659.25, 0.2, 0.22, 'triangle', 0.16);
}

/** The long warm chord when the lamp is lit and the game is won. */
export function sfxWin() {
  tone(261.63, 0, 0.9, 'sine', 0.14);
  tone(329.63, 0.12, 0.9, 'sine', 0.14);
  tone(392, 0.24, 1.1, 'sine', 0.14);
  tone(523.25, 0.36, 1.3, 'sine', 0.14);
}
