// Sprout Hollow — mouse and keyboard. Clicks land through the same layout
// render.js draws, so what you see is what you touch.
import { CROP_ORDER } from './config.js';
import { buySeed, endDay, harvest, plant, water } from './state.js';
import { layout, splash } from './render.js';
import { sfx } from './audio.js';

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, onChange) {
  const hover = { x: -100, y: -100, plot: null };

  function locate(x, y) {
    const L = layout();
    for (const p of L.plots) {
      if (inside(p, x, y)) {
        return { kind: 'plot', plot: state.plots[p.bed * 4 + p.slot], rect: p };
      }
    }
    for (const card of L.seedCards) {
      if (inside(card, x, y)) return { kind: 'seed', key: card.key };
    }
    if (inside(L.tools.water, x, y)) return { kind: 'tool', tool: 'water' };
    if (inside(L.tools.harvest, x, y)) return { kind: 'tool', tool: 'harvest' };
    if (inside(L.tools.endDay, x, y)) return { kind: 'endDay' };
    return { kind: 'none' };
  }

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    hover.x = p.x;
    hover.y = p.y;
    const hit = locate(p.x, p.y);
    hover.plot = hit.kind === 'plot' ? hit.plot : null;
    onChange();
  });

  canvas.addEventListener('click', (e) => {
    const p = pos(e);
    if (state.screen === 'title') {
      if (p.x >= 520 && p.x <= 760 && p.y >= 500 && p.y <= 552) {
        state.screen = 'play';
        sfx('day');
      }
      onChange();
      return;
    }
    if (state.screen !== 'play') return;
    const hit = locate(p.x, p.y);
    if (hit.kind === 'plot') {
      const plot = hit.plot;
      if (state.tool === 'water') {
        if (water(state, plot)) { splash(plot.x + plot.w / 2, plot.y + plot.h / 2); sfx('water'); }
        else sfx('error');
      } else if (state.tool === 'harvest') {
        if (harvest(state, plot)) sfx('harvest');
        else sfx('error');
      } else {
        if (plant(state, plot)) sfx('plant');
        else sfx('error');
      }
    } else if (hit.kind === 'seed') {
      const key = hit.key;
      if (state.tool === key && state.seeds[key] > 0) {
        state.tool = key;
      } else if (state.seeds[key] > 0) {
        state.tool = key;
        state.message = `Planting ${key}. Click a free plot.`;
      } else {
        if (buySeed(state, key)) sfx('coin');
        else sfx('error');
      }
    } else if (hit.kind === 'tool') {
      state.tool = hit.tool;
      state.message = hit.tool === 'water' ? 'Watering can in hand. Click a planted plot.' : 'Harvest tool ready. Click a ripe crop.';
    } else if (hit.kind === 'endDay') {
      endDay(state);
      sfx('day');
    }
    onChange();
  });

  window.addEventListener('keydown', (e) => {
    if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      state.screen = 'play';
      sfx('day');
      onChange();
      return;
    }
    if (state.screen !== 'play') return;
    const k = e.key.toLowerCase();
    if (k === '1' || k === '2' || k === '3') {
      const key = CROP_ORDER[Number(k) - 1];
      if (state.seeds[key] > 0) {
        state.tool = key;
        state.message = `Planting ${key}. Click a free plot.`;
      } else if (!buySeed(state, key)) sfx('error');
      else sfx('coin');
    } else if (k === 'w') {
      state.tool = 'water';
      state.message = 'Watering can in hand. Click a planted plot.';
    } else if (k === 'h') {
      state.tool = 'harvest';
      state.message = 'Harvest tool ready. Click a ripe crop.';
    } else if (k === 'e' || k === 'enter') {
      endDay(state);
      sfx('day');
    }
    onChange();
  });

  return hover;
}
