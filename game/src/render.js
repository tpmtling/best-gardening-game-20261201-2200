// Sprout Hollow — everything the eye sees, drawn on one canvas. Layout is
// computed here and shared with input.js, so a click lands where it looks.
import { BEDS, CROPS, CROP_ORDER, PALETTE, PLOTS_PER_BED, SEASON, WATER_PER_DAY } from './config.js';
import { isMature, stageOf } from './state.js';

export const W = 1280;
export const H = 720;

// Geometry shared with input.js.
export function layout() {
  const beds = [];
  const bedW = 800, bedH = 168, bedX = 40, bedY0 = 96, bedGap = 14;
  const plotW = 176, plotH = 132, plotGap = 18;
  for (let b = 0; b < BEDS; b++) {
    const y = bedY0 + b * (bedH + bedGap);
    const plots = [];
    for (let s = 0; s < PLOTS_PER_BED; s++) {
      plots.push({ x: bedX + 18 + s * (plotW + plotGap), y: y + 20, w: plotW, h: plotH, bed: b, slot: s });
    }
    beds.push({ x: bedX, y, w: bedW, h: bedH, plots });
  }
  const sideX = 868, sideW = 372;
  const seedCards = CROP_ORDER.map((key, i) => ({
    key, x: sideX, y: 300 + i * 76, w: sideW, h: 68,
  }));
  return {
    beds,
    header: { x: 0, y: 0, w: W, h: 78 },
    calendar: { x: sideX, y: 96, w: sideW, h: 96 },
    water: { x: sideX, y: 204, w: sideW, h: 84 },
    seedCards,
    harvest: { x: sideX, y: 540, w: sideW, h: 62 },
    tools: {
      water: { x: sideX, y: 614, w: 120, h: 44 },
      harvest: { x: sideX + 128, y: 614, w: 120, h: 44 },
      endDay: { x: sideX + 256, y: 614, w: 116, h: 44 },
    },
    message: { x: 40, y: 664, w: 800, h: 44 },
    plots: beds.flatMap((b) => b.plots),
  };
}

