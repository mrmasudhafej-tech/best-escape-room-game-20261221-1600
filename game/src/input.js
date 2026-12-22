// input.js — mouse and keyboard, translated into puzzle actions.
// Clicks land on hotspots, panel keys, inventory slots or the hint button;
// keys type on the keypad, turn the dial rings, ask for a hint, restart.

import { ensureAudio, playSound } from "./audio.js";
import {
  DIAL_RING_ROWS,
  HINT_BUTTON,
  INVENTORY_SLOTS,
  KEYPAD_KEYS,
  PANEL_CLOSE,
  hit,
  hotspotAt,
} from "./layout.js";
import {
  examineBooks,
  examineClock,
  examineDrawer,
  examineGlass,
  examineLamp,
  examinePainting,
  examinePlant,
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
} from "./puzzles.js";

const HOTSPOT_ACTIONS = {
  rug: examineRug,
  vent: examineVent,
  drawer: examineDrawer,
  painting: examinePainting,
  glass: examineGlass,
  clock: examineClock,
  books: examineBooks,
  plant: examinePlant,
  lamp: examineLamp,
  chain: tryChainLock,
  keypad: openKeypad,
  dial: openDial,
  door: tryDoor,
  window: (game) => {
    game.fruitlessClicks += 1;
    return { ok: false, sound: "soft", message: "Moonlight, rooftops, one lit window far away. The glass is thick and the drop is real." };
  },
};

export function applyResult(game, outcome) {
  if (!outcome) return;
  if (outcome.message) game.message = outcome.message;
  if (outcome.sound) playSound(outcome.sound);
}

export function handleClick(game, x, y, restart) {
  ensureAudio();
  game.clicks += 1;

  if (hit(HINT_BUTTON, x, y)) {
    applyResult(game, nextHint(game));
    return;
  }
  // Inventory slots work even with a panel open (oil the dial from there).
  for (let i = 0; i < INVENTORY_SLOTS.length; i += 1) {
    const slot = INVENTORY_SLOTS[i];
    if (hit({ x: slot.x, y: slot.y + 8, w: slot.w, h: slot.h - 8 }, x, y)) {
      const itemId = game.inventory[i];
      if (itemId) applyResult(game, selectInventoryItem(game, itemId));
      return;
    }
  }
  if (game.flags.escaped) {
    applyResult(game, { ok: true, sound: "soft", message: "Dawn, and the street below. Press R to be locked in again." });
    return;
  }
  if (game.panel) {
    handlePanelClick(game, x, y);
    return;
  }
  const spot = hotspotAt(x, y);
  if (!spot) {
    game.fruitlessClicks += 1;
    applyResult(game, { ok: false, sound: "soft", message: "Wallpaper, lamplight, dust. The room's secrets wear labels if you look closely." });
    return;
  }
  const action = HOTSPOT_ACTIONS[spot.id];
  if (action) applyResult(game, action(game));
}

function handlePanelClick(game, x, y) {
  if (hit(PANEL_CLOSE, x, y)) {
    game.panel = null;
    applyResult(game, { ok: true, sound: "click", message: "Back to the room." });
    return;
  }
  if (game.panel === "keypad") {
    const key = KEYPAD_KEYS.find((k) => hit(k, x, y));
    if (key) {
      applyResult(game, pressKeypadDigit(game, key.key));
      return;
    }
  }
  if (game.panel === "dial") {
    const row = DIAL_RING_ROWS.find((r) => hit(r, x, y));
    if (row) {
      applyResult(game, rotateDialRing(game, row.ring));
      return;
    }
  }
  // Clicking outside the card steps back from any close-up.
  if (x < 330 || x > 950 || y < 86 || y > 586) {
    game.panel = null;
    applyResult(game, { ok: true, sound: "click", message: "Back to the room." });
  }
}

export function handleKey(game, event, restart) {
  const key = event.key;
  if (key === "r" || key === "R") {
    restart();
    return;
  }
  if (key === "h" || key === "H") {
    ensureAudio();
    applyResult(game, nextHint(game));
    return;
  }
  if (key === "Escape") {
    if (game.panel) {
      game.panel = null;
      applyResult(game, { ok: true, sound: "click", message: "Back to the room." });
    }
    return;
  }
  if (game.panel === "keypad") {
    ensureAudio();
    if (/^[0-9]$/.test(key)) applyResult(game, pressKeypadDigit(game, key));
    else if (key === "Backspace") applyResult(game, pressKeypadDigit(game, "clear"));
    else if (key === "Enter") applyResult(game, pressKeypadDigit(game, "enter"));
    return;
  }
  if (game.panel === "dial" && ["1", "2", "3"].includes(key)) {
    ensureAudio();
    applyResult(game, rotateDialRing(game, Number(key) - 1));
  }
}

// What the cursor is over, for hover glow and labels.
export function hoverAt(game, x, y) {
  const view = { hoverId: null, hoverLabel: null, hoverKey: null, hoverRing: null };
  if (game.panel === "keypad") {
    const key = KEYPAD_KEYS.find((k) => hit(k, x, y));
    if (key) view.hoverKey = key.key;
    return view;
  }
  if (game.panel === "dial") {
    const row = DIAL_RING_ROWS.find((r) => hit(r, x, y));
    if (row) view.hoverRing = row.ring;
    return view;
  }
  if (game.panel) return view;
  const spot = hotspotAt(x, y);
  if (spot) {
    view.hoverId = spot.id;
    view.hoverLabel = spot.label;
  }
  return view;
}
