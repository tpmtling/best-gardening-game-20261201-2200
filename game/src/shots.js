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
 * harvest (ripe beds, basket filling), end (season complete).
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
    // Pick a couple for the basket, leave the rest glowing.
    let picked = 0;
    for (let i = 0; i < world.s.plots.length && picked < 2; i += 1) {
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
    world.s.screen = SCREEN_PLAY;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    playToDay(world, SEASON_DAYS);
    tendDay(world);
    world.endDay();
    world.s.screen = SCREEN_OVER;
    return { screen: SCREEN_OVER };
  }
  // Cover: mid-season, day 3, beds at every stage of growth.
  playToDay(world, 3);
  world.selectTool(TOOLS.water);
  world.s.water = 55;
  world.s.gardener.x = 620;
  world.s.gardener.y = 420;
  world.say('Day 3 — peas are ripe, tomatoes are coming along.');
  world.s.screen = SCREEN_PLAY;
  return { screen: SCREEN_PLAY };
}
