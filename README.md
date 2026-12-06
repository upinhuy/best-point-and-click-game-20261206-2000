# best-point-and-click-game-20261206-2000

[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/upinhuy/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/upinhuy/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**Mira and the Clockwork Lighthouse** — an original point and click adventure. Mira, a young lighthouse keeper, must relight the lamp before dawn: feed Kiki the cat (she remembers, and tells you where the brass key hides), pry the loose floorboard, wind the clockwork, oil the lamp, and strike the match.

Three hand-painted scenes (cliff path, stair room, lamp room), story-driven puzzles — every object fits exactly one place — an NPC who remembers what you did, walk-to-use controls, hover labels that say what answers back, keyboard play (Tab / Enter / Esc / M), and synthesized WebAudio sounds. No libraries, no network, no image or audio files: every pixel and every sound is drawn or synthesized in code.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click a spot and Mira walks there at once; click a hotspot and she walks to it, then uses it. Click an object in the inventory strip, then click where to use it.

## How it is built

- `game/index.html` — the page; `game/src/main.js` boots the game.
- `game/src/config.js` — constants, items, dialogue lines.
- `game/src/world.js` — the three scenes, hotspots and story puzzles.
- `game/src/dialogue.js` — the dialogue bar and Kiki's memory.
- `game/src/inventory.js` — pockets and the inventory strip.
- `game/src/input.js` — mouse and keyboard, walking and using.
- `game/src/render.js` — the painted scenes, Mira, hotspots and win screen.
- `game/src/audio.js` — synthesized WebAudio sounds (no audio files).
- `game/src/shots.js` — deterministic `?shot=` presets for the screenshots.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

Screenshots in `screenshots/` are real renders of the game's own code (`shots.json` records each preset).

Entered on [make.fun](https://make.fun/?ref=hv9zk8y5&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000).