const droplets = []; // {x, y, vy, age} — transient watering splash
export function splash(x, y) {
  for (let i = 0; i < 14; i++) {
    droplets.push({ x: x + (Math.random() - 0.5) * 60, y: y - 10 - Math.random() * 30, vy: 2 + Math.random() * 2, age: 0 });
  }
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, colour, align = 'left', weight = '600') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawLeaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn for its growth stage. stage -1 means an empty plot.
function drawPlant(ctx, cx, baseY, crop, stage, t) {
  const c = CROPS[crop];
  const sway = Math.sin(t / 900 + cx) * 2;
  if (stage === 0) {
    // A fresh sprout: two small leaves over the soil.
    drawLeaf(ctx, cx - 4, baseY - 8, 16, -0.5, c.leaf);
    drawLeaf(ctx, cx + 4, baseY - 8, 16, 0.5, c.leaf);
    ctx.fillStyle = '#7cbf6a';
    ctx.fillRect(cx - 1, baseY - 12, 2, 12);
  } else if (stage === 1) {
    drawLeaf(ctx, cx - 8, baseY - 14, 26, -0.6, c.leaf);
    drawLeaf(ctx, cx + 8, baseY - 14, 26, 0.6, c.leaf);
    drawLeaf(ctx, cx, baseY - 22, 24, 0, c.leaf);
    ctx.fillStyle = '#5d9c42';
    ctx.fillRect(cx - 2, baseY - 24, 4, 24);
  } else if (stage === 2) {
    drawLeaf(ctx, cx - 14 + sway, baseY - 22, 34, -0.7, c.leaf);
    drawLeaf(ctx, cx + 14 + sway, baseY - 22, 34, 0.7, c.leaf);
    drawLeaf(ctx, cx, baseY - 34, 32, 0.1, c.leaf);
    drawLeaf(ctx, cx - 6, baseY - 30, 26, -0.3, c.leaf);
    drawLeaf(ctx, cx + 6, baseY - 30, 26, 0.3, c.leaf);
    ctx.fillStyle = '#5d9c42';
    ctx.fillRect(cx - 2, baseY - 36, 4, 36);
  } else {
    // Ripe: full leaves and the vegetable itself showing.
    drawLeaf(ctx, cx - 16 + sway, baseY - 26, 38, -0.7, c.leaf);
    drawLeaf(ctx, cx + 16 + sway, baseY - 26, 38, 0.7, c.leaf);
    drawLeaf(ctx, cx, baseY - 40, 36, 0.05, c.leaf);
    if (crop === 'radish') {
      ctx.fillStyle = c.colour;
      ctx.beginPath(); ctx.arc(cx, baseY - 8, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c23a28';
      ctx.beginPath(); ctx.arc(cx - 4, baseY - 12, 4, 0, Math.PI * 2); ctx.fill();
    } else if (crop === 'lettuce') {
      ctx.fillStyle = c.colour;
      ctx.beginPath(); ctx.arc(cx, baseY - 12, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a8dba8';
      ctx.beginPath(); ctx.arc(cx - 4, baseY - 16, 7, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = c.colour;
      ctx.beginPath(); ctx.ellipse(cx, baseY - 10, 19, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d2691e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 8, baseY - 20); ctx.quadraticCurveTo(cx, baseY - 8, cx - 8, baseY - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 8, baseY - 20); ctx.quadraticCurveTo(cx, baseY - 8, cx + 8, baseY - 2); ctx.stroke();
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, baseY - 22); ctx.quadraticCurveTo(cx + 3, baseY - 30, cx + 8, baseY - 32); ctx.stroke();
    }
    ctx.fillStyle = '#f7e9a0';
    ctx.beginPath(); ctx.arc(cx + 26, baseY - 34, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - 28, baseY - 18, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3aa7e0';
  rr(ctx, -16, -12, 34, 24, 6); ctx.fill();
  ctx.fillStyle = '#2b8bc2';
  ctx.fillRect(14, -8, 16, 7);
  ctx.beginPath(); ctx.moveTo(28, -6); ctx.lineTo(40, 2); ctx.lineTo(28, 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2b8bc2'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-20, 0, 9, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#bfe6f7';
  ctx.fillRect(-12, -8, 8, 5);
  ctx.restore();
}

function drawDrop(ctx, x, y, s) {
  ctx.fillStyle = '#3aa7e0';
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s, y + s * 0.4, x, y + s);
  ctx.quadraticCurveTo(x - s, y + s * 0.4, x, y - s);
  ctx.fill();
}

export function draw(ctx, state, hover, t) {
  const L = layout();
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.sky);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 300);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 78, W, H - 78);
  ctx.fillStyle = PALETTE.grassDark;
  for (let x = 0; x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 720); ctx.lineTo(x + 10, 700); ctx.lineTo(x + 20, 720);
    ctx.fill();
  }

  if (state.screen === 'title') { drawTitle(ctx, state, t); return; }
  if (state.screen === 'summary') { drawSummary(ctx, state, t); return; }

  drawHeader(ctx, state);
  drawCalendar(ctx, state, L);
  drawWaterPanel(ctx, state, L);
  drawSeedCards(ctx, state, L, hover);
  drawHarvestPanel(ctx, state, L);
  drawTools(ctx, state, L, hover);
  drawBeds(ctx, state, L, hover, t);
  drawMessage(ctx, state, L);
  drawDroplets(ctx);
  drawFloats(ctx, state);
  if (state.tool === 'water' && hover.x >= 0) drawWateringCan(ctx, hover.x, hover.y - 14, 0.9, -0.35);
}

function drawHeader(ctx, state) {
  ctx.fillStyle = 'rgba(46,42,34,0.85)';
  rr(ctx, 24, 12, 1232, 54, 12); ctx.fill();
  text(ctx, '🌱 Sprout Hollow', 44, 40, 26, '#fff8e7');
  text(ctx, `${SEASON.name} · Day ${state.day} of ${SEASON.days}`, 330, 40, 18, '#ffe9a8');
  text(ctx, `🪙 ${state.coins} coins`, 700, 40, 20, '#f2b705', 'left', '700');
  text(ctx, `Score ${state.coins + ['radish', 'lettuce', 'pumpkin'].reduce((s, k) => s + state.harvested[k] * CROPS[k].sell, 0)}`, 900, 40, 18, '#fff8e7');
  text(ctx, '1/2/3 · W · H · E', 1080, 40, 14, '#d9c49a', 'left', '400');
}

