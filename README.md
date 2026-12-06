# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lebahclipper/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lebahclipper/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure built for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **"Make the best point and click game"**.

Nia, the new keeper of Gull Rock lighthouse, has one night to light the lamp before the storm brings the fishing boat home. The lamp is dark, the oil is gone, and the crank handle is missing. Search the cottage, the garden and the lamp room; talk to Pip the parrot, who remembers everything you have done; and solve seven story-driven puzzles to bring the light back.

## How to play

- **Click to walk.** Nia walks to whatever you click.
- **Click objects** to look at them, take them, and use them. When you hold the right item, one click walks over and uses it at once.
- **Click an item in your pockets**, then click where to use it. Number keys 1–6 pick pockets; Esc deselects; M mutes.
- **Talk to Pip.** The parrot's advice changes with your progress — he always knows the next step.
- Light the lamp to win. Your time and puzzles solved are shown at the end.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no libraries: plain static files under `game/`, all art painted on canvas and all sounds synthesised with WebAudio.

## Layout

- `game/index.html` — the page shell.
- `game/src/config.js` — every tuning number, colour and layout constant.
- `game/src/audio.js` — every sound, synthesised with WebAudio.
- `game/src/state.js` — the game's state and its pocket and dialogue helpers.
- `game/src/world.js` — the rooms, the hotspots, the puzzle chain, and Pip's memory.
- `game/src/render.js` — every pixel: the painted scenes, Nia, Pip, the UI.
- `game/src/input.js` — pointer and keyboard, walking, and what a click means.
- `game/src/shots.js` — the four screenshot poses.
- `game/src/main.js` — the loop, the staging, and the self-test (`?selftest=1`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — four renders of the game itself in a browser.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

1. `1-cottage.jpg` — the cottage: Nia, the desk drawer, Pip talking, three objects in hand.
2. `2-title.jpg` — the title screen over the bay at dusk.
3. `3-garden.jpg` — the garden shed, just opened, oil can in hand.
4. `4-win.jpg` — the light is lit, and the boat comes home.

## License

MIT — see `LICENSE`.
