// puzzles.test.mjs — the full escape, played headlessly against the rules.
// Run: node --test tests/
import assert from "node:assert/strict";
import test from "node:test";

import {
  examineDrawer,
  examineRug,
  examineVent,
  nextHint,
  openDial,
  openKeypad,
  pressKeypadDigit,
  rotateDialRing,
  selectInventoryItem,
  tryChainLock,
  tryDoor,
} from "../game/src/puzzles.js";
import { allLocksOpen, createGame, hasItem, hintUnlocked } from "../game/src/state.js";

test("the whole room escapes in the intended order", () => {
  const game = createGame(0);
  assert.equal(tryDoor(game).ok, false, "door holds at the start");

  examineRug(game);
  assert.ok(hasItem(game, "screwdriver"));
  examineVent(game);
  assert.ok(hasItem(game, "brassKey"));
  examineDrawer(game);
  assert.ok(hasItem(game, "oilCan") && hasItem(game, "tornNote"));

  assert.equal(tryChainLock(game).ok, false, "key must be in hand first");
  selectInventoryItem(game, "brassKey");
  assert.equal(tryChainLock(game).ok, true);
  assert.equal(game.locks.chain, true);

  openKeypad(game);
  for (const digit of "417") pressKeypadDigit(game, digit);
  assert.equal(game.locks.keypad, false, "three digits do not open it");
  pressKeypadDigit(game, "2");
  assert.equal(game.locks.keypad, true, "4172 opens the keypad bolt");
  assert.equal(game.panel, null);

  openDial(game);
  assert.equal(rotateDialRing(game, 0).ok, false, "rusted rings refuse");
  selectInventoryItem(game, "oilCan");
  assert.equal(rotateDialRing(game, 0).ok, true, "oil frees the rings");
  assert.equal(game.flags.dialOiled, true);

  // Start star/sun/comet; solution moon/comet/sun.
  rotateDialRing(game, 0); // star -> moon
  rotateDialRing(game, 1); // sun -> star
  rotateDialRing(game, 1); // star -> moon
  rotateDialRing(game, 1); // moon -> comet
  rotateDialRing(game, 2); // comet -> sun
  assert.deepEqual(game.dialRings, ["moon", "comet", "sun"]);
  assert.equal(game.locks.dial, true);
  assert.ok(allLocksOpen(game));

  assert.equal(tryDoor(game).ok, true);
  assert.equal(game.flags.escaped, true);
});

test("a wrong keypad code buzzes and clears", () => {
  const game = createGame(0);
  openKeypad(game);
  for (const digit of "1149") pressKeypadDigit(game, digit);
  assert.equal(game.locks.keypad, false);
  assert.equal(game.keypadEntry, "");
});

test("hints stay locked until the room stalls, then point at the rug", () => {
  const game = createGame(0);
  assert.equal(hintUnlocked(game), false);
  assert.match(nextHint(game).message, /No hint yet/);
  game.elapsedMs = 46000;
  assert.equal(hintUnlocked(game), true);
  assert.match(nextHint(game).message, /rug/);
});

test("the vent refuses bare fingers and the drawer gives both items", () => {
  const game = createGame(0);
  assert.equal(examineVent(game).ok, false);
  examineDrawer(game);
  assert.deepEqual(game.inventory, ["tornNote", "oilCan"]);
  selectInventoryItem(game, "tornNote");
  assert.equal(game.panel, "note");
});