function drawCalendar(ctx, state, L) {
  const c = L.calendar;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, c.x, c.y, c.w, c.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  rr(ctx, c.x, c.y, c.w, c.h, 12); ctx.stroke();
  text(ctx, `📅 ${SEASON.name} calendar`, c.x + 14, c.y + 20, 16, PALETTE.ink);
  text(ctx, `Day ${state.day} / ${SEASON.days}`, c.x + c.w - 14, c.y + 20, 14, PALETTE.inkSoft, 'right');
  const cell = 30, gap = 6, x0 = c.x + 14, y0 = c.y + 44;
  for (let d = 1; d <= SEASON.days; d++) {
    const x = x0 + (d - 1) * (cell + gap);
    const past = d < state.day, today = d === state.day;
    ctx.fillStyle = today ? PALETTE.gold : past ? '#cfe3b8' : '#efe6cf';
    rr(ctx, x, y0, cell, cell, 7); ctx.fill();
    if (today) { ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; rr(ctx, x, y0, cell, cell, 7); ctx.stroke(); }
    text(ctx, String(d), x + cell / 2, y0 + cell / 2 + 1, 14, today ? '#2e2a22' : PALETTE.inkSoft, 'center', today ? '700' : '400');
  }
}

function drawWaterPanel(ctx, state, L) {
  const p = L.water;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.stroke();
  text(ctx, '💧 Water tank', p.x + 14, p.y + 20, 16, PALETTE.ink);
  text(ctx, `${state.waterLeft} / ${WATER_PER_DAY} left today`, p.x + p.w - 14, p.y + 20, 14, PALETTE.inkSoft, 'right');
  for (let i = 0; i < WATER_PER_DAY; i++) {
    const x = p.x + 30 + i * 52;
    if (i < state.waterLeft) drawDrop(ctx, x, p.y + 54, 13);
    else {
      ctx.strokeStyle = '#c9bfa5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, p.y + 54 - 13);
      ctx.quadraticCurveTo(x + 13, p.y + 54 + 5, x, p.y + 54 + 13);
      ctx.quadraticCurveTo(x - 13, p.y + 54 + 5, x, p.y + 54 - 13);
      ctx.stroke();
    }
  }
}

function drawSeedCards(ctx, state, L, hover) {
  for (const card of L.seedCards) {
    const crop = CROPS[card.key];
    const selected = state.tool === card.key;
    const afford = state.coins >= crop.seedCost;
    ctx.fillStyle = selected ? '#fff3c4' : PALETTE.panel;
    rr(ctx, card.x, card.y, card.w, card.h, 12); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, card.x, card.y, card.w, card.h, 12); ctx.stroke();
    ctx.save();
    ctx.translate(card.x + 44, card.y + 46);
    ctx.scale(0.7, 0.7);
    ctx.translate(-(card.x + 44), -(card.y + 46));
    drawPlant(ctx, card.x + 44, card.y + 46, card.key, 3, 0);
    ctx.restore();
    text(ctx, `${crop.name} seed`, card.x + 66, card.y + 18, 16, PALETTE.ink);
    text(ctx, `${crop.days} days · sells ${crop.sell} coins`, card.x + 66, card.y + 40, 13, PALETTE.inkSoft, 'left', '400');
    const have = state.seeds[card.key];
    text(ctx, `have ${have}`, card.x + 66, card.y + 58, 13, have > 0 ? '#3a7a30' : PALETTE.danger, 'left', '700');
    text(ctx, `Buy ${crop.seedCost} 🪙`, card.x + card.w - 16, card.y + 18, 14, afford ? '#3a7a30' : PALETTE.danger, 'right', '700');
    text(ctx, selected ? '● selected' : 'click: plant / buy', card.x + card.w - 16, card.y + 40, 12, PALETTE.inkSoft, 'right', '400');
  }
}

