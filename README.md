# best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mrmasudhafej-tech/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mrmasudhafej-tech/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Eleven Minutes to Midnight** — a complete escape room in a single frame. You are locked in a clockmaker-astronomer's study at 11:49, and the door wears three locks: a chain padlock, a four-digit keypad bolt, and a rusted three-ring symbol dial. Everything you need is hiding in plain sight — a screwdriver under the rug, a brass key behind the vent, oil and a torn note in the desk drawer, a lighthouse painting whose flashes count out the keypad code, and stained glass over the door that reads the dial's answer left to right. Point and click (keyboard works too: digits type, 1/2/3 turn rings, H asks for a hint once the room has stalled, R restarts). Synthesised WebAudio clicks, ratchets and clock ticks; no files loaded, no network, plain static files under `game/`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in (writes `out/game`, `out/screenshots`, `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests: `node --test tests/puzzles.test.mjs`

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
