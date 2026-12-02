// Sunpetal Acres — configuration: field, crops, timing, palette.
// Every number that shapes the game lives here, so tuning never touches the rules.
export const VIEW = { width: 1280, height: 720 };

export const GARDEN = {
  cols: 6,
  rows: 4,
  plotW: 104,
  plotH: 74,
  gap: 10,
  // Top-left corner of the bed block, leaving room for the top bar and side panel.
  x: 56,
  y: 128,
};

export const DAY_SECONDS = 75;
export const SEASON_DAYS = 10;

// Moisture: a plot waters to full, dries overnight, and a crop only grows
// when the soil is damp enough at the day's end.
export const WATER = {
  canCapacity: 100,
  perWatering: 25,
  waterAdded: 60,
  growthNeeds: 30,
  overnightDry: 25,
  rainChance: 0.3,
};

// Tomorrow's weather is drawn a day ahead, so the player can plan around
// rain instead of discovering it. Rain still soaks every bed for free.
export const FORECAST = {
  rainChance: 0.3,
};

// Compost: bought per bed, it guarantees one extra growth step that night
// even in dry soil — money traded for time, late in the season.
export const FERTILIZER = {
  cost: 6,
};

// Four crops, each with its own schedule and payoff. The choice between a
// quick cheap pea and a slow dear melon is the game's central decision.
export const CROPS = [
  { id: 'pea', name: 'Pea Sprout', key: '1', days: 1, cost: 2, sell: 5, stages: 2, colour: '#7ec850', fruit: '#a8e063' },
  { id: 'tomato', name: 'Sun Tomato', key: '2', days: 2, cost: 4, sell: 11, stages: 3, colour: '#e4572e', fruit: '#ff6b4a' },
  { id: 'carrot', name: 'Star Carrot', key: '3', days: 2, cost: 5, sell: 14, stages: 3, colour: '#f28c28', fruit: '#ff9f43' },
  { id: 'melon', name: 'Moon Melon', key: '4', days: 3, cost: 9, sell: 26, stages: 4, colour: '#2e9e6b', fruit: '#3fbf7f' },
];

export const START = {
  coins: 30,
  seeds: { pea: 4, tomato: 3, carrot: 2, melon: 1 },
};

// Seeded shop prices never change; the shop restocks a few seeds each morning.
export const SHOP_RESTOCK = { pea: 2, tomato: 2, carrot: 1, melon: 1 };

export const PALETTE = {
  sky: '#bfe8d9',
  skyTop: '#9fd8c9',
  grass: '#8fbf6a',
  grassDark: '#7aa958',
  soil: '#6b4a2f',
  soilWet: '#4e3421',
  soilDry: '#8a6a44',
  bedWood: '#a9805a',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#2e2a23',
  inkSoft: '#6b5d4f',
  coin: '#f5b301',
  water: '#3fa7d6',
  rain: '#7fb8d8',
  dusk: '#f2a65a',
  rainSky: '#a8bfca',
  compost: '#7a5230',
};

export const TOOLS = {
  seed: 'seed',
  water: 'water',
  harvest: 'harvest',
  feed: 'feed',
};
