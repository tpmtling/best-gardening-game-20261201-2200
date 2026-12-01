// Sprout Hollow — the garden's state and its rules. No drawing here:
// planting, watering, harvesting and the overnight turn of the day.
import {
  BEDS, CROPS, CROP_ORDER, DRY_LOSS, PLOTS_PER_BED, SEASON,
  START_COINS, START_SEEDS, THIRSTY_GROWTH, WATERED_GROWTH,
  WATER_NEED, WATER_PER_DAY,
} from './config.js';

export function newGame() {
  const plots = [];
  for (let bed = 0; bed < BEDS; bed++) {
    for (let i = 0; i < PLOTS_PER_BED; i++) {
      plots.push({ bed, slot: i, crop: null, growth: 0, water: 55 });
    }
  }
  return {
    screen: 'title', // title | play | summary
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvested: { radish: 0, lettuce: 0, pumpkin: 0 },
    waterLeft: WATER_PER_DAY,
    plots,
    tool: 'water', // water | radish | lettuce | pumpkin | harvest
    message: 'Good morning! Plant a seed, then water it.',
    messageAge: 0,
    floats: [], // {x, y, text, colour, age}
    dayLog: [], // short lines for the end-of-day panel
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0 },
  };
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  return Math.min(2, Math.floor(plot.growth * 3));
}

export function isMature(plot) {
  return !!plot.crop && plot.growth >= 1;
}

export function plotAt(state, bed, slot) {
  return state.plots[bed * PLOTS_PER_BED + slot];
}

function say(state, text) {
  state.message = text;
  state.messageAge = 0;
}

export function plant(state, plot) {
  const tool = state.tool;
  if (tool !== 'radish' && tool !== 'lettuce' && tool !== 'pumpkin') return false;
  if (plot.crop) { say(state, 'That plot is already growing something.'); return false; }
  if (state.seeds[tool] <= 0) {
    say(state, `No ${CROPS[tool].name} seeds left — harvest and earn coins to buy more.`);
    return false;
  }
  state.seeds[tool] -= 1;
  plot.crop = tool;
  plot.growth = 0;
  plot.water = Math.max(plot.water, 40);
  state.stats.planted += 1;
  say(state, `${CROPS[tool].name} planted. Water it before the day ends!`);
  return true;
}

export function water(state, plot) {
  if (state.waterLeft <= 0) {
    say(state, 'The tank is empty until morning. End the day to refill it.');
    return false;
  }
  if (!plot.crop) {
    say(state, 'Nothing planted here yet — pick a seed first.');
    return false;
  }
  if (plot.water >= 100) { say(state, 'This soil is soaked already.'); return false; }
  state.waterLeft -= 1;
  plot.water = 100;
  state.stats.watered += 1;
  say(state, 'Watered! A watered crop grows a full day overnight.');
  return true;
}

export function harvest(state, plot) {
  if (!isMature(plot)) {
    if (plot.crop) say(state, `${CROPS[plot.crop].name} is not ripe yet — keep watering.`);
    else say(state, 'Nothing to harvest here.');
    return false;
  }
  const crop = CROPS[plot.crop];
  state.coins += crop.sell;
  state.harvested[plot.crop] += 1;
  state.stats.harvested += 1;
  state.stats.earned += crop.sell;
  state.floats.push({ plot, text: `+${crop.sell}`, colour: '#f2b705', age: 0 });
  plot.crop = null;
  plot.growth = 0;
  plot.water = 45;
  say(state, `Harvested a ${crop.name} for ${crop.sell} coins.`);
  return true;
}

export function buySeed(state, key) {
  const crop = CROPS[key];
  if (state.coins < crop.seedCost) {
    say(state, `A ${crop.name} seed costs ${crop.seedCost} coins — harvest something first.`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[key] += 1;
  state.tool = key;
  say(state, `Bought a ${crop.name} seed. Click a free plot to plant it.`);
  return true;
}

// The overnight turn: watered crops grow a full day, thirsty ones barely
// move, the tank refills, and the calendar moves on.
export function endDay(state) {
  const log = [];
  let grown = 0, thirsty = 0, ripened = 0;
  for (const plot of state.plots) {
    if (!plot.crop) { plot.water = Math.max(0, plot.water - 20); continue; }
    const wasMature = isMature(plot);
    if (plot.water >= WATER_NEED) {
      plot.growth = Math.min(1, plot.growth + WATERED_GROWTH / CROPS[plot.crop].days);
      grown++;
    } else {
      plot.growth = Math.min(1, plot.growth + THIRSTY_GROWTH / CROPS[plot.crop].days);
      thirsty++;
    }
    plot.water = Math.max(0, plot.water - DRY_LOSS);
    if (!wasMature && isMature(plot)) ripened++;
  }
  state.day += 1;
  state.waterLeft = WATER_PER_DAY;
  if (grown) log.push(`${grown} crop${grown > 1 ? 's' : ''} drank and grew.`);
  if (thirsty) log.push(`${thirsty} thirsty crop${thirsty > 1 ? 's' : ''} barely moved — water them!`);
  if (ripened) log.push(`${ripened} crop${ripened > 1 ? 's are' : ' is'} ripe for harvest.`);
  if (!grown && !thirsty) log.push('An empty garden. Plant something today!');
  state.dayLog = log;
  if (state.day > SEASON.days) {
    state.screen = 'summary';
    say(state, 'The season is done.');
  } else {
    say(state, `Day ${state.day} of ${SEASON.name}. The tank is full again.`);
  }
  return log;
}

export function score(state) {
  const harvestValue = CROP_ORDER.reduce((s, k) => s + state.harvested[k] * CROPS[k].sell, 0);
  return state.coins + harvestValue;
}

export function toolForSeed(key) { return key; }
