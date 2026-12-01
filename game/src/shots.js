// Sprout Hollow — deterministic screenshot scenes. ?shot=start|play|
// harvest|end&seed=N arranges one fixed garden, so a screenshot taken
// twice shows the same game. Only used when the page is opened with ?shot=.
import { CROPS } from './config.js';
import { newGame } from './state.js';
import { mulberry32 } from './rng.js';

function setPlot(state, bed, slot, crop, growth, water) {
  const plot = state.plots[bed * 4 + slot];
  plot.crop = crop;
  plot.growth = growth;
  plot.water = water;
}

export function applyShot(state, shot, seed) {
  const rng = mulberry32(seed || 1);
  void rng;
  if (shot === 'start') {
    state.screen = 'title';
    return state;
  }
  if (shot === 'play') {
    state.screen = 'play';
    state.day = 4;
    state.coins = 47;
    state.seeds = { radish: 2, lettuce: 1, pumpkin: 0 };
    state.harvested = { radish: 2, lettuce: 1, pumpkin: 0 };
    state.waterLeft = 4;
    state.tool = 'water';
    setPlot(state, 0, 0, 'radish', 1, 80);   // ripe
    setPlot(state, 0, 1, 'radish', 0.55, 70); // growing
    setPlot(state, 0, 2, 'lettuce', 0.35, 65);
    setPlot(state, 0, 3, 'lettuce', 1, 85);   // ripe
    setPlot(state, 1, 0, 'pumpkin', 0.45, 60);
    setPlot(state, 1, 1, 'pumpkin', 0.2, 25); // thirsty
    setPlot(state, 1, 2, 'radish', 0.12, 55); // sprout
    setPlot(state, 1, 3, 'lettuce', 0.7, 75);
    setPlot(state, 2, 0, 'pumpkin', 1, 90);   // ripe
    setPlot(state, 2, 1, 'lettuce', 0.5, 20); // thirsty
    setPlot(state, 2, 2, 'radish', 0.8, 70);
    // bed 3 slot 4 stays empty on purpose: an open plot invites planting.
    state.message = 'Day 4 — the pumpkins are coming along. Water the thirsty beds!';
    return state;
  }
  if (shot === 'harvest') {
    state.screen = 'play';
    state.day = 6;
    state.coins = 83;
    state.seeds = { radish: 1, lettuce: 2, pumpkin: 1 };
    state.harvested = { radish: 5, lettuce: 3, pumpkin: 1 };
    state.waterLeft = 2;
    state.tool = 'harvest';
    setPlot(state, 0, 0, 'radish', 1, 60);
    setPlot(state, 0, 1, 'lettuce', 1, 55);
    setPlot(state, 0, 2, 'pumpkin', 1, 70);
    setPlot(state, 0, 3, 'radish', 1, 65);
    setPlot(state, 1, 0, 'lettuce', 1, 50);
    setPlot(state, 1, 1, 'pumpkin', 0.85, 60);
    setPlot(state, 1, 2, 'radish', 0.4, 45);
    setPlot(state, 1, 3, 'lettuce', 0.6, 40);
    setPlot(state, 2, 0, 'pumpkin', 1, 75);
    setPlot(state, 2, 1, 'radish', 1, 55);
    setPlot(state, 2, 2, 'lettuce', 0.3, 35);
    setPlot(state, 2, 3, 'pumpkin', 0.55, 50);
    state.message = 'Harvest time! Seven ripe crops are waiting.';
    return state;
  }
  if (shot === 'end') {
    state.screen = 'summary';
    state.day = 11;
    state.coins = 96;
    state.harvested = { radish: 9, lettuce: 6, pumpkin: 3 };
    return state;
  }
  return state;
}

export function freshShotState(shot, seed) {
  return applyShot(newGame(), shot, seed);
}

export { CROPS };