function drawHarvestPanel(ctx, state, L) {
  const p = L.harvest;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.stroke();
  text(ctx, '🧺 Harvest', p.x + 14, p.y + 20, 15, PALETTE.ink);
  const parts = CROP_ORDER.map((k) => `${state.harvested[k]} ${CROPS[k].plural.toLowerCase()}`);
  text(ctx, parts.join(' · '), p.x + 14, p.y + 44, 14, PALETTE.inkSoft, 'left', '400');
}

function drawTools(ctx, state, L, hover) {
  const t = L.tools;
  const btn = (r, label, active, hint) => {
    ctx.fillStyle = active ? '#fff3c4' : PALETTE.panel;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = active ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = active ? 3 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2, 14, PALETTE.ink, 'center', '700');
  };
  btn(t.water, '💧 Water (W)', state.tool === 'water');
  btn(t.harvest, '🧺 Harvest (H)', state.tool === 'harvest');
  ctx.fillStyle = PALETTE.button;
  rr(ctx, t.endDay.x, t.endDay.y, t.endDay.w, t.endDay.h, 10); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🌙 End day (E)', t.endDay.x + t.endDay.w / 2, t.endDay.y + t.endDay.h / 2 + 1);
}

function drawBeds(ctx, state, L, hover, t) {
  for (const bed of L.beds) {
    ctx.fillStyle = PALETTE.bedWood;
    rr(ctx, bed.x, bed.y, bed.w, bed.h, 14); ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    rr(ctx, bed.x + 6, bed.y + 6, bed.w - 12, bed.h - 12, 10); ctx.fill();
    text(ctx, `Bed ${bed.plots[0].bed + 1}`, bed.x + 16, bed.y + 12, 11, '#e8d5b5', 'left', '400');
    for (const plot of bed.plots) {
      const s = state.plots[plot.bed * PLOTS_PER_BED + plot.slot];
      const isHover = hover.plot === s;
      const wet = s.water >= 30;
      ctx.fillStyle = s.crop ? (wet ? '#5a3a22' : '#7a5636') : (wet ? '#6b4a2f' : '#8a6242');
      rr(ctx, plot.x, plot.y, plot.w, plot.h, 10); ctx.fill();
      ctx.strokeStyle = isHover ? PALETTE.gold : 'rgba(0,0,0,0.15)';
      ctx.lineWidth = isHover ? 3 : 1;
      rr(ctx, plot.x, plot.y, plot.w, plot.h, 10); ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (let fy = plot.y + 26; fy < plot.y + plot.h - 8; fy += 26) {
        ctx.beginPath(); ctx.moveTo(plot.x + 10, fy); ctx.lineTo(plot.x + plot.w - 10, fy); ctx.stroke();
      }
      if (s.crop) {
        drawPlant(ctx, plot.x + plot.w / 2, plot.y + plot.h - 16, s.crop, stageOf(s), t);
        if (isMature(s)) {
          ctx.fillStyle = '#f2b705';
          ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★ RIPE — click to harvest', plot.x + plot.w / 2, plot.y + 18);
        } else {
          const pct = Math.round(s.growth * 100);
          text(ctx, `${CROPS[s.crop].name} ${pct}%`, plot.x + plot.w / 2, plot.y + 16, 12, '#ffe9a8', 'center', '700');
        }
      } else {
        text(ctx, 'empty plot', plot.x + plot.w / 2, plot.y + plot.h / 2, 13, 'rgba(255,248,231,0.75)', 'center', '400');
      }
      // Moisture marker, bottom-right so it never covers a label.
      if (s.crop) {
        if (wet) drawDrop(ctx, plot.x + plot.w - 16, plot.y + plot.h - 16, 8);
        else {
          ctx.fillStyle = '#e8b04b';
          ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', plot.x + plot.w - 16, plot.y + plot.h - 14);
        }
      }
    }
  }
}

function drawMessage(ctx, state, L) {
  const m = L.message;
  ctx.fillStyle = 'rgba(46,42,34,0.85)';
  rr(ctx, m.x, m.y, m.w, m.h, 10); ctx.fill();
  text(ctx, state.message, m.x + 16, m.y + m.h / 2 + 1, 15, '#fff8e7', 'left', '400');
}

