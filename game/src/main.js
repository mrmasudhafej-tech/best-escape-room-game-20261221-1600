// main.js — boot, the render loop, and screenshot staging.
// The room is one canvas; time only drives lamplight, dust and the door
// swing, never the puzzle state, so every frame is the player's doing.

import { drawHud } from "./paint-hud.js";
import { drawPanel } from "./paint-panels.js";
import { drawRoom } from "./paint-room.js";
import { handleClick, handleKey, hoverAt } from "./input.js";
import { createGame, giveItem } from "./state.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");

let game = createGame(performance.now());
const mouse = { x: -100, y: -100 };
let hover = { hoverId: null, hoverLabel: null, hoverKey: null, hoverRing: null };

function restart() {
  game = createGame(performance.now());
  stageShotIfAsked();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  mouse.x = point.x;
  mouse.y = point.y;
  hover = hoverAt(game, point.x, point.y);
  canvas.style.cursor = hover.hoverId || hover.hoverKey || hover.hoverRing ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  handleClick(game, point.x, point.y, restart);
  hover = hoverAt(game, point.x, point.y);
});

window.addEventListener("keydown", (event) => {
  if (["Backspace", "Enter", " "].includes(event.key)) event.preventDefault();
  handleKey(game, event, restart);
});

// Screenshot staging (?shot=cover|keypad|dial|escape): the same state the
// player would reach by playing, set directly so the maker's screenshots
// are real renders of real moments. Normal play never passes ?shot.
function stageShotIfAsked() {
  const shot = new URLSearchParams(window.location.search).get("shot");
  if (!shot) return;
  game.flags.rugLifted = true;
  game.flags.ventOpen = true;
  game.flags.drawerOpen = true;
  giveItem(game, "screwdriver");
  giveItem(game, "brassKey");
  giveItem(game, "oilCan");
  giveItem(game, "tornNote");
  game.elapsedMs = 75400;
  game.clicks = 17;
  if (shot === "cover") {
    game.locks.chain = true;
    game.message = "The chain is down. Two locks to go: the keypad wants four counted flashes, the dial wants the glass read aloud.";
  } else if (shot === "keypad") {
    game.locks.chain = true;
    game.panel = "keypad";
    game.keypadEntry = "417";
    game.message = "Four, one, seven… the lighthouse flashes, counted off the painting. One digit to go.";
  } else if (shot === "dial") {
    game.locks.chain = true;
    game.locks.keypad = true;
    game.flags.dialOiled = true;
    game.dialRings = ["moon", "comet", "star"];
    game.panel = "dial";
    game.message = "Moon over comet, as the glass reads. The bottom ring still wants the sun.";
  } else if (shot === "painting") {
    game.panel = "painting";
    game.message = "The flashes hang in groups over the harbour. Count each group.";
  } else if (shot === "escape") {
    game.locks.chain = true;
    game.locks.keypad = true;
    game.locks.dial = true;
    game.flags.dialOiled = true;
    game.dialRings = ["moon", "comet", "sun"];
    game.flags.escaped = true;
    game.doorSwing = 1;
    game.elapsedMs = 163000;
    game.clicks = 34;
    game.message = "The door swings wide on a grey-gold dawn. Eleven minutes to midnight — and you beat the clock.";
  }
}

stageShotIfAsked();

let lastFrame = performance.now();
function frame(now) {
  const delta = Math.min(100, now - lastFrame);
  lastFrame = now;
  if (!game.flags.escaped) game.elapsedMs += delta;
  if (game.flags.escaped && game.doorSwing < 1) {
    game.doorSwing = Math.min(1, game.doorSwing + delta / 1400);
  }
  const view = { t: now / 1000, mouse, ...hover };
  drawRoom(ctx, game, view);
  drawPanel(ctx, game, view);
  drawHud(ctx, game, view);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
