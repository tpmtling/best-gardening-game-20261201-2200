// Sunpetal Acres — game loop: step the world, draw it, play its sounds.
// With ?shot=<scene>&seed=<n> it stages one deterministic scene, draws it
// once, and raises window.__shotReady for the screenshot taker.
import { VIEW } from './config.js';
import { World } from './world.js';
import { render } from './render.js';
import { Input } from './input.js';
import { playEvent, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const world = new World(seed);

function soundFor(events) {
  playEvent(events);
}

if (params.has('shot')) {
  // Screenshot mode: one staged frame, no loop, no sound.
  const scene = params.get('shot') || 'play';
  stageShot(scene, world);
  render(ctx, world.s, 1200);
  window.__shotReady = true;
} else {
  const input = new Input(canvas, world, soundFor);
  // Test hook for local playtesting: the world state, readable from devtools.
  window.__game = world;
  canvas.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'm') {
      const muted = toggleMute();
      world.say(muted ? 'Sound off.' : 'Sound on.');
    }
  });
  canvas.focus();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const events = world.step(dt, input.moveVector());
    if (events) soundFor(events);
    render(ctx, world.s, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
