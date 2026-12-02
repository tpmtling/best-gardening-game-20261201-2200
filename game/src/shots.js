// Sunpetal Acres — staged screenshot scenes (?shot=start|play|harvest|end).
// Each scene plays the real rules forward from a fresh world, so the frame is
// what a short game really looks like and the same seed always gives the same frame.
import { CROPS, SEASON_DAYS, TOOLS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, cropById } from './world.js';

// One diligent day: harvest what's ripe, plant the empty beds, water them all.
function tendDay(world) {
  const s = world.s;
  // Harvest first, so the bed frees up for a new seed.
  for (let i = 0; i < s.plots.length; i += 1) {
    const plot = s.plots[i];
    if (plot.crop) {
      const crop = cropById(plot.crop.id);
      if (plot.crop.daysGrown >= crop.days) world.harvest(i);
    }
  }
  // Plant: melons early in the season, peas when days run short.
  const order = s.day <= 6 ? ['melon', 'tomato', 'carrot', 'pea'] : ['pea', 'tomato', 'carrot', 'melon'];
  for (let i = 0; i < s.plots.length; i += 1) {
    if (s.plots[i].crop) continue;
    for (const id of order) {
      if (s.seeds[id] > 0) {
        world.selectSeed(id);
        world.plant(i);
        break;
      }
    }
    if (!s.plots[i].crop && s.coins >= 2) {
      world.selectSeed('pea');
      world.buySeed();
      world.plant(i);
    }
  }
  // Water every planted bed, refilling at the pond as needed.
  world.selectTool(TOOLS.water);
  for (let i = 0; i < s.plots.length; i += 1) {
    if (!s.plots[i].crop) continue;
    if (s.water < 25) world.refillCan();
    world.water(i);
  }
}

// Play whole days forward until the world reaches `day` (1-based morning).
function playToDay(world, day) {
  while (world.s.day < day && !world.s.over) {
    tendDay(world);
    world.endDay();
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Names: start (title over a young garden), play (mid-season cover),
 * rain (a forecast rain day), harvest (ripe beds, basket filling),
 * end (season complete).
 */
export function stageShot(name, world) {
  const seed = world.s.seed;
  world.reset(seed);
  if (name === 'start') {
    // A young garden on the morning of day 1: a few sprouts, can full.
    world.selectSeed('pea');
    for (const i of [7, 8, 9, 14]) world.plant(i);
    world.selectSeed('tomato');
    for (const i of [10, 15]) world.plant(i);
    world.selectTool(TOOLS.water);
    // The can holds four waterings: water four beds, refill, water the rest.
    for (const i of [7, 8, 9, 10]) world.water(i);
    world.refillCan();
    for (const i of [14, 15]) world.water(i);
    world.s.gardener.x = 560;
    world.s.gardener.y = 560;
    world.say('Day 1 — plant your first seeds!');
    world.s.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'rain') {
    // Day 4, and the rain the forecast promised has arrived: every bed
    // soaked, crops at mixed stages, tomorrow's sun already on the board.
    playToDay(world, 4);
    const s = world.s;
    s.weather = 'rain';
    for (const plot of s.plots) plot.moisture = 100;
    s.forecast = 'sun';
    s.fx = null;
    s.floaters = [];
    world.selectTool(TOOLS.water);
    s.gardener.x = 470;
    s.gardener.y = 480;
    world.say('Day 4 — rain, just as forecast. Tomorrow turns sunny.');
    s.time = 2.5;
    s.screen = SCREEN_PLAY;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'harvest') {
    // Three diligent days, then a day of planting without harvesting, so
    // the fifth morning shows beds full of ripe, glowing crops.
    playToDay(world, 4);
    const s = world.s;
    for (let i = 0; i < s.plots.length; i += 1) {
      if (s.plots[i].crop) continue;
      for (const id of ['melon', 'tomato', 'carrot', 'pea']) {
        if (s.seeds[id] > 0) {
          world.selectSeed(id);
          world.plant(i);
          break;
        }
      }
    }
    world.selectTool(TOOLS.water);
    for (let i = 0; i < s.plots.length; i += 1) {
      if (!s.plots[i].crop) continue;
      if (s.water < 25) world.refillCan();
      world.water(i);
    }
    world.endDay();
    // Pick three for the basket — their coin texts still hang in the air —
    // and leave the rest glowing for the harvest tool in hand.
    world.s.floaters = [];
    let picked = 0;
    for (let i = 0; i < world.s.plots.length && picked < 3; i += 1) {
      const plot = world.s.plots[i];
      if (plot.crop) {
        const crop = cropById(plot.crop.id);
        if (plot.crop.daysGrown >= crop.days) {
          world.harvest(i);
          picked += 1;
        }
      }
    }
    world.selectTool(TOOLS.harvest);
    world.s.gardener.x = 620;
    world.s.gardener.y = 330;
    world.say('Ripe crops glow gold — click them to harvest.');
    world.s.time = 0.4;
    world.s.screen = SCREEN_PLAY;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    playToDay(world, SEASON_DAYS);
    tendDay(world);
    world.endDay();
    // A calm frame for the reckoning: no action echoes left hanging.
    world.s.fx = null;
    world.s.floaters = [];
    world.s.screen = SCREEN_OVER;
    return { screen: SCREEN_OVER };
  }
  // Cover: the morning of day 4 under a sunny sky. Three diligent days
  // fill every bed, and most of it has ripened in waves — pick just
  // three (one per crop) into the basket and leave the rest glowing.
  // In the freed beds: fresh pea seeds, and a two-day melon vine (set
  // by hand to the state two watered nights would have grown),
  // composted and caught mid-watering, can in hand.
  playToDay(world, 4);
  const s = world.s;
  s.weather = 'sun';
  const freed = [];
  const pickedCrops = new Set();
  for (let i = 0; i < s.plots.length && freed.length < 3; i += 1) {
    const plot = s.plots[i];
    if (plot.crop && plot.crop.daysGrown >= cropById(plot.crop.id).days && !pickedCrops.has(plot.crop.id)) {
      pickedCrops.add(plot.crop.id);
      world.harvest(i);
      freed.push(i);
    }
  }
  let vineBed = -1;
  if (freed.length >= 3) {
    world.selectSeed('pea');
    world.plant(freed[0]);
    world.plant(freed[1]);
    world.selectSeed('melon');
    world.plant(freed[2]);
    const vine = s.plots[freed[2]].crop;
    vine.daysGrown = 2;
    vine.stage = 2;
    world.feed(freed[2]);
    vineBed = freed[2];
  }
  // Only the watering shows its echo: the basket tells the picking story.
  s.floaters = [];
  world.selectTool(TOOLS.water);
  if (vineBed >= 0) {
    if (s.water < 25) world.refillCan();
    world.water(vineBed);
    const c = world.plotCentre(vineBed);
    s.gardener.x = c.x + 66;
    s.gardener.y = c.y + 30;
  }
  world.say(s.forecast === 'rain'
    ? 'Day 4 — peas are ripe, melons are swelling, rain tomorrow.'
    : 'Day 4 — peas are ripe, melons are swelling, sun tomorrow.');
  s.time = 0.35;
  s.screen = SCREEN_PLAY;
  return { screen: SCREEN_PLAY };
}
