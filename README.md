# The Last Lamp — a point and click adventure

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/huangyaomian/point-and-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/huangyaomian/point-and-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point and click adventure for the [make.fun “Make the best point and click game” bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). Pure static files — no build step, no network, plays offline in desktop Chrome.

## The game

Apprentice keeper **Wren** climbs the cliff path at dusk. The great lamp has been dark for three nights, and the supply ship arrives at midnight — relight the lamp before then, or there is no harbour.

- **Three hand-painted scenes** — the cliff path, the keeper's cottage, and the lamp room — all drawn in code on canvas, no outside images.
- **Four puzzles** — find the copper key under a pebble, light the dark cottage with your hand lantern, gather oil, matches and a rag, then clean the lens, fill the lamp and strike the match in the lamp room.
- **A talking harbour** — old sailor **Marlow** remembers what you have done; his lines change as the story moves, and the ending quotes him back.
- **Inventory and dialogue** — click glowing hotspots to look, take and use; pick an item in the pack, then click where it belongs. **M** mutes the synthesized sounds.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome, or just open the file in the browser. Mouse (and keyboard where offered) only; nothing is fetched from the network.

## How it is handed in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`. Run it locally with:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game (`?shot=start|play|end`), taken by the maker.
