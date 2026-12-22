// puzzles.js — every rule of the room: what each hotspot does, how the
// three locks open, and what the hint says when the player stalls.
// Each action returns { ok, sound, message } and mutates the game state;
// input.js plays the sound and paint-hud.js shows the message.

import {
  DIAL_SOLUTION,
  DIAL_SYMBOLS,
  ITEMS,
  KEYPAD_CODE,
  allLocksOpen,
  giveItem,
  hasItem,
  hintUnlocked,
  markProgress,
} from "./state.js";

function result(ok, sound, message) {
  return { ok, sound, message };
}

function progress(game, sound, message) {
  markProgress(game);
  return result(true, sound, message);
}

function stall(game, sound, message) {
  game.fruitlessClicks += 1;
  return result(false, sound, message);
}

export function examineRug(game) {
  if (!game.flags.rugLifted) {
    game.flags.rugLifted = true;
    giveItem(game, "screwdriver");
    return progress(game, "pickup", "Under the rug's curled corner: a screwdriver, hidden where anyone tidying would find it. Taken.");
  }
  return stall(game, "soft", "The rug's pattern is a ring of moons, comets and suns — the same three shapes as the glass over the door.");
}

export function examineVent(game) {
  if (game.flags.ventOpen) {
    return stall(game, "soft", "The vent is empty now, except for dust and the smell of warm brass.");
  }
  if (!hasItem(game, "screwdriver")) {
    return stall(game, "rattle", "A brass vent, screwed shut. The screws are flat-head, and your fingernails are not.");
  }
  game.flags.ventOpen = true;
  giveItem(game, "brassKey");
  return progress(game, "screws", "Four screws sigh out. Behind the vent grille, on a bed of dust: a heavy brass key. Taken.");
}

export function examineDrawer(game) {
  if (!game.flags.drawerOpen) {
    game.flags.drawerOpen = true;
    giveItem(game, "tornNote");
    giveItem(game, "oilCan");
    return progress(game, "drawer", "The desk drawer sticks, then gives: a torn note and a clockmaker's oil can. Both taken — click the note in your inventory to read it.");
  }
  return stall(game, "soft", "Pencils, gear blanks, a stopped pocket watch. Nothing else that opens anything.");
}

export function examinePainting(game) {
  game.flags.paintingSeen = true;
  game.panel = "painting";
  return result(true, "soft", "The painting: a lighthouse over a black harbour, its flashes grouped in the paint.");
}

export function examineGlass(game) {
  game.flags.glassSeen = true;
  game.panel = "glass";
  return result(true, "soft", "Stained glass over the door, lit from the hall: three shapes in a row.");
}

export function examineClock(game) {
  game.panel = "clock";
  return result(true, "tick", "The wall clock stopped at eleven forty-nine. Its second hand trembles but never falls.");
}

export function examineBooks(game) {
  return stall(game, "soft", "Star atlases and tide tables. One spine is lettered in gold: COUNT WHAT FLASHES.");
}

export function examinePlant(game) {
  return stall(game, "soft", "A fern, thriving on neglect. The soil is dry; no key buried here.");
}

export function examineLamp(game) {
  return stall(game, "click", "The lamp clicks off and on. In the dark second, the painting's flashes seem to hang in the air.");
}

export function tryChainLock(game) {
  if (game.locks.chain) return stall(game, "soft", "The chain hangs loose. One lock down.");
  if (!hasItem(game, "brassKey")) {
    return stall(game, "rattle", "A padlock on a chain, with a keyhole cut like a tiny skyline. You need its key.");
  }
  if (game.selectedItem !== "brassKey") {
    return stall(game, "rattle", "The padlock wants the brass key — select it in your inventory first, then click the lock.");
  }
  game.locks.chain = true;
  game.selectedItem = null;
  game.flashUntil = game.elapsedMs + 700;
  return progress(game, "unlock", "The brass key turns like it remembers the way. The chain slithers to the floor. Lock one of three, open.");
}

export function openKeypad(game) {
  if (game.locks.keypad) return stall(game, "soft", "The keypad bolt is drawn back, its little lamp green.");
  game.panel = "keypad";
  return result(true, "beep", "A four-digit keypad. Somewhere in this room, four numbers are hiding in plain sight.");
}

export function pressKeypadDigit(game, digit) {
  if (game.locks.keypad) return result(false, "soft", "Already open.");
  if (digit === "clear") {
    game.keypadEntry = "";
    return result(true, "beep", "Cleared.");
  }
  if (digit === "enter") return submitKeypad(game);
  if (game.keypadEntry.length >= 4) return result(false, "buzz", "Four digits only. Press enter, or clear.");
  game.keypadEntry += digit;
  if (game.keypadEntry.length === 4) return submitKeypad(game);
  return result(true, "beep", `Keypad: ${game.keypadEntry}${"·".repeat(4 - game.keypadEntry.length)}`);
}

