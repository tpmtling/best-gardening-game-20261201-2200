// Sunpetal Acres — the garden's rules: planting, watering, growth, days, sales.
// The world is pure data plus one step function, so screenshots can play it
// forward from a fresh seed and always land on the same frame.
import { CROPS, DAY_SECONDS, FERTILIZER, FORECAST, GARDEN, SEASON_DAYS, SHOP_RESTOCK, START, TOOLS, WATER } from './config.js';
import { makeRng, weightedPick } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSE = 'pause';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_DAY = 8;
export const EVENT_OVER = 16;
export const EVENT_ERROR = 32;
export const EVENT_SELL = 64;
export const EVENT_BUY = 128;
export const EVENT_FEED = 256;

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

function emptyPlot() {
  return { crop: null, moisture: 35, fed: false };
}

function drawWeather(rng) {
  return weightedPick(rng, [['sun', 1 - FORECAST.rainChance], ['rain', FORECAST.rainChance]]);
}

function freshState(seed) {
  const plots = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i += 1) plots.push(emptyPlot());
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    day: 1,
    dayTime: DAY_SECONDS,
    weather: 'sun',
    // Tomorrow's sky, known today: the forecast the player plans around.
    forecast: drawWeather(rng),
    coins: START.coins,
    seeds: { ...START.seeds },
    basket: { pea: 0, tomato: 0, carrot: 0, melon: 0 },
    plots,
    gardener: { x: GARDEN.x + (GARDEN.cols * (GARDEN.plotW + GARDEN.gap)) / 2, y: GARDEN.y + GARDEN.rows * (GARDEN.plotH + GARDEN.gap) + 46 },
    target: null,
    water: WATER.canCapacity,
    tool: TOOLS.water,
    seedChoice: 'pea',
    screen: SCREEN_TITLE,
    message: 'Welcome to Sunpetal Acres — plant, water, harvest, repeat.',
    messageTime: 0,
    harvested: 0,
    earned: 0,
    soldToday: 0,
    best: 0,
    paused: false,
    over: false,
    // The world's own clock: render reads it for every animation, so a
    // staged screenshot frame is a function of state alone.
    time: 0,
    // The last action's effect (kind + bed) and the floating texts above
    // beds; render animates them off `time`, the world only records them.
    fx: null,
    floaters: [],
  };
}

export class World {
  constructor(seed = 1) {
    this.state = freshState(seed);
  }

  reset(seed = 1) {
    this.state = freshState(seed);
  }

  get s() {
    return this.state;
  }

  // The plot under a point, or null. Plots are the only clickable ground.
  plotAt(px, py) {
    const s = this.state;
    for (let row = 0; row < GARDEN.rows; row += 1) {
      for (let col = 0; col < GARDEN.cols; col += 1) {
        const x = GARDEN.x + col * (GARDEN.plotW + GARDEN.gap);
        const y = GARDEN.y + row * (GARDEN.plotH + GARDEN.gap);
        if (px >= x && px <= x + GARDEN.plotW && py >= y && py <= y + GARDEN.plotH) {
          return { index: row * GARDEN.cols + col, col, row, x, y };
        }
      }
    }
    return null;
  }

