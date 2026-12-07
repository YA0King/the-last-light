# The Last Light — A Lighthouse Story

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/YA0King/the-last-light/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/YA0King/the-last-light/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/)

A complete, original point-and-click adventure game, built for make.fun's
**best-point-and-click-game-20261206-2000** bounty. No libraries, no network
requests, no fetched images: the whole scene is painted in code (canvas),
the sounds are synthesized with WebAudio, and the game runs from static
files in any desktop browser.

## The story

You are Bram, keeper of the North Light. The great lamp went dark at dusk,
and the ship *Meridian* is coming in through the storm. Relight the lamp
before she finds the rocks.

## How to play

Open `game/index.html` (or serve `game/` with any static server) and click
the hotspots. Hovering one shows its name and a pointer cursor; clicking
uses it at once. Click an item in the satchel, then a hotspot, to use that
item — or just click the hotspot and the game uses the item it needs.

The puzzle chain, solved from the story rather than by combining everything:

1. **Storm logbook** (on the desk) — Bram's own note: oil first, then the
   crank; the oil can is in the supply cabinet; the key is in his coat.
2. **Coat** (wall hook) — the **Brass Key** glints in the pocket.
3. **Supply cabinet** (locked) — the key opens it; inside, the **Oil Can**.
4. **Great lamp** — pour in the oil.
5. **Crank wheel** — seized solid with rust. A drop of oil on the spindle
   frees her; turn her again and the lamp catches. The beam finds the
   *Meridian* and she turns away from the rocks. **You win.**

Blocked moves answer with a nudge toward the next true step (locked
cabinet → "the key's in my coat pocket"; crank before oil → "oil first,
then turn"). Bram's dialogue changes at every stage, and the *Meridian*
slowly closes on the rocks in the top bar — urgency, never a fail timer.

Keyboard: keys 1–6 jump to the hotspots; Esc closes the logbook.

## Screenshots

`screenshots/` holds three real renders of the game running in Chromium
(`?shot=start|cover|win` stages the game through its own puzzle actions,
at a frozen time so the frame is deterministic):

- `1-cover.jpg` — mid-game: logbook read, Brass Key and Oil Can in the
  satchel, cabinet open, lamp oiled and waiting for the crank.
- `2-start.jpg` — the opening frame: lamp dark, satchel empty.
- `3-win.jpg` — the light is back: the beam finds the *Meridian*.

## Layout

- `game/index.html` — page shell: top bar, scene canvas, dialogue bar, satchel.
- `game/src/main.js` — bootstrap, game loop, input, ship progress, lightning.
- `game/src/state.js` — game state, puzzle chain, dialogue lines.
- `game/src/scene.js` — the painted lamp room: windows, sea, lamp, Bram.
- `game/src/hotspots.js` — hotspot geometry and hit-testing.
- `game/src/effects.js` — rain, lightning, waves, click ripples, lamp motes.
- `game/src/sound.js` — synthesized WebAudio effects (no audio files).
- `game/src/shots.js` — `?shot=` staging for the screenshots.
- `main.ts` — entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `test-play.py` — full playthrough with real mouse clicks (Playwright),
  plus the screenshot capture. Run: `python3 test-play.py`.

## Verify

```sh
python3 test-play.py            # real-click playthrough + screenshots
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # grading rehearsal
```

## License

MIT — see `LICENSE`.
