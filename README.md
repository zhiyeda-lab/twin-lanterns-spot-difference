# Twin Lanterns 双灯夜市 — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zhiyeda-lab/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zhiyeda-lab/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two lantern-lit pictures, almost the same. **Spot every difference** before
the lanterns burn down.

![Night Market — 3 found, 4 left](screenshots/1-night-market.jpg)

## The game

Three hand-drawn night scenes, each shown twice side by side — **ORIGINAL**
and **ALTERED** — with differences hidden in plain sight: a lantern that
changed colour, a cat that vanished from an awning, a price tag that quietly
went up.

| Level | Scene | Differences | Time |
| --- | --- | ---: | ---: |
| 1 | 🏮 Night Market 双灯夜市 | 7 | 2:30 |
| 2 | ⛵ Harbor Dusk 渔港黄昏 | 8 | 2:50 |
| 3 | 🎆 Temple Fair 山顶庙会 | 9 | 3:10 |

- **Click** a difference in either picture — both sides get ringed in gold,
  with a burst of sparks and a chime that climbs with your combo.
- **Chain finds** within 8 seconds for combo points (🔥 x2, x3, …).
- **Wrong clicks** cost 5 seconds and break the combo.
- **💡 Hints** (3 per level, −150 points) pulse a dashed ring around a
  difference still hiding.
- The big counter up top always shows **how many are left**, and the pips
  below track your progress through the scene.
- Clear a level for a star rating (★★★) and a time bonus; clear all three
  for the festival finale.

### Controls

- **Mouse / touch** — click a difference, buttons, level tabs
- **Arrow keys / WASD** — move the keyboard reticle, **Tab** mirrors it into
  the other picture, **Enter** confirms the spot
- **H** hint · **R** restart · **P / Esc** pause · **M** sound · **1–3** level

## Run it

No build step, no dependencies, no network. Either open the file directly:

```sh
open game/index.html        # file:// works
```

or serve it:

```sh
node serve.ts               # http://localhost:8080
```

Hand-in program (copies `game/` + `screenshots/` out and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it's made

Everything is original and generated in code — no image or audio assets:

- `game/src/scenes.js` — the three scenes painted with Canvas 2D: layered
  silhouettes, striped awnings, string lights, steam, crowd, harbour water
  and temple roofs. Both pictures come from the same drawing code; the
  altered one flips exactly the listed differences.
- `game/src/levels.js` — level and difference definitions (position, radius,
  label) shared by the scenes and the click logic.
- `game/src/main.js` — game state, screens (title / play / pause / clear /
  time-up), input, timer, combo scoring and screenshot staging
  (`?shot=cover|harbor|temple|clear`).
- `game/src/hud.js` — stage layout, header with the remaining counter,
  footer buttons and progress pips, found markers and hint rings.
- `game/src/effects.js` — particle bursts, expanding rings, floating score
  text and clear confetti.
- `game/src/audio.js` — every sound synthesized with WebAudio: found chimes
  that rise with the combo, wrong thud, hint arpeggio, clear fanfare.
- `main.ts` — Node 22 hand-in using `vendor/makefun-game.ts` (the kit's
  dossier library, unchanged).
- `screenshots/` — real renders of the game at 1280×720, one per scene plus
  the level-clear screen.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mph8d9k7&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