function drawDroplets(ctx) {
  for (let i = droplets.length - 1; i >= 0; i--) {
    const d = droplets[i];
    d.y += d.vy; d.age += 1;
    if (d.age > 40) { droplets.splice(i, 1); continue; }
    ctx.globalAlpha = 1 - d.age / 40;
    drawDrop(ctx, d.x, d.y, 6);
    ctx.globalAlpha = 1;
  }
}

function drawFloats(ctx, state) {
  for (let i = state.floats.length - 1; i >= 0; i--) {
    const f = state.floats[i];
    f.age += 1;
    if (f.age > 50) { state.floats.splice(i, 1); continue; }
    const L = layout();
    const plot = L.plots[state.plots.indexOf(f.plot)];
    if (!plot) continue;
    ctx.globalAlpha = 1 - f.age / 50;
    text(ctx, f.text, plot.x + plot.w / 2, plot.y + 30 - f.age, 20, f.colour, 'center', '700');
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(46,42,34,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 290, 110, 700, 470, 20); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
  rr(ctx, 290, 110, 700, 470, 20); ctx.stroke();
  text(ctx, '🌱 Sprout Hollow', 640, 170, 46, PALETTE.ink, 'center', '700');
  text(ctx, 'A ten-day season of growing', 640, 214, 20, PALETTE.inkSoft, 'center', '400');
  drawPlant(ctx, 480, 300, 'radish', 3, t);
  drawPlant(ctx, 640, 300, 'lettuce', 3, t);
  drawPlant(ctx, 800, 300, 'pumpkin', 3, t);
  text(ctx, 'Radish · Lettuce · Pumpkin', 640, 330, 15, PALETTE.inkSoft, 'center', '400');
  const lines = [
    'Plant seeds in the beds, water them with your can,',
    'and harvest when they are ripe. Water runs out each',
    'day — choose what to grow. Ten days, one season,',
    'and the richest harvest wins.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 372 + i * 26, 16, PALETTE.ink, 'center', '400'));
  ctx.fillStyle = PALETTE.button;
  rr(ctx, 520, 500, 240, 52, 12); ctx.fill();
  text(ctx, '▶ Start planting', 640, 527, 20, '#ffffff', 'center', '700');
  text(ctx, 'Mouse + keys 1/2/3 · W · H · E', 640, 566, 13, PALETTE.inkSoft, 'center', '400');
}

function drawSummary(ctx, state, t) {
  ctx.fillStyle = 'rgba(46,42,34,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 290, 100, 700, 500, 20); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
  rr(ctx, 290, 100, 700, 500, 20); ctx.stroke();
  text(ctx, '🌻 Season complete!', 640, 160, 38, PALETTE.ink, 'center', '700');
  text(ctx, `${SEASON.name} is over. Here is your harvest.`, 640, 200, 18, PALETTE.inkSoft, 'center', '400');
  let y = 250;
  for (const k of CROP_ORDER) {
    ctx.save();
    ctx.translate(480, y + 22);
    ctx.scale(0.62, 0.62);
    ctx.translate(-480, -(y + 22));
    drawPlant(ctx, 480, y + 22, k, 3, t);
    ctx.restore();
    text(ctx, `${CROPS[k].plural}: ${state.harvested[k]}  ·  ${state.harvested[k] * CROPS[k].sell} coins`, 530, y + 16, 18, PALETTE.ink, 'left', '600');
    y += 64;
  }
  text(ctx, `Coins in hand: ${state.coins}`, 640, y + 20, 18, PALETTE.ink, 'center', '600');
  const total = state.coins + CROP_ORDER.reduce((s, k) => s + state.harvested[k] * CROPS[k].sell, 0);
  text(ctx, `Final score: ${total}`, 640, y + 58, 26, '#3a7a30', 'center', '700');
  text(ctx, 'Thanks for playing Sprout Hollow.', 640, y + 100, 15, PALETTE.inkSoft, 'center', '400');
}
