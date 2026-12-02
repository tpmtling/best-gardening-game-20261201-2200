# Sunpetal Acres — a ten-day season of growing

![bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/tpmtling/best-gardening-game-20261201-2200/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/tpmtling/best-gardening-game-20261201-2200/reward.svg)

[Sunpetal Acres on make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200)

A 2D gardening game for the [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty: twenty-four beds, four crops on different schedules, a watering can that runs dry, a forecast that tells you tomorrow's weather today, compost that buys a crop an extra night of growth, and ten days to turn seeds into coins.

## How to play

- **Move** with WASD or arrow keys; **click** a bed to act on it, or press Space on the bed you stand on.
- **1–4** pick a seed (Pea Sprout, Sun Tomato, Star Carrot, Moon Melon); **5** watering can, **6** harvest basket, **F** compost bag.
- **B** buys a seed of the selected kind; **R** refills the can at the pond; **N** ends the day early; **P** pauses; **M** mutes.
- Crops only grow overnight when their soil is damp — a bed marked **!** is too dry to grow tonight. Rain soaks every bed for free, and the top bar forecasts tomorrow's sky, so you can save your water when rain is coming.
- Compost (6 coins a bed) makes a crop grow one extra step overnight, wet or dry — handy for a melon planted a day too late.
- Ripe crops glow gold — harvest them before sundown, when the basket sells.

## Play it locally

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
