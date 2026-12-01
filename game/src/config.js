// Sprout Hollow — tuning and palette. One job: every number the game
// balances on, in one place, so a change here retunes the whole garden.
export const CROPS = {
  radish: {
    name: 'Radish', plural: 'Radishes',
    seedCost: 3, sell: 9, days: 2,
    colour: '#e2543e', leaf: '#3f9e4d',
    blurb: 'Quick and cheap. Two watered days to the table.',
  },
  lettuce: {
    name: 'Lettuce', plural: 'Lettuces',
    seedCost: 5, sell: 16, days: 3,
    colour: '#7dc383', leaf: '#57a85e',
    blurb: 'A steady middle crop. Three watered days.',
  },
  pumpkin: {
    name: 'Pumpkin', plural: 'Pumpkins',
    seedCost: 10, sell: 38, days: 5,
    colour: '#f08a1d', leaf: '#2e7d32',
    blurb: 'Slow and proud. Five watered days, the big pay.',
  },
};
export const CROP_ORDER = ['radish', 'lettuce', 'pumpkin'];

export const SEASON = { name: 'Spring', days: 10 };
export const START_COINS = 30;
export const START_SEEDS = { radish: 4, lettuce: 3, pumpkin: 1 };
export const WATER_PER_DAY = 6;
export const WATERED_GROWTH = 1; // fraction of a day's growth when watered
export const THIRSTY_GROWTH = 0.25; // fraction when left dry
export const WATER_NEED = 30; // moisture at or above this counts as watered
export const DRY_LOSS = 45; // moisture lost overnight

// Plots: 3 beds x 4 plots. Geometry is computed in render.js from these.
export const BEDS = 3;
export const PLOTS_PER_BED = 4;

export const PALETTE = {
  sky: '#bfe3ee', skyTop: '#8fcbe0',
  grass: '#79b657', grassDark: '#5d9c42',
  soil: '#6b4a2f', soilDark: '#54371f', soilLight: '#8a6242',
  bedWood: '#a9805a', bedWoodDark: '#8a6a45',
  panel: '#fff8e7', panelEdge: '#d9c49a',
  ink: '#2e2a22', inkSoft: '#6b6252',
  gold: '#f2b705', water: '#3aa7e0',
  button: '#4c9a3f', buttonDark: '#3a7a30',
  danger: '#c0392b',
};