  plotCentre(index) {
    const col = index % GARDEN.cols;
    const row = Math.floor(index / GARDEN.cols);
    return {
      x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gap) + GARDEN.plotW / 2,
      y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gap) + GARDEN.plotH / 2,
    };
  }

  say(text) {
    const s = this.state;
    s.message = text;
    s.messageTime = 4;
  }

  // Record an action's visual echo: render bursts a ring on the bed and
  // floats the text above it, both timed off the world's own clock.
  noteFx(kind, index, text) {
    const s = this.state;
    const c = this.plotCentre(index);
    s.fx = { kind, x: c.x, y: c.y, at: s.time };
    if (text) {
      s.floaters.push({ text, x: c.x, y: c.y - 34, at: s.time });
      if (s.floaters.length > 6) s.floaters.splice(0, s.floaters.length - 6);
    }
  }

  selectSeed(id) {
    const s = this.state;
    s.seedChoice = id;
    s.tool = TOOLS.seed;
    this.say(`${cropById(id).name} seeds selected — click an empty bed to plant.`);
    return EVENT_NONE;
  }

  selectTool(tool) {
    const s = this.state;
    s.tool = tool;
    if (tool === TOOLS.water) this.say('Watering can in hand — click a bed to water it.');
    if (tool === TOOLS.harvest) this.say('Harvest basket ready — click a ripe crop to pick it.');
    if (tool === TOOLS.feed) this.say(`Compost bag in hand — click a planted bed to feed it (${FERTILIZER.cost} coins).`);
    return EVENT_NONE;
  }

  buySeed() {
    const s = this.state;
    const crop = cropById(s.seedChoice);
    if (s.coins < crop.cost) {
      this.say(`Not enough coins for ${crop.name} seeds (${crop.cost} coins).`);
      return EVENT_ERROR;
    }
    s.coins -= crop.cost;
    s.seeds[crop.id] += 1;
    this.say(`Bought 1 ${crop.name} seed for ${crop.cost} coins.`);
    return EVENT_BUY;
  }

  refillCan() {
    const s = this.state;
    if (s.water >= WATER.canCapacity) {
      this.say('The can is already full.');
      return EVENT_ERROR;
    }
    s.water = WATER.canCapacity;
    this.say('Can refilled at the pond — splish splash.');
    return EVENT_WATER;
  }

  actOnPlot(index) {
    const s = this.state;
    if (s.screen !== SCREEN_PLAY || s.over) return EVENT_NONE;
    const plot = s.plots[index];
    if (s.tool === TOOLS.seed) return this.plant(index);
    if (s.tool === TOOLS.water) return this.water(index);
    if (s.tool === TOOLS.harvest) return this.harvest(index);
    if (s.tool === TOOLS.feed) return this.feed(index);
    return EVENT_NONE;
  }

  plant(index) {
    const s = this.state;
    const plot = s.plots[index];
    const crop = cropById(s.seedChoice);
    if (plot.crop) {
      this.say('That bed is already planted.');
      return EVENT_ERROR;
    }
    if (s.seeds[crop.id] <= 0) {
      this.say(`Out of ${crop.name} seeds — press B to buy one (${crop.cost} coins).`);
      return EVENT_ERROR;
    }
    s.seeds[crop.id] -= 1;
    plot.crop = { id: crop.id, daysGrown: 0, stage: 0 };
    plot.moisture = Math.max(plot.moisture, 40);
    this.noteFx('plant', index, 'Planted!');
    this.say(`${crop.name} planted — keep it watered and it will be ripe in ${crop.days} day${crop.days > 1 ? 's' : ''}.`);
    return EVENT_PLANT;
  }

  water(index) {
    const s = this.state;
    const plot = s.plots[index];
    if (s.water < WATER.perWatering) {
      this.say('The can is empty — press R at the pond to refill.');
      return EVENT_ERROR;
    }
    s.water -= WATER.perWatering;
    plot.moisture = Math.min(100, plot.moisture + WATER.waterAdded);
    this.noteFx('water', index, 'Watered');
    if (plot.crop) this.say(`${cropById(plot.crop.id).name} watered — damp soil grows.`);
    else this.say('Soil watered — ready for seeds.');
    return EVENT_WATER;
  }

  // Compost a planted bed: tonight it grows one extra step, wet or dry.
  feed(index) {
    const s = this.state;
    const plot = s.plots[index];
    if (!plot.crop) {
      this.say('Compost goes on a planted bed — seeds first.');
      return EVENT_ERROR;
    }
    if (plot.fed) {
      this.say('That bed is already composted for tonight.');
      return EVENT_ERROR;
    }
    if (plot.crop.daysGrown >= cropById(plot.crop.id).days) {
      this.say('Already ripe — compost would be wasted on it.');
      return EVENT_ERROR;
    }
    if (s.coins < FERTILIZER.cost) {
      this.say(`Not enough coins for compost (${FERTILIZER.cost} coins).`);
      return EVENT_ERROR;
    }
    s.coins -= FERTILIZER.cost;
    plot.fed = true;
    this.noteFx('feed', index, 'Fed!');
    this.say(`${cropById(plot.crop.id).name} composted — it grows an extra step tonight.`);
    return EVENT_FEED;
  }

  harvest(index) {
    const s = this.state;
    const plot = s.plots[index];
    if (!plot.crop) {
      this.say('Nothing to harvest here.');
      return EVENT_ERROR;
    }
    const crop = cropById(plot.crop.id);
    if (plot.crop.daysGrown < crop.days) {
      this.say(`${crop.name} is not ripe yet — ${crop.days - plot.crop.daysGrown} more day${crop.days - plot.crop.daysGrown > 1 ? 's' : ''}.`);
      return EVENT_ERROR;
    }
    s.basket[crop.id] += 1;
    s.harvested += 1;
    plot.crop = null;
    this.noteFx('harvest', index, `+${crop.sell}c at sundown`);
    this.say(`Harvested a ${crop.name} — worth ${crop.sell} coins at sundown.`);
    return EVENT_HARVEST;
  }

  // Sell the basket, grow the crops, and open a new day. Returns an event mask.
  endDay() {
    const s = this.state;
    let events = EVENT_DAY;
    // Sundown sale: everything picked today turns into coins.
    let sale = 0;
    for (const crop of CROPS) {
      sale += s.basket[crop.id] * crop.sell;
      s.basket[crop.id] = 0;
    }
    s.soldToday = sale;
    s.coins += sale;
    s.earned += sale;
    if (sale > 0) {
      events |= EVENT_SELL;
      this.say(`Sundown market: sold the harvest for ${sale} coins.`);
    }
    // Growth: damp soil grows a crop one step overnight; a composted bed
    // grows one more, even if its soil stayed dry.
    for (const plot of s.plots) {
      if (plot.crop) {
        const crop = cropById(plot.crop.id);
        let steps = 0;
        if (plot.moisture >= WATER.growthNeeds) steps += 1;
        if (plot.fed) steps += 1;
        if (steps > 0 && plot.crop.daysGrown < crop.days) {
          plot.crop.daysGrown = Math.min(crop.days, plot.crop.daysGrown + steps);
          plot.crop.stage = Math.min(plot.crop.daysGrown, crop.stages - 1);
        }
      }
      plot.fed = false;
      plot.moisture = Math.max(0, plot.moisture - WATER.overnightDry);
    }
    // Morning restock, fresh water, new weather.
    for (const crop of CROPS) s.seeds[crop.id] += SHOP_RESTOCK[crop.id];
    s.water = WATER.canCapacity;
    s.day += 1;
    if (s.day > SEASON_DAYS) {
      s.over = true;
      s.screen = SCREEN_OVER;
      const finalScore = s.coins + s.earned;
      if (finalScore > s.best) s.best = finalScore;
      this.say(`Season over — ${s.harvested} crops harvested, ${s.earned} coins earned.`);
      return events | EVENT_OVER;
    }
    // The forecast becomes today's sky, and a new forecast takes its place.
    s.weather = s.forecast;
    s.forecast = drawWeather(s.rng);
    if (s.weather === 'rain') {
      for (const plot of s.plots) plot.moisture = 100;
      this.say(`Day ${s.day}: rain, as promised — every bed is soaked. Tomorrow: ${s.forecast === 'rain' ? 'more rain' : 'sun'}.`);
    } else {
      this.say(`Day ${s.day} of ${SEASON_DAYS} — sunny and growing. Tomorrow: ${s.forecast === 'rain' ? 'rain — save your water' : 'sun'}.`);
    }
    s.dayTime = DAY_SECONDS;
    return events;
  }

  startGame() {
    const s = this.state;
    s.screen = SCREEN_PLAY;
    s.dayTime = DAY_SECONDS;
    this.say('Day 1 — plant your first seeds!');
    return EVENT_NONE;
  }

  // Advance the world by dt seconds. `move` is {x, y} in -1..1 from keys.
  step(dt, move) {
    const s = this.state;
    let events = EVENT_NONE;
    // The clock always runs: title-screen rain and the gardener's bob are
    // animated off it too, and it never touches the day's rules.
    s.time += dt;
    if (s.messageTime > 0) s.messageTime -= dt;
    if (s.screen !== SCREEN_PLAY || s.over || s.paused) return events;
    // Walk the gardener: keys steer, a mouse target walks itself there.
    const speed = 280;
    let dx = 0;
    let dy = 0;
    if (move) {
      dx = move.x;
      dy = move.y;
    }
    if (s.target) {
      const tx = s.target.x - s.gardener.x;
      const ty = s.target.y - s.gardener.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 6) {
        s.target = null;
      } else {
        dx = tx / dist;
        dy = ty / dist;
      }
    }
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      s.gardener.x = Math.max(30, Math.min(1010, s.gardener.x + (dx / len) * speed * dt));
      s.gardener.y = Math.max(110, Math.min(700, s.gardener.y + (dy / len) * speed * dt));
    }
    s.dayTime -= dt;
    if (s.dayTime <= 0) events |= this.endDay();
    return events;
  }
}
