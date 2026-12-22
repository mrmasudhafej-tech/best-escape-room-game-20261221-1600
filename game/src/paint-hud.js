// paint-hud.js — the frame around the room: title and the three-lock
// checklist up top; the message line and the inventory of found things
// along the bottom. Item icons are drawn, never loaded.

import { HINT_BUTTON, INVENTORY_SLOTS, MESSAGE_BOX } from "./layout.js";
import { PALETTE, fillRound, roundRect } from "./paint-room.js";
import { ITEMS, LOCK_LABELS, LOCK_ORDER, formatClock, hintUnlocked, openLockCount } from "./state.js";

function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 44;
  ctx.scale(s, s);
  ctx.lineCap = "round";
  if (itemId === "screwdriver") {
    ctx.rotate(-0.7);
    ctx.fillStyle = "#9c3d47";
    fillRound(ctx, -7, -4, 26, 9, 4, "#9c3d47");
    ctx.fillStyle = "#c9ccd6";
    ctx.fillRect(19, -2.4, 20, 4.8);
    ctx.fillRect(39, -4, 5, 8);
  } else if (itemId === "brassKey") {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-13, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 9);
    ctx.moveTo(23, 0);
    ctx.lineTo(23, 12);
    ctx.stroke();
  } else if (itemId === "oilCan") {
    ctx.fillStyle = "#2e6f6a";
    ctx.beginPath();
    ctx.moveTo(-13, 18);
    ctx.lineTo(-9, -8);
    ctx.lineTo(9, -8);
    ctx.lineTo(13, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.quadraticCurveTo(16, -20, 24, -24);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-5, -15, 10, 7);
    ctx.fillStyle = "rgba(255,233,168,0.9)";
    ctx.beginPath();
    ctx.arc(25, -17, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === "tornNote") {
    ctx.rotate(-0.08);
    ctx.fillStyle = "#e9dfc6";
    ctx.beginPath();
    ctx.moveTo(-16, -19);
    ctx.lineTo(10, -19);
    ctx.lineTo(17, -8);
    ctx.lineTo(13, 2);
    ctx.lineTo(18, 12);
    ctx.lineTo(12, 19);
    ctx.lineTo(-16, 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(58,44,28,0.75)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-11, -11 + i * 8);
      ctx.lineTo(8 - (i % 2) * 5, -11 + i * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawLockChecklist(ctx, game) {
  let x = 452;
  ctx.textBaseline = "middle";
  for (const id of LOCK_ORDER) {
    const open = game.locks[id];
    const w = id === "chain" ? 168 : id === "keypad" ? 150 : 146;
    fillRound(ctx, x, 10, w, 34, 17, open ? "#1e4d3a" : "#232a45");
    ctx.strokeStyle = open ? "#7fe6b0" : "rgba(216,178,106,0.55)";
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, 10, w, 34, 17);
    ctx.stroke();
    ctx.fillStyle = open ? "#7fe6b0" : PALETTE.brass;
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(open ? "✓" : "✕", x + 13, 28);
    ctx.fillStyle = open ? "#d8f5e4" : PALETTE.cream;
    ctx.font = "16.5px Georgia, serif";
    ctx.fillText(LOCK_LABELS[id], x + 34, 28);
    x += w + 12;
  }
  return x;
}

export function drawHud(ctx, game, view) {
  // Top bar.
  const top = ctx.createLinearGradient(0, 0, 0, 54);
  top.addColorStop(0, "#1a2036");
  top.addColorStop(1, "#11162a");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 53, 1280, 1.6);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("Eleven Minutes to Midnight", 18, 21);
  ctx.fillStyle = "#b9ac8c";
  ctx.font = "italic 14.5px Georgia, serif";
  ctx.fillText("an escape room in one frame — click what catches your eye", 18, 42);
  drawLockChecklist(ctx, game);

  // Timer and hint button.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(`⏱ ${formatClock(game.elapsedMs)}`, 1122, 28);
  const hintReady = hintUnlocked(game) && !game.flags.escaped;
  fillRound(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 17,
    hintReady ? "#8a5a24" : "#232a45");
  ctx.strokeStyle = hintReady ? PALETTE.brassBright : "rgba(185,172,140,0.4)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 17);
  ctx.stroke();
  ctx.fillStyle = hintReady ? "#fff3c4" : "#8d8271";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(hintReady ? "💡 Hint (H)" : "Hint locked", HINT_BUTTON.x + HINT_BUTTON.w / 2, 28);

  // Bottom bar.
  const bottom = ctx.createLinearGradient(0, 598, 0, 720);
  bottom.addColorStop(0, "#161c31");
  bottom.addColorStop(1, "#0d1120");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 598, 1280, 122);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 598, 1280, 1.6);

  // Message box, word-wrapped.
  fillRound(ctx, MESSAGE_BOX.x, MESSAGE_BOX.y, MESSAGE_BOX.w, MESSAGE_BOX.h, 10, "rgba(240,228,195,0.06)");
  ctx.strokeStyle = "rgba(216,178,106,0.35)";
  ctx.lineWidth = 1.4;
  roundRect(ctx, MESSAGE_BOX.x, MESSAGE_BOX.y, MESSAGE_BOX.w, MESSAGE_BOX.h, 10);
  ctx.stroke();
  ctx.fillStyle = "#f0e4c3";
  ctx.font = "18.5px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  wrapText(ctx, game.message, MESSAGE_BOX.x + 16, MESSAGE_BOX.y + 12, MESSAGE_BOX.w - 32, 24, 3);

  // Inventory: four slots, filled as things are found.
  ctx.fillStyle = "#b9ac8c";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("INVENTORY — click an item to hold it", 652, 604 - 2);
  INVENTORY_SLOTS.forEach((slot, i) => {
    const itemId = game.inventory[i];
    const selected = itemId && game.selectedItem === itemId;
    fillRound(ctx, slot.x, slot.y + 8, slot.w, slot.h - 8, 10,
      selected ? "#4a3a1c" : itemId ? "#232a45" : "rgba(35,42,69,0.45)");
    ctx.strokeStyle = selected ? PALETTE.brassBright : itemId ? "rgba(216,178,106,0.6)" : "rgba(185,172,140,0.25)";
    ctx.lineWidth = selected ? 2.6 : 1.5;
    roundRect(ctx, slot.x, slot.y + 8, slot.w, slot.h - 8, 10);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, slot.x + slot.w / 2, slot.y + 36, 50);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = "bold 16.5px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ITEMS[itemId].name, slot.x + slot.w / 2, slot.y + 72);
      ctx.textAlign = "left";
      if (selected) {
        ctx.fillStyle = PALETTE.brassBright;
        ctx.font = "italic bold 13px Georgia, serif";
        ctx.textAlign = "right";
        ctx.fillText("in hand", slot.x + slot.w - 10, slot.y + 22);
        ctx.textAlign = "left";
      }
    } else {
      ctx.fillStyle = "rgba(185,172,140,0.4)";
      ctx.font = "italic 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("· empty ·", slot.x + slot.w / 2, slot.y + 52);
      ctx.textAlign = "left";
    }
  });

  // Hover label, following the cursor.
  if (view.hoverLabel && !game.panel && !game.flags.escaped) {
    ctx.font = "bold 16px Georgia, serif";
    const w = ctx.measureText(view.hoverLabel).width + 24;
    const lx = Math.min(1272 - w, Math.max(8, view.mouse.x + 16));
    const ly = Math.max(62, view.mouse.y - 40);
    fillRound(ctx, lx, ly, w, 30, 15, "rgba(13,17,32,0.92)");
    ctx.strokeStyle = "rgba(242,212,146,0.8)";
    ctx.lineWidth = 1.4;
    roundRect(ctx, lx, ly, w, 30, 15);
    ctx.stroke();
    ctx.fillStyle = "#fff3c4";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(view.hoverLabel, lx + w / 2, ly + 16);
  }

  if (game.flags.escaped) drawEscapeBanner(ctx, game);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
}

function drawEscapeBanner(ctx, game) {
  const open = openLockCount(game);
  ctx.fillStyle = "rgba(10,10,22,0.45)";
  ctx.fillRect(0, 54, 1280, 544);
  fillRound(ctx, 340, 150, 600, 300, 18, "rgba(20,24,44,0.94)");
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.4;
  roundRect(ctx, 340, 150, 600, 300, 18);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("You escaped.", 640, 212);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = "20px Georgia, serif";
  ctx.fillText("Chain, keypad and dial — all three locks, read from the room itself.", 640, 262);
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "#b9ac8c";
  ctx.fillText(`Time ${formatClock(game.elapsedMs)}   ·   Clicks ${game.clicks}   ·   Locks ${open}/3`, 640, 306);
  const rank = game.elapsedMs < 180000 ? "Clockmaker's heir" : game.elapsedMs < 360000 ? "Harbour-light counter" : "Dawn wanderer";
  ctx.fillStyle = "#7fe6b0";
  ctx.font = "italic bold 22px Georgia, serif";
  ctx.fillText(rank, 640, 348);
  ctx.fillStyle = "#b9ac8c";
  ctx.font = "16.5px Georgia, serif";
  ctx.fillText("Press R to be locked in again.", 640, 398);
}
