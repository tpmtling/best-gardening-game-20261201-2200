// Sprout Hollow — small synthesized sounds, no audio files. The context
// starts on the first user gesture, so loading the page stays silent.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function sfx(name) {
  if (name === 'plant') { tone(520, 0.12, 'sine', 0.12); tone(780, 0.14, 'sine', 0.08, 0.05); }
  else if (name === 'water') { tone(300, 0.25, 'triangle', 0.07); tone(420, 0.2, 'sine', 0.05, 0.08); }
  else if (name === 'harvest') { tone(660, 0.12, 'sine', 0.12); tone(880, 0.16, 'sine', 0.12, 0.07); tone(1320, 0.2, 'sine', 0.08, 0.14); }
  else if (name === 'coin') { tone(990, 0.1, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, 0.06); }
  else if (name === 'day') { tone(392, 0.16, 'sine', 0.1); tone(523, 0.16, 'sine', 0.1, 0.12); tone(659, 0.24, 'sine', 0.1, 0.24); }
  else if (name === 'error') { tone(180, 0.18, 'sawtooth', 0.06); }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
