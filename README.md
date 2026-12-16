# The Tide Ledger

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/prosky1/best-spot-the-difference-game-20261216-0400-entry-v2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/prosky1/best-spot-the-difference-game-20261216-0400-entry-v2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Twin harbour charts, one tide apart. Two drawings of the same harbour
disagree in twelve places — spot every difference, work the brass tide
gauge to surface entries that only exist at low or high water, read the
ledger's kinds of change, and accuse the current keeper whose habit
dominates the chart.

## The game

- **8 harbours × 3 charts = 24 charts, 288 registered differences**
  (dusk, aurora night, dawn, storm, festival, frozen, tropics, fog),
  plus a date-seeded **daily chart** (same harbour for everyone, endless)
  and a 90-second **Rush Tide** mode.
- **The tide gauge is the mechanic**: drag it (or Q/E) and the sea rises
  or falls in both charts at once. Boats and buoys ride the surface;
  starfish and a drowned anchor only show at low water, floating
  lanterns and a drifting crate only at high water.
- **Six current keepers**, each with a habit — sliding things sideways,
  making them vanish, adding new ones, turning them askew, changing how
  many there are, repainting colours and reflections. One habit
  dominates each chart (~7 of 12); the found-log narrates every entry
  ("barrels by the crane: 4 → 3") and the keeper strip tallies the
  evidence live. Accuse correctly for +500.
- **Fair by construction**: a validator in `game/src/charts/fairness.js`
  audits all 24 charts at boot — every difference registered with
  position, click radius, kind and narration, spaced and clickable.
  Hints narrow the search (a shrinking ring, −15s) instead of pointing.
- Hold **SPACE** to blink-compare, hover for a synchronised twin loupe,
  WASD/arrows + Enter for a keyboard crosshair, wrong clicks −5s,
  streak scoring, stars, campaign progress in localStorage, and
  synthesised WebAudio harbour sound. No network, no build step:
  open `game/index.html` in desktop Chrome and play.

## Layout

`game/src/` is split by job — `charts/` (generation, narration,
fairness), `paint/` (sky, sea, buildings, boats, props), `tide/`
(gauge and rules), `keepers/` (deduction, strip, accusation), `ui/`
(HUD, ledger log, markers, loupe, atlas, win), `rules/` (scoring,
click judging, modes), `core/` and `data/`.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the kit's vendored
`vendor/makefun-game.ts`, unchanged.

MIT licensed. All art is procedural canvas painting; all sound is
synthesised; names, harbours and keepers are original.
