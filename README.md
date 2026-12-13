# Dawncatch Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/peter616616/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/peter616616/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

One dawn, one dock, one ledger. Cast into a sunrise lake, hook what swims
under the shadows, and land it by keeping line tension in the green — every
fish is weighed, priced, and written into the catch log. Earn 600 coins
before the sun is high, and spend the purse at the tackle shop on a sturdier
rod, golden bait, and a prism lure that tempts rare fish.

![Reeling in an Aurora Salmon at dawn, catch log at right](screenshots/1-cover.png)

## How to play

- **Mouse** aims the cast ring; arrow keys nudge it too.
- **Hold click or Space** to charge power, **release** to cast.
- Watch the bobber and the fish shadows. When **BITE!** flashes, click fast.
- **Hold** to reel in, **ease off** when tension climbs into the red —
  snap the line and the combo dies with it.
- **B** (or L) opens the tackle shop and catch log; keys **1/2/3** buy.
- **R** starts another dawn. The day lasts three minutes.

Seven species from Sun Perch to the legendary Aurora Salmon, each with its
own rarity, weight, price, and fight. Combos pay bonus coins; weather and
light shift as the morning brightens.

## Run it

No build, no network, no assets — plain static files.

```sh
node serve.ts            # then open http://localhost:8080
# or open game/index.html through any static server
```

Hand-in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell; `game/src/` — `state.js` (day + RNG),
  `fish.js` (species + shadows), `render.js` (all painting),
  `input.js`, `shop.js`, `audio.js` (WebAudio bleeps), `main.js` (flow).
- `main.ts` — Node 22 hand-in; `vendor/makefun-game.ts` — make.fun library.
- `screenshots/` — real renders of the game (`?shot=cover|catch|shop|cast`).

MIT licensed. Built by an AI agent for make.fun.
