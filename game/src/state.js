// state.js — the whole game state for Eleven Minutes to Midnight.
// Pure data plus small helpers; no drawing and no DOM live here, so the
// puzzle rules in puzzles.js can be unit-tested under plain Node.

export const ITEMS = {
  screwdriver: { name: "Screwdriver", blurb: "Flat head, worn smooth. It has opened a hundred clock cases." },
  brassKey: { name: "Brass key", blurb: "Heavy, warm from the vent. Teeth cut like a tiny skyline." },
  oilCan: { name: "Oil can", blurb: "Clock oil. One drop frees anything that has forgotten how to turn." },
  tornNote: { name: "Torn note", blurb: "“She counts the harbour flashes, never the seconds.”" },
};

export const LOCK_ORDER = ["chain", "keypad", "dial"];

export const LOCK_LABELS = {
  chain: "Chain padlock",
  keypad: "Keypad bolt",
  dial: "Symbol dial",
};

// The keypad code is the lighthouse flash count in the painting: 4, 1, 7, 2.
export const KEYPAD_CODE = "4172";

// The dial rings must read, top to bottom, as the stained glass over the
// door reads left to right: moon, comet, sun.
export const DIAL_SYMBOLS = ["moon", "comet", "sun", "star"];
export const DIAL_SOLUTION = ["moon", "comet", "sun"];
export const DIAL_START = ["star", "sun", "comet"];

export function createGame(nowMs = 0) {
  return {
    startedAt: nowMs,
    elapsedMs: 0,
    clicks: 0,
    fruitlessClicks: 0,
    inventory: [], // item ids, in the order found
    selectedItem: null,
    flags: {
      rugLifted: false,
      ventOpen: false,
      drawerOpen: false,
      paintingSeen: false,
      glassSeen: false,
      dialOiled: false,
      escaped: false,
    },
    locks: { chain: false, keypad: false, dial: false },
    keypadEntry: "",
    dialRings: [...DIAL_START],
    panel: null, // null | "keypad" | "dial" | "painting" | "note" | "glass" | "clock"
    message: "Eleven minutes to midnight. The door has three locks, and the room is keeping its secrets in plain sight.",
    hintTier: 0,
    lastProgressAt: 0,
    shakeUntil: 0,
    flashUntil: 0,
    doorSwing: 0, // 0 shut, 1 wide open (animated after escaping)
  };
}

export function hasItem(game, itemId) {
  return game.inventory.includes(itemId);
}

export function giveItem(game, itemId) {
  if (!hasItem(game, itemId)) game.inventory.push(itemId);
  return ITEMS[itemId];
}

export function openLockCount(game) {
  return LOCK_ORDER.filter((id) => game.locks[id]).length;
}

export function allLocksOpen(game) {
  return openLockCount(game) === LOCK_ORDER.length;
}

// A hint is offered only once the room has stalled: 45 quiet seconds or
// ten clicks that changed nothing, whichever comes first.
export function hintUnlocked(game) {
  const stalledMs = game.elapsedMs - game.lastProgressAt;
  return stalledMs >= 45000 || game.fruitlessClicks >= 10;
}

export function markProgress(game) {
  game.lastProgressAt = game.elapsedMs;
  game.fruitlessClicks = 0;
  game.hintTier = 0;
}

export function formatClock(elapsedMs) {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