export function submitKeypad(game) {
  if (game.keypadEntry === KEYPAD_CODE) {
    game.locks.keypad = true;
    game.panel = null;
    game.flashUntil = game.elapsedMs + 700;
    return progress(game, "unlock", "Four-one-seven-two — the lighthouse flashes, counted. The bolt snaps back. Lock two of three, open.");
  }
  game.keypadEntry = "";
  game.shakeUntil = game.elapsedMs + 450;
  game.fruitlessClicks += 1;
  return result(false, "buzz", "A flat buzz. The keypad forgets the numbers. Count what flashes, not what ticks.");
}

export function openDial(game) {
  if (game.locks.dial) return stall(game, "soft", "The symbol dial rests open, moon over comet over sun.");
  game.panel = "dial";
  if (!game.flags.dialOiled) {
    return result(true, "rattle", "Three symbol rings, rusted stiff. They will not turn dry — clock oil would free them.");
  }
  return result(true, "click", "The rings turn sweetly now. Set them as the glass over the door reads.");
}

export function rotateDialRing(game, ringIndex) {
  if (game.locks.dial) return result(false, "soft", "Already open.");
  if (!game.flags.dialOiled) {
    if (hasItem(game, "oilCan") && game.selectedItem === "oilCan") return oilDial(game);
    game.shakeUntil = game.elapsedMs + 350;
    game.fruitlessClicks += 1;
    return result(false, "rattle", "The ring grinds and refuses. Rust. It needs oil before it needs answers.");
  }
  const current = DIAL_SYMBOLS.indexOf(game.dialRings[ringIndex]);
  game.dialRings[ringIndex] = DIAL_SYMBOLS[(current + 1) % DIAL_SYMBOLS.length];
  if (game.dialRings.every((symbol, i) => symbol === DIAL_SOLUTION[i])) {
    game.locks.dial = true;
    game.panel = null;
    game.flashUntil = game.elapsedMs + 900;
    return progress(game, "unlock", "Moon, comet, sun — the glass over the door, read aloud in brass. The last bolt draws back.");
  }
  return result(true, "ratchet", `The ring clicks to ${game.dialRings[ringIndex]}.`);
}

export function oilDial(game) {
  if (game.flags.dialOiled) return stall(game, "soft", "The rings already turn sweetly.");
  if (!hasItem(game, "oilCan")) return stall(game, "rattle", "You have nothing to oil it with. A clockmaker keeps oil near the desk.");
  game.flags.dialOiled = true;
  game.selectedItem = null;
  return progress(game, "oil", "One drop per ring. The rust lets go with a smell of almonds and old summers. Now the rings will turn.");
}

export function tryDoor(game) {
  if (game.flags.escaped) return result(true, "soft", "Dawn, and the street below. You are out.");
  if (!allLocksOpen(game)) {
    const shut = ["chain", "keypad", "dial"].filter((id) => !game.locks[id]);
    return stall(game, "rattle", `The door holds. Still shut: ${shut.join(", ")}.`);
  }
  game.flags.escaped = true;
  game.panel = null;
  return progress(game, "escape", "The door swings wide on a grey-gold dawn. Eleven minutes to midnight — and you beat the clock.");
}

export function selectInventoryItem(game, itemId) {
  if (!hasItem(game, itemId)) return result(false, "soft", "You do not have that.");
  if (itemId === "tornNote") {
    game.panel = "note";
    return result(true, "paper", ITEMS.tornNote.blurb);
  }
  game.selectedItem = game.selectedItem === itemId ? null : itemId;
  return result(true, "click", game.selectedItem ? `${ITEMS[itemId].name} in hand. ${ITEMS[itemId].blurb}` : `${ITEMS[itemId].name} put away.`);
}

// Contextual hints, gentlest first. Only reachable once hintUnlocked().
export function nextHint(game) {
  if (!hintUnlocked(game)) {
    return result(false, "soft", "No hint yet — the room believes in you. (Hints unlock after a stall.)");
  }
  const ladder = [];
  if (!hasItem(game, "screwdriver")) ladder.push("Something flat and useful is hiding under the rug's curled corner, bottom left.");
  else if (!game.flags.ventOpen) ladder.push("The brass vent by the floor is screwed shut. You are carrying exactly what opens it.");
  else if (!game.locks.chain) ladder.push("Select the brass key in your inventory, then click the chain padlock on the door.");
  if (!game.flags.drawerOpen) ladder.push("The desk drawer is not locked. What a clockmaker keeps in it frees rusty things.");
  if (!game.locks.keypad) {
    ladder.push("Read the torn note, then look at the lighthouse painting and count the flashes in each group.");
    ladder.push("The flashes group as four, one, seven, two. The keypad is listening.");
  }
  if (!game.locks.dial) {
    if (!game.flags.dialOiled) ladder.push("The symbol rings are rusted. Select the oil can, open the dial, and click a ring.");
    ladder.push("The stained glass over the door reads moon, comet, sun. Set the three rings to match, top to bottom.");
  }
  if (allLocksOpen(game) && !game.flags.escaped) ladder.push("All three locks are open. The door is only a door now — click it.");
  if (ladder.length === 0) return result(true, "soft", "You are already out. The dawn is the hint.");
  const hint = ladder[Math.min(game.hintTier, ladder.length - 1)];
  game.hintTier += 1;
  return result(true, "chime", `Hint: ${hint}`);
}
