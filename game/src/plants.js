// Sunpetal Acres — how each crop looks at every stage of its life.
// One file, one job: plant art. Every crop has its own mature silhouette —
// a pea climbs a trellis, a tomato bushes out, a carrot fans its leaves,
// a melon sprawls along the soil — so a bed reads at a glance, seed to ripe.
const LEAF = '#5da83c';
const LEAF_DARK = '#3f7d2c';
const STEM = '#3f7d2c';

function leaf(ctx, x, y, rx, ry, rot, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function seeds(ctx, s) {
  // Stage 0: three pale seeds resting on a little mound of soil.
  ctx.fillStyle = '#5d3f27';
  ctx.beginPath();
  ctx.ellipse(0, 8 * s, 15 * s, 5 * s, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#efe3c2';
  for (const [dx, dy] of [[-9, 4], [0, 1], [9, 4]]) {
    ctx.beginPath();
    ctx.ellipse(dx * s, dy * s, 3.6 * s, 2.6 * s, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sprout(ctx, s) {
  // Stage 1: a young sprout — stem, two true leaves and a curled tip.
  ctx.strokeStyle = STEM;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(0, 10 * s);
  ctx.quadraticCurveTo(1 * s, 0, 0, -7 * s);
  ctx.stroke();
  leaf(ctx, -8 * s, -7 * s, 8.5 * s, 4.6 * s, -0.6, LEAF);
  leaf(ctx, 8 * s, -9 * s, 8.5 * s, 4.6 * s, 0.6, LEAF);
  leaf(ctx, 0, -13 * s, 5 * s, 3.2 * s, 0, LEAF_DARK);
}

function peaVine(ctx, s, ripe, fruit) {
  // Peas climb: two poles and a crossbar, a curling vine, pods when ripe.
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 2.4 * s;
  for (const dx of [-13, 13]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, 12 * s);
    ctx.lineTo(dx * s, -24 * s);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-15 * s, -20 * s);
  ctx.lineTo(15 * s, -20 * s);
  ctx.stroke();
  ctx.strokeStyle = STEM;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(-10 * s, 12 * s);
  ctx.bezierCurveTo(-16 * s, -2 * s, 12 * s, -6 * s, 8 * s, -20 * s);
  ctx.stroke();
  leaf(ctx, -12 * s, -2 * s, 7 * s, 4 * s, -0.8, LEAF);
  leaf(ctx, 10 * s, -12 * s, 7 * s, 4 * s, 0.8, LEAF);
  leaf(ctx, -4 * s, -18 * s, 6 * s, 3.6 * s, -0.3, LEAF_DARK);
  if (ripe) {
    ctx.fillStyle = fruit;
    for (const [dx, dy] of [[-8, -8], [6, -14], [12, -4]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 4.2 * s, 9 * s, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // White pea blossoms while it climbs.
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-11, -10], [9, -17]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function tomatoBush(ctx, s, ripe, fruit) {
  // Tomatoes bush: three leafy crowns on short stems.
  ctx.strokeStyle = STEM;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(0, 12 * s);
  ctx.lineTo(0, -8 * s);
  ctx.stroke();
  for (const [dx, dy, r] of [[-13, -8, 11], [13, -10, 11], [0, -19, 12]]) {
    ctx.fillStyle = LEAF_DARK;
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = LEAF;
    ctx.beginPath();
    ctx.arc((dx - 2) * s, (dy - 2) * s, r * 0.62 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ripe) {
    ctx.fillStyle = fruit;
    for (const [dx, dy] of [[-11, -12], [10, -16], [1, -6]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 6.4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = LEAF_DARK;
      ctx.beginPath();
      ctx.arc(dx * s, (dy - 5) * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fruit;
    }
  } else {
    // Little yellow star-flowers promise fruit.
    ctx.fillStyle = '#ffd94d';
    for (const [dx, dy] of [[-13, -14], [12, -8], [0, -22]]) {
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(dx * s + Math.cos(a) * 3 * s, dy * s + Math.sin(a) * 3 * s, 1.7 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function carrotTop(ctx, s, ripe, fruit) {
  // Carrots are all fan: a rosette of feathery leaves, roots when ripe.
  for (let i = -3; i <= 3; i += 1) {
    const a = i * 0.32;
    const h = (i === 0 ? 26 : 20 - Math.abs(i) * 2) * s;
    ctx.strokeStyle = i % 2 === 0 ? LEAF : LEAF_DARK;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.quadraticCurveTo(Math.sin(a) * 8 * s, 10 * s - h * 0.6, Math.sin(a) * 14 * s, 10 * s - h);
    ctx.stroke();
    leaf(ctx, Math.sin(a) * 14 * s, 10 * s - h, 5.4 * s, 2.8 * s, a, i % 2 === 0 ? LEAF : LEAF_DARK);
  }
  if (ripe) {
    // Orange shoulders push out of the soil, ready to pull.
    ctx.fillStyle = fruit;
    for (const dx of [-8, 7]) {
      ctx.beginPath();
      ctx.moveTo((dx - 4.6) * s, 6 * s);
      ctx.lineTo((dx + 4.6) * s, 6 * s);
      ctx.lineTo(dx * s, 15 * s);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function melonVine(ctx, s, ripe, fruit) {
  // Melons sprawl: a ground vine, big round leaves, one swelling fruit.
  ctx.strokeStyle = STEM;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(-20 * s, 10 * s);
  ctx.bezierCurveTo(-8 * s, 2 * s, 8 * s, 14 * s, 20 * s, 6 * s);
  ctx.stroke();
  for (const [dx, dy, r] of [[-14, 2, 9], [2, -2, 10], [16, 0, 8]]) {
    ctx.fillStyle = LEAF_DARK;
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = LEAF;
    ctx.beginPath();
    ctx.arc((dx - 2) * s, (dy - 2) * s, r * 0.6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ripe) {
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 14 * s, 10.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = 1.6 * s;
    for (const off of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.ellipse(off * s, 6 * s, 3.4 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // A pale baby melon, still swelling.
    ctx.fillStyle = '#bfe6c8';
    ctx.beginPath();
    ctx.ellipse(2 * s, 8 * s, 7 * s, 5.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

const MATURE = { pea: peaVine, tomato: tomatoBush, carrot: carrotTop, melon: melonVine };

/**
 * Draw `crop` at growth `stage` centred on (cx, cy), soil line near cy + 10.
 * `ripe` says the crop is ready to pick; stage 0 is seed, 1 is sprout, and
 * the mature shape — trellis, bush, fan or vine — flowers or fruits. (A
 * one-day pea is ripe at stage 1, so ripeness, not the stage number,
 * decides when the mature shape appears.)
 */
export function drawPlant(ctx, crop, stage, ripe, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  if (stage <= 0) seeds(ctx, scale);
  else if (stage === 1 && !ripe) sprout(ctx, scale);
  else MATURE[crop.id](ctx, scale, ripe, crop.fruit);
  ctx.restore();
}

/** The ripe plant at panel size, for the seed list: what you are growing. */
export function drawPlantIcon(ctx, crop, cx, cy) {
  drawPlant(ctx, crop, crop.stages - 1, true, cx, cy, 0.52);
}
