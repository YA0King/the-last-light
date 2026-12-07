# BUILD REPORT — The Last Light v2 (best-point-and-click-game-20261206-2000)

Built 2026-12-07 ~04:10–04:45 CST, in a fresh session that began after the
competition opened (2026-12-06T20:00:00Z). A from-scratch rebuild of the
v1 design (same story, same puzzle chain, one added twist), written entirely
in this session. **Do not submit from here; the parent handles repo +
bundle + submission.**

## What was built

A complete, original point-and-click adventure game, "The Last Light". You
are Bram, keeper of the North Light. The great lamp went dark at dusk and
the ship Meridian is coming in through the storm. Relight the lamp before
she finds the rocks.

- `game/` — static files, no network requests, no libraries, no fetched
  images. Everything is drawn in code (canvas) or synthesized (WebAudio).
  `game/index.html` + 7 ES modules under `game/src/`.
- `screenshots/` — 3 real JPEG renders (1280x720, 98–122 KiB each) taken
  from the actual game running in Chromium via `?shot=` states.
- `main.ts` — repo-root entry program (Node 22 stdlib only): copies `game/`
  and `screenshots/` to `/output`, writes `dossier.json` with the kit's
  vendored `vendor/makefun-game.ts` (copied unchanged, SHA matches the kit).
- `README.md`, `LICENSE` (MIT, from the kit starter), `test-play.py`
  (the verification script), `.gitignore` (excludes `.venv/`, `out/`).

## The puzzle chain (story-driven, not combine-everything)

1. **Logbook** (desk) — opens the storm log: oil first, then crank; oil can
   is in the supply cabinet; the cabinet key is in the coat pocket.
2. **Coat** (wall hook) — take the **Brass Key** (it glints in the pocket).
3. **Supply cabinet** (locked) — unlock with the key; inside is the **Oil Can**.
4. **Great lamp** — pour in the oil (the wick drinks it up).
5. **Crank wheel** (lamp base) — **new twist: the crank is seized solid
   with rust.** A bare click only tells Bram so; the player must pick the
   Oil Can in the satchel and use it on the crank to work the spindle free,
   then turn the wheel. The lamp catches, the beam finds the Meridian, she
   turns away from the rocks. Win state.

NPC memory: Bram's dialogue changes at every stage (intro → after logbook →
after key → after cabinet → after oil → seized → crank oiled → win). Blocked
actions answer with a nudge toward the next true step (locked cabinet →
"the key's in my coat pocket"; crank before oil → "oil first, then turn").
The ship in the top bar slowly approaches over ~3 minutes but never sinks
you — urgency without a fail timer. Hovering a hotspot shows its label by
the cursor and a pointer cursor. Inventory holds exactly the two puzzle
objects (Brass Key, Oil Can); clicking a hotspot auto-uses the item it needs
if you carry it, except the seized crank, which asks for the oil explicitly
— that is the twist. Keyboard: 1–6 jump to hotspots, Esc closes the logbook.

## What is better than v1

- **Atmosphere:** rain on both round windows, animated sea swell, lightning
  flashes with synthesized thunder, candle flicker, a gull past the left
  glass, rocks silhouetted in the glass; cold blue room while the lamp is
  dark, warm gold halo + beam + floor pool once she burns.
- **Bram is alive:** four poses — idle, wiping his brow after the oil,
  reaching for the crank, pointing at the lamp in triumph (arm drawn behind
  his head so it never crosses his face) — plus a more detailed dialogue
  portrait (sou'wester, beard, weathered face).
- **Dialogue is tighter:** every stage gets one pointed line; the logbook
  itself foreshadows the seized crank ("she has been seizing in the damp").
- **Feedback:** pulsing gold glints with halos over every usable hotspot,
  hover labels, pointer cursor, click ripples, golden motes rising when the
  lamp burns, crank-wheel spin, nine synthesized WebAudio effects with a
  mute toggle.
- **Set dressing:** framed "THE NORTH LIGHT" plaque, a shelf of oil jars,
  coiled spare wick, rug, desk with candle, quill and inkwell.

## How it was verified

- **Full playthrough with real mouse clicks** (Playwright/Chromium,
  `test-play.py`): **30/30 checks pass** — intro dialogue, all three
  blocked paths answer with a nudge, hover label + pointer cursor, logbook
  open/close, key collected, cabinet unlock, oil collected, lamp oiled,
  crank seized → oil the spindle → turn → win banner + safe ship label,
  satchel still holds both items, no page/console errors on the playthrough
  or any shot page, all three screenshots 1280x720 and under 256 KiB.
- **Screenshots inspected by eye** (all three, full size, 4 polish rounds):
  round 1 caught a fatal TDZ bug — `syncUi()` ran before `KEY_ICON` was
  initialized on `?shot=` pages, so the canvas was blank; round 2 fixed the
  staged dialogue staying on the intro line, the plaque text overflowing its
  frame, and made the hotspot glints bigger; round 3 fixed Bram's pointing
  arm crossing his face and added the oil-jar shelf. Final frames: cover
  shows the painted lamp room, Bram wiping his brow, the dialogue line,
  the satchel with Brass Key + Oil Can, and five gold-glowing hotspots;
  start shows the opening state with two empty satchel slots; win shows the
  lamp burning gold, the beam to the right window, the "THE LIGHT IS BACK!"
  banner, and Bram pointing at the lamp.
- **Grading rehearsal**: `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0 and
  writes a 501,442-byte `dossier.json` (8 source files, 54,844 bytes).
- **Determinism**: two runs produce byte-identical `dossier.json`
  (SHA-256 `edd36640…d4b`).
- **No network**: grep over `game/` finds no `http(s)://` references; all
  loads are relative files under `game/` (plus one `data:,` favicon).
- **Gate limits**: game/ is 8 files / 54,844 bytes (cap 993 files / 48 MiB);
  index.html is 9,318 bytes (cap 1 MiB); screenshots are 1280x720 JPEGs,
  98–122 KiB each (cap 256 KiB, long side ≤ 1280, short side ≥ 480).
- **Self-written**: all game code (~1,500 lines) and `main.ts` were written
  fresh in this session; the only copied files are the kit's
  `vendor/makefun-game.ts` (unchanged, vendored) and the MIT `LICENSE`.
  The v1 `game/` source was never read; only its BUILD-REPORT.md and three
  screenshots were used as reference.

## Known limitations / notes

- Sounds are synthesized WebAudio (no files) and start on first user gesture
  per browser autoplay policy; a mute toggle sits at the dialogue bar's edge.
- The ship never sinks you: the top-bar gauge is urgency, not a fail timer.
- Screenshots are staged through the game's own `?shot=` states, which drive
  the real puzzle actions forward from a fresh state at a frozen time, so
  each frame is deterministic and exactly what a player sees after those
  clicks.
- `.venv/` (Playwright, for `test-play.py`) and `out/` are git-ignored and
  must not be committed to the entry repository.
- Round 1 cutoff is 2026-12-07T02:00:00Z (Dec 7 10:00 CST). The entry is
  submittable now.
