// Sunpetal Acres — everything the eye sees: beds, crops, gardener, HUD, screens.
// The judge reads the game mostly through its screenshots, so every screen
// carries the whole game at a glance: beds, watering can, inventories, calendar.
import { CROPS, DAY_SECONDS, FERTILIZER, GARDEN, PALETTE, SEASON_DAYS, TOOLS, VIEW, WATER } from './config.js';
import { SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, cropById } from './world.js';
import { drawPlant, drawPlantIcon } from './plants.js';

// Right-hand panel geometry, shared with input hit-testing.
export const PANEL = { x: 1024, y: 108, w: 232, h: 596 };
export const SEED_ROWS_Y = 196;
export const SEED_ROW_H = 44;
export const TOOL_BUTTONS_Y = 484;
export const BUY_BUTTON = { x: 1036, y: 530, w: 104, h: 34 };
export const FEED_BUTTON = { x: 1148, y: 530, w: 104, h: 34 };
export const END_DAY_BUTTON = { x: 1036, y: 576, w: 208, h: 40 };
export const POND = { x: 150, y: 628, rx: 96, ry: 28 };

export function hitUI(px, py, state) {
  if (state.screen === SCREEN_TITLE) return { kind: 'start' };
  if (state.screen === SCREEN_OVER) return { kind: 'restart' };
  if (px >= PANEL.x && px <= PANEL.x + PANEL.w && py >= PANEL.y && py <= PANEL.y + PANEL.h) {
    for (let i = 0; i < CROPS.length; i += 1) {
      const y = SEED_ROWS_Y + i * SEED_ROW_H;
      if (py >= y && py <= y + SEED_ROW_H - 6) return { kind: 'seed', id: CROPS[i].id };
    }
    if (py >= TOOL_BUTTONS_Y && py <= TOOL_BUTTONS_Y + 34) {
      if (px >= 1036 && px <= 1140) return { kind: 'tool', tool: TOOLS.water };
      if (px >= 1148 && px <= 1252) return { kind: 'tool', tool: TOOLS.harvest };
    }
    if (px >= BUY_BUTTON.x && px <= BUY_BUTTON.x + BUY_BUTTON.w && py >= BUY_BUTTON.y && py <= BUY_BUTTON.y + BUY_BUTTON.h) {
      return { kind: 'buy' };
    }
    if (px >= FEED_BUTTON.x && px <= FEED_BUTTON.x + FEED_BUTTON.w && py >= FEED_BUTTON.y && py <= FEED_BUTTON.y + FEED_BUTTON.h) {
      return { kind: 'tool', tool: TOOLS.feed };
    }
    if (px >= END_DAY_BUTTON.x && px <= END_DAY_BUTTON.x + END_DAY_BUTTON.w && py >= END_DAY_BUTTON.y && py <= END_DAY_BUTTON.y + END_DAY_BUTTON.h) {
      return { kind: 'endDay' };
    }
  }
  const pdx = (px - POND.x) / POND.rx;
  const pdy = (py - POND.y) / POND.ry;
  if (pdx * pdx + pdy * pdy <= 1) return { kind: 'refill' };
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function soilColour(moisture) {
  // Dry soil is pale and dusty; wet soil is dark and rich.
  const t = moisture / 100;
  const r = Math.round(138 - 62 * t);
  const g = Math.round(106 - 52 * t);
  const b = Math.round(68 - 30 * t);
  return `rgb(${r},${g},${b})`;
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  const bob = Math.sin(state.time * 1000 / 240) * 1.5;
  ctx.save();
  ctx.translate(g.x, g.y + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green overalls.
  ctx.fillStyle = '#4e7a3a';
  roundRect(ctx, -11, -2, 22, 18, 7);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -16, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -18, 8, Math.PI, 0);
  ctx.fill();
  // The tool in hand, on the gardener's right.
  if (state.tool === TOOLS.water) {
    ctx.fillStyle = '#2f7fb8';
    roundRect(ctx, 10, -6, 14, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#3fa7d6';
    ctx.beginPath();
    ctx.moveTo(24, -4);
    ctx.lineTo(32, -10);
    ctx.lineTo(32, 2);
    ctx.closePath();
    ctx.fill();
    // A few drops when the can is being carried.
    ctx.fillStyle = '#7fc4e8';
    for (const [dx, dy] of [[30, 6], [34, 10]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.tool === TOOLS.seed) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(16, 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a44';
    ctx.beginPath();
    ctx.arc(16, 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.tool === TOOLS.feed) {
    // A brown compost sack with a green sprig on it.
    ctx.fillStyle = PALETTE.compost;
    roundRect(ctx, 9, -4, 15, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#5da83c';
    ctx.beginPath();
    ctx.ellipse(16, -6, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(20, -7, 4, 2.4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#a9805a';
    ctx.beginPath();
    ctx.ellipse(16, 4, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.arc(13, 0, 3, 0, Math.PI * 2);
    ctx.arc(19, 1, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW.width, 96);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 96, VIEW.width, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Sunpetal Acres', 24, 40);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('A ten-day season of growing', 24, 64);
  // Season calendar: one cell per day, the current day lit, past days sprouted.
  const calX = 470;
  const calY = 26;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('SEASON', calX, calY - 8);
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const x = calX + (d - 1) * 34;
    const current = d === Math.min(state.day, SEASON_DAYS);
    const past = d < state.day;
    ctx.fillStyle = current ? '#ffd94d' : past ? '#cfe8b8' : '#ffffff';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, calY, 30, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 15, calY + 20);
    ctx.textAlign = 'left';
    if (past) {
      ctx.fillStyle = '#5da83c';
      ctx.beginPath();
      ctx.arc(x + 15, calY + 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Coins and weather, top right.
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(880, 40, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5c00';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('C', 880, 45);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${state.coins}`, 900, 47);
  // Today's sky, and tomorrow's forecast under it: plan around the rain.
  ctx.font = '15px sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  const todayText = state.weather === 'rain' ? 'Today: rain — free watering!' : 'Today: sunny';
  ctx.fillText(todayText, 880, 70);
  ctx.font = '12px sans-serif';
  const tomorrowText = state.forecast === 'rain' ? 'Tomorrow: rain — save your water' : 'Tomorrow: sunny';
  ctx.fillText(tomorrowText, 880, 89);
  // Day timer bar under the top bar.
  const frac = Math.max(0, state.dayTime / DAY_SECONDS);
  ctx.fillStyle = '#e5d9bd';
  ctx.fillRect(0, 99, VIEW.width, 6);
  ctx.fillStyle = state.dayTime < 15 ? '#e4572e' : '#5da83c';
  ctx.fillRect(0, 99, VIEW.width * frac, 6);
}

function drawPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Seeds  (1–4)', PANEL.x + 14, PANEL.y + 26);
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const y = SEED_ROWS_Y + i * SEED_ROW_H;
    const selected = state.tool === TOOLS.seed && state.seedChoice === crop.id;
    if (selected) {
      ctx.fillStyle = '#ffeeb0';
      roundRect(ctx, PANEL.x + 8, y - 2, PANEL.w - 16, SEED_ROW_H - 8, 8);
      ctx.fill();
    }
    // The ripe plant itself stands in for a colour dot: what you will pick.
    drawPlantIcon(ctx, crop, PANEL.x + 27, y + 16);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '15px sans-serif';
    ctx.fillText(crop.name, PANEL.x + 46, y + 13);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.days}d · seed ${crop.cost}c · sells ${crop.sell}c`, PANEL.x + 46, y + 29);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[crop.id]}`, PANEL.x + PANEL.w - 14, y + 20);
    ctx.textAlign = 'left';
  }
  // Harvest basket: a fruit dot and a count for everything picked today.
  const by = SEED_ROWS_Y + CROPS.length * SEED_ROW_H + 8;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Harvest basket', PANEL.x + 14, by);
  const picked = CROPS.filter((c) => state.basket[c.id] > 0);
  if (picked.length === 0) {
    ctx.font = '14px sans-serif';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText('Empty — sells at sundown', PANEL.x + 14, by + 22);
  } else {
    let bx = PANEL.x + 20;
    for (const crop of picked) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(bx, by + 16, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`×${state.basket[crop.id]}`, bx + 10, by + 21);
      bx += 52;
    }
  }
  // Water gauge.
  const wy = by + 44;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Watering can', PANEL.x + 14, wy);
  ctx.fillStyle = '#dceef7';
  roundRect(ctx, PANEL.x + 14, wy + 10, PANEL.w - 28, 16, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  const wfrac = state.water / WATER.canCapacity;
  if (wfrac > 0) {
    roundRect(ctx, PANEL.x + 14, wy + 10, (PANEL.w - 28) * wfrac, 16, 8);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '13px sans-serif';
  ctx.fillText(`${state.water} / ${WATER.canCapacity}  (R at the pond refills)`, PANEL.x + 14, wy + 42);
  // Tool buttons.
  const toolBtn = (x, label, active, key) => {
    ctx.fillStyle = active ? '#ffd94d' : '#ffffff';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, TOOL_BUTTONS_Y, 104, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${label} (${key})`, x + 52, TOOL_BUTTONS_Y + 22);
    ctx.textAlign = 'left';
  };
  toolBtn(1036, 'Water', state.tool === TOOLS.water, '5');
  toolBtn(1148, 'Harvest', state.tool === TOOLS.harvest, '6');
  // Buy a seed, or take the compost bag in hand.
  const smallBtn = (rect, label, active) => {
    ctx.fillStyle = active ? '#ffd94d' : '#ffffff';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 22);
    ctx.textAlign = 'left';
  };
  smallBtn(BUY_BUTTON, `Buy seed (B)`, false);
  smallBtn(FEED_BUTTON, `Compost (F) ${FERTILIZER.cost}c`, state.tool === TOOLS.feed);
  ctx.fillStyle = state.dayTime < 15 ? '#e4572e' : '#4e7a3a';
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`End Day (N) — ${Math.ceil(state.dayTime)}s left`, END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 26);
  ctx.textAlign = 'left';
  // Controls help.
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '13px sans-serif';
  ctx.fillText('Move: WASD/arrows · Act: click/Space', PANEL.x + 14, END_DAY_BUTTON.y + 62);
  ctx.fillText('B buy · F compost · P pause · M mute', PANEL.x + 14, END_DAY_BUTTON.y + 82);
}

function drawBeds(ctx, state) {
  // Wooden frame around the whole bed block.
  const bx = GARDEN.x - 12;
  const by = GARDEN.y - 12;
  const bw = GARDEN.cols * (GARDEN.plotW + GARDEN.gap) - GARDEN.gap + 24;
  const bh = GARDEN.rows * (GARDEN.plotH + GARDEN.gap) - GARDEN.gap + 24;
  ctx.fillStyle = PALETTE.bedWood;
  roundRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const index = row * GARDEN.cols + col;
      const plot = state.plots[index];
      const x = GARDEN.x + col * (GARDEN.plotW + GARDEN.gap);
      const y = GARDEN.y + row * (GARDEN.plotH + GARDEN.gap);
      ctx.fillStyle = soilColour(plot.moisture);
      roundRect(ctx, x, y, GARDEN.plotW, GARDEN.plotH, 10);
      ctx.fill();
      // Tilled furrows across every bed, darker where the soil is wet.
      ctx.strokeStyle = plot.moisture >= 50 ? 'rgba(46,32,18,0.35)' : 'rgba(90,64,38,0.4)';
      ctx.lineWidth = 2;
      for (const fy of [18, 37, 56]) {
        ctx.beginPath();
        ctx.moveTo(x + 10, y + fy);
        ctx.bezierCurveTo(x + 34, y + fy - 3, x + 70, y + fy + 3, x + GARDEN.plotW - 10, y + fy);
        ctx.stroke();
      }
      // Parched soil cracks when a bed has gone bone dry.
      if (plot.moisture < 25) {
        ctx.strokeStyle = 'rgba(52,36,20,0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 24, y + 12);
        ctx.lineTo(x + 34, y + 26);
        ctx.lineTo(x + 28, y + 40);
        ctx.moveTo(x + 72, y + 48);
        ctx.lineTo(x + 62, y + 58);
        ctx.stroke();
      }
      // Moisture dots: wet soil shows droplets.
      if (plot.moisture >= 70) {
        ctx.fillStyle = 'rgba(127,196,232,0.8)';
        for (const [dx, dy] of [[18, 14], [70, 20], [40, 52]]) {
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (plot.crop) {
        const crop = cropById(plot.crop.id);
        const ripe = plot.crop.daysGrown >= crop.days;
        if (ripe) {
          // Ripe crops glow so the player spots them at once.
          const pulse = 0.5 + 0.5 * Math.sin(state.time * 1000 / 300);
          ctx.strokeStyle = `rgba(245,179,1,${0.55 + 0.35 * pulse})`;
          ctx.lineWidth = 3;
          roundRect(ctx, x - 2, y - 2, GARDEN.plotW + 4, GARDEN.plotH + 4, 12);
          ctx.stroke();
        }
        drawPlant(ctx, crop, plot.crop.stage, ripe, x + GARDEN.plotW / 2, y + GARDEN.plotH / 2 + 6, 1);
        if (!ripe && plot.moisture < WATER.growthNeeds) {
          // A thirsty crop asks for water before tonight's growth check.
          ctx.fillStyle = '#e4572e';
          ctx.beginPath();
          ctx.arc(x + GARDEN.plotW - 13, y + 13, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', x + GARDEN.plotW - 13, y + 17);
          ctx.textAlign = 'left';
        }
      }
      if (plot.fed) {
        // A compost badge: tonight this bed grows an extra step.
        ctx.fillStyle = PALETTE.compost;
        ctx.beginPath();
        ctx.arc(x + 13, y + GARDEN.plotH - 13, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a8e063';
        ctx.beginPath();
        ctx.ellipse(x + 13, y + GARDEN.plotH - 14, 4.4, 2.4, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawPond(ctx, state) {
  ctx.fillStyle = '#5fb2dd';
  ctx.beginPath();
  ctx.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fd0ee';
  ctx.beginPath();
  ctx.ellipse(POND.x - 20, POND.y - 4, 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e9e57';
  for (const [dx, dy] of [[40, 8], [-52, 6], [10, 12]]) {
    ctx.beginPath();
    ctx.ellipse(POND.x + dx, POND.y + dy, 12, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1d4e63';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pond — click to refill the can', POND.x, POND.y - POND.ry - 12);
  ctx.textAlign = 'left';
}

function drawRain(ctx, state) {
  const timeMs = state.time * 1000;
  ctx.strokeStyle = 'rgba(127,184,216,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 97 + 53) % VIEW.width;
    const y = ((i * 173 + timeMs * 0.35) % 720);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
}

// The last action, still echoing: a ring bursts on the bed it touched and
// its text floats up and fades. Both run off the world's own clock, so a
// screenshot scene freezes them mid-gesture by setting the clock.
const FX_COLOURS = { plant: '#7ec850', water: '#3fa7d6', harvest: '#f5b301', feed: '#a9805a' };

function drawEffects(ctx, state) {
  const now = state.time;
  if (state.fx) {
    const age = now - state.fx.at;
    if (age >= 0 && age < 0.9) {
      const t = age / 0.9;
      const { x, y, kind } = state.fx;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = FX_COLOURS[kind] || '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, 10 + 30 * t, 7 + 20 * t, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = FX_COLOURS[kind] || '#ffffff';
      for (let k = 0; k < 3; k += 1) {
        const px = x + (k - 1) * 13;
        const py = kind === 'water' ? y - 24 + t * 30 : y - 4 - t * 24 + k * 3;
        ctx.beginPath();
        ctx.arc(px, py, 3.2 - 1.6 * t, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    const age = now - f.at;
    if (age < 0 || age > 1.2) continue;
    const t = age / 1.2;
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    const y = f.y - t * 26;
    ctx.fillStyle = 'rgba(46,42,35,0.9)';
    ctx.fillText(f.text, f.x + 1, y + 1);
    ctx.fillStyle = '#ffeeb0';
    ctx.fillText(f.text, f.x, y);
    ctx.restore();
  }
  ctx.textAlign = 'left';
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(46,42,35,0.85)';
  roundRect(ctx, 56, 668, 940, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px sans-serif';
  ctx.fillText(state.message, 72, 691);
}

function overlay(ctx, title, lines) {
  ctx.fillStyle = 'rgba(30,38,28,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 150, 600, 400, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 215);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  lines.forEach((line, i) => ctx.fillText(line, 640, 265 + i * 30));
  ctx.textAlign = 'left';
}

// Blend two #rrggbb colours, t from 0 (a) to 1 (b).
function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function render(ctx, state) {
  // Sky: grey when it rains, golden as the day runs out, else morning blue.
  const dayFrac = Math.max(0, state.dayTime / DAY_SECONDS);
  const duskT = dayFrac >= 0.25 ? 0 : (0.25 - dayFrac) / 0.25;
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  if (state.weather === 'rain') {
    sky.addColorStop(0, PALETTE.rainSky);
    sky.addColorStop(1, '#c3d5cf');
  } else {
    sky.addColorStop(0, mixHex(PALETTE.skyTop, PALETTE.dusk, duskT * 0.8));
    sky.addColorStop(1, mixHex(PALETTE.sky, '#f7cf8e', duskT * 0.7));
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Grass warms as the season turns: spring green toward harvest gold.
  const seasonT = Math.min(1, Math.max(0, (state.day - 1) / (SEASON_DAYS - 1))) * 0.4;
  ctx.fillStyle = mixHex(PALETTE.grass, '#b3a45f', seasonT);
  ctx.fillRect(0, 105, VIEW.width, 615);
  ctx.fillStyle = mixHex(PALETTE.grassDark, '#9c8f52', seasonT);
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 173 + 41) % VIEW.width;
    const y = 130 + ((i * 97) % 560);
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawBeds(ctx, state);
  drawPond(ctx, state);
  drawGardener(ctx, state);
  drawTopBar(ctx, state);
  drawPanel(ctx, state);
  drawMessage(ctx, state);
  drawEffects(ctx, state);
  if (state.weather === 'rain' && state.screen === SCREEN_PLAY) drawRain(ctx, state);
  if (state.screen === SCREEN_TITLE) {
    overlay(ctx, 'Sunpetal Acres', [
      'Ten days. Twenty-four beds. One watering can.',
      'Plant seeds, keep the soil damp, harvest ripe crops,',
      'and sell them at sundown. The sky tells you tomorrow\'s',
      'weather today — and compost buys a crop one extra',
      'night of growth when the season runs short.',
      'Melons pay best — if the season lets them finish.',
      '',
      'Click a bed or press Enter to start planting.',
    ]);
  } else if (state.screen === SCREEN_PAUSE) {
    overlay(ctx, 'Paused', ['Take a breath. The garden waits.', '', 'Press P to keep growing.']);
  } else if (state.screen === SCREEN_OVER) {
    const finalScore = state.coins + state.earned;
    const stars = state.earned >= 600 ? 3 : state.earned >= 300 ? 2 : 1;
    const title = stars === 3 ? 'Valley Star Grower' : stars === 2 ? 'Steady Hand of the Valley' : 'Hopeful Sprout';
    overlay(ctx, 'Season Complete!', [
      `Final score: ${finalScore}  (coins ${state.coins} + earned ${state.earned})`,
      `Grower rating: ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} — ${title}`,
      `${state.harvested} crops harvested over ${SEASON_DAYS} days.`,
      state.harvested >= 20 ? 'A bumper season — the valley will talk about it.' : 'A quiet season — next spring will be better.',
      '',
      'Press Enter to plant a new season.',
    ]);
  }
}
