[![make.fun — best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Andy74453533/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Andy74453533/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Last Watch

A one-room lighthouse escape game, built for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600).

You are the relief keeper. A storm has shut you in the stone cabin, the iron
door is held by two bolts, and across the yard the tower stands dark. It must
be lit by dawn. Everything you need is in this one room — including every
clue, hidden in plain sight.

## The three locks

1. **The desk drawer** — locked, with a note pinned above it. The keeper
   keeps the little key somewhere warm.
2. **The strongbox** — hauled up the dumbwaiter shaft on a winch, opened by
   three brass dials. The number is written on the wall, if you know which
   line of the tide chart to read.
3. **The iron door** — two bolts: a keypad that only wakes once the cabin
   has power again, and a heavy iron key. The keypad code is carved over
   the door itself — but not in the order you'd first try.

The room answers itself in order: note → teapot → drawer → logbook → winch →
strongbox → fuse → keypad → key → dawn.

## How to play

- **Click** objects to search and read them; hovering names what you're
  looking at.
- **Click a found item** in the inventory bar to take it in hand, then click
  where to use it. Keys `1`–`6` also select items.
- **Keypad**: click the keys or type digits, `Enter` to try, `Backspace` to
  clear.
- **Dials**: click ▲▼, use the mouse wheel over a dial, or press `1`–`3`
  (`Shift` turns down).
- **Hint** (`H`): only wakes once you've stalled for a while — the room
  teaches first. `Esc` closes a close-up.
- Sound is synthesised live (rain, ratchets, bolts, thunder); the Sound
  button mutes it.

## Run it

Static files, no build step, no network. Serve `game/` with anything, or:

```sh
node serve.ts        # http://localhost:8080
```

Screenshot scenes of the real game: `?shot=cover`, `?shot=dial`,
`?shot=keypad`, `?shot=escape`.

## Structure

- `game/index.html` — the page; everything else is ES modules under
  `game/src/`, one job per file:
  - `state.js` — game state, item catalogue, hint ladder
  - `puzzles.js` — the lock chain and every click's consequence
  - `hotspots.js` — where everything clickable lives in the one frame
  - `room-render.js` — stone walls, storm porthole, swinging lamp, light
  - `props-render.js` — stove, desk, winch, strongbox, fuse box, keypad, door
  - `panels.js` — close-ups: note, tide chart, logbook, clock, keypad, dials
  - `inventory.js` — inventory bar, narration line, top bar
  - `audio.js` — procedural WebAudio sounds, no audio files
  - `draw-util.js` — palette and canvas helpers
  - `shots.js` — `?shot=` staging for the screenshots
  - `main.js` — frame loop, mouse/keyboard input, lightning
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (cover first).
- `shots.json` — which scene each screenshot was taken from.

## License

MIT — see [LICENSE](LICENSE).
