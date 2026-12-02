// Sunpetal Acres — tiny WebAudio synth: no sound files, no network.
let ctx = null;
let muted = false;

function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gainValue, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.02);
  } catch {
    // Headless or blocked audio must never break the game.
  }
}

// One short sound per game event, keyed off the world's event mask.
export function playEvent(events) {
  if (events & 1) tone(520, 0.12, 'triangle', 0.12); // plant
  if (events & 2) {
    tone(300, 0.25, 'sine', 0.1);
    tone(210, 0.3, 'sine', 0.08, 0.08);
  } // water
  if (events & 4) {
    tone(660, 0.1, 'triangle', 0.12);
    tone(880, 0.14, 'triangle', 0.12, 0.09);
  } // harvest
  if (events & 64) {
    tone(740, 0.1, 'triangle', 0.1);
    tone(990, 0.16, 'triangle', 0.1, 0.1);
  } // sell
  if (events & 128) tone(600, 0.08, 'square', 0.05); // buy
  if (events & 8) {
    tone(392, 0.16, 'triangle', 0.1);
    tone(523, 0.16, 'triangle', 0.1, 0.14);
    tone(659, 0.22, 'triangle', 0.1, 0.28);
  } // new day
  if (events & 32) tone(140, 0.18, 'sawtooth', 0.06); // error
  if (events & 256) {
    tone(180, 0.16, 'sine', 0.14);
    tone(240, 0.2, 'sine', 0.1, 0.07);
  } // compost: a soft, earthy thump
}
