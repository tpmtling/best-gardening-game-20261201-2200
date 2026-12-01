// Sprout Hollow — boot and the animation loop. A shot query (?shot=play)
// arranges a fixed scene for screenshots; otherwise a fresh game starts.
import { newGame } from './state.js';
import { draw, H, W } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const state = newGame();
window.__game = state;
if (shot) applyShot(state, shot, seed);

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

let needsDraw = true;
const hover = attachInput(canvas, state, () => { needsDraw = true; });
if (shot === 'play') { hover.x = 340; hover.y = 350; } // can in hand over a thirsty bed
if (shot === 'harvest') { hover.x = 150; hover.y = 200; } // can in hand over a ripe bed

function frame(t) {
  if (needsDraw || state.screen === 'play') {
    draw(ctx, state, hover, t);
    needsDraw = false;
  }
  if (shot) {
    // A screenshot scene is one fixed frame: say so, then stop looping.
    window.__shotReady = true;
    return;
  }
  requestAnimationFrame(frame);
}

draw(ctx, state, hover, 0);
window.__shotReady = !!shot;
if (!shot) requestAnimationFrame(frame);
