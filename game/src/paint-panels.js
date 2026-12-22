// paint-panels.js — close-ups that rise over the room: the keypad you type
// on, the three symbol rings you turn, and the clues read up close (the
// lighthouse painting, the stained glass, the torn note, the clock).

import { DIAL_RING_ROWS, KEYPAD_DISPLAY, KEYPAD_KEYS, PANEL, PANEL_CLOSE } from "./layout.js";
import { PALETTE, drawSymbol, fillRound, paintLighthouseScene, roundRect } from "./paint-room.js";

function panelCard(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(6,6,16,0.62)";
  ctx.fillRect(0, 54, 1280, 544);
  const card = ctx.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
  card.addColorStop(0, "#232a45");
  card.addColorStop(1, "#161c31");
  fillRound(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18, card);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.2;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText(title, 640, PANEL.y + 38);
  ctx.fillStyle = "#b9ac8c";
  ctx.font = "italic 17px Georgia, serif";
  ctx.fillText(subtitle, 640, PANEL.y + 68);
  // Close button.
  fillRound(ctx, PANEL_CLOSE.x, PANEL_CLOSE.y, PANEL_CLOSE.w, PANEL_CLOSE.h, 17, "#39436a");
  ctx.strokeStyle = "rgba(242,212,146,0.7)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, PANEL_CLOSE.x, PANEL_CLOSE.y, PANEL_CLOSE.w, PANEL_CLOSE.h, 17);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText("✕", PANEL_CLOSE.x + 17, PANEL_CLOSE.y + 18);
}

function drawKeypadPanel(ctx, game, view) {
  panelCard(ctx, "Keypad bolt", "Four digits. Count what flashes, never the seconds.");
  fillRound(ctx, KEYPAD_DISPLAY.x, KEYPAD_DISPLAY.y, KEYPAD_DISPLAY.w, KEYPAD_DISPLAY.h, 10, "#0d2b33");
  ctx.strokeStyle = "#2e6f6a";
  ctx.lineWidth = 2;
  roundRect(ctx, KEYPAD_DISPLAY.x, KEYPAD_DISPLAY.y, KEYPAD_DISPLAY.w, KEYPAD_DISPLAY.h, 10);
  ctx.stroke();
  ctx.fillStyle = "#8ff0ff";
  ctx.font = "bold 40px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const shown = game.keypadEntry.split("").join(" ");
  const blanks = "· ".repeat(4 - game.keypadEntry.length).trim();
  ctx.fillText([shown, blanks].filter(Boolean).join(" "), 640, KEYPAD_DISPLAY.y + 31);
  for (const key of KEYPAD_KEYS) {
    const hovered = view.hoverKey === key.key;
    const isAction = key.key === "clear" || key.key === "enter";
    fillRound(ctx, key.x, key.y, key.w, key.h, 12,
      hovered ? "#4a5680" : isAction ? "#4a3a1c" : "#2b3350");
    ctx.strokeStyle = hovered ? PALETTE.brassBright : "rgba(216,178,106,0.5)";
    ctx.lineWidth = hovered ? 2.4 : 1.5;
    roundRect(ctx, key.x, key.y, key.w, key.h, 12);
    ctx.stroke();
    ctx.fillStyle = isAction ? PALETTE.brassBright : PALETTE.cream;
    ctx.font = isAction ? "bold 19px Georgia, serif" : "bold 30px Georgia, serif";
    ctx.fillText(key.key === "clear" ? "Clear" : key.key === "enter" ? "Enter ↵" : key.key,
      key.x + key.w / 2, key.y + key.h / 2 + 1);
  }
  ctx.fillStyle = "#8d8271";
  ctx.font = "15.5px Georgia, serif";
  ctx.fillText("Type 0–9 on your keyboard, Backspace clears, Esc steps back.", 640, 562);
}

function drawDialPanel(ctx, game, view) {
  const oiled = game.flags.dialOiled;
  panelCard(ctx, "Symbol dial", oiled
    ? "Click a ring to turn it. Read the glass over the door, left to right."
    : "Rusted stiff. Select the oil can in your inventory, then click a ring.");
  const ringNames = ["Top ring", "Middle ring", "Bottom ring"];
  DIAL_RING_ROWS.forEach((row, i) => {
    const hovered = view.hoverRing === i;
    fillRound(ctx, row.x, row.y, row.w, row.h, 16, hovered ? "#2b3350" : "#1c2438");
    ctx.strokeStyle = hovered ? PALETTE.brassBright : "rgba(216,178,106,0.45)";
    ctx.lineWidth = hovered ? 2.6 : 1.6;
    roundRect(ctx, row.x, row.y, row.w, row.h, 16);
    ctx.stroke();
    // The ring itself, a brass annulus with its symbol at the pointer.
    const cx = row.x + 64;
    const cy = row.y + row.h / 2;
    const wheel = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 40);
    wheel.addColorStop(0, oiled ? "#e3bc72" : "#8a6a42");
    wheel.addColorStop(1, oiled ? "#7a5a2e" : "#54401f");
    ctx.fillStyle = wheel;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#161c31";
    ctx.beginPath();
    ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fill();
    if (!oiled) {
      ctx.fillStyle = "rgba(140,90,50,0.55)";
      for (const [rx, ry] of [[-24, 18], [20, 24], [28, -14], [-28, -10]]) {
        ctx.beginPath();
        ctx.arc(cx + rx, cy + ry, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawSymbol(ctx, game.dialRings[i], cx, cy, 19, oiled ? "#fff3c4" : "#b9ac8c");
    ctx.fillStyle = "#e2606e";
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 48);
    ctx.lineTo(cx + 7, cy - 48);
    ctx.lineTo(cx, cy - 38);
    ctx.closePath();
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = PALETTE.cream;
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(ringNames[i], row.x + 128, cy - 14);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = "italic 21px Georgia, serif";
    ctx.fillText(`now showing: ${game.dialRings[i]}`, row.x + 128, cy + 18);
    ctx.fillStyle = "#8d8271";
    ctx.font = "20px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText("⟳", row.x + row.w - 22, cy);
  });
  ctx.fillStyle = "#8d8271";
  ctx.font = "15.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Keys 1, 2, 3 turn the rings. Esc steps back.", 640, 562);
}

function drawPaintingPanel(ctx) {
  panelCard(ctx, "“Count what flashes”", "Oil on board. The lighthouse keeper painted what she counted.");
  fillRound(ctx, 404, 176, 472, 330, 8, "#7a5a2e");
  ctx.save();
  ctx.beginPath();
  ctx.rect(414, 186, 452, 310);
  ctx.clip();
  paintLighthouseScene(ctx, 414, 186, 452, 310, true);
  ctx.restore();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = "italic 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("The flashes hang in groups over the harbour. Count each group.", 640, 540);
}

function drawGlassPanel(ctx, game) {
  panelCard(ctx, "Stained glass over the door", "Hall light through three panes, left to right.");
  const panes = [
    { kind: "moon", bg: "#2b3a6e", name: "moon" },
    { kind: "comet", bg: "#5d2f4a", name: "comet" },
    { kind: "sun", bg: "#8a5a24", name: "sun" },
  ];
  panes.forEach((pane, i) => {
    const px = 440 + i * 140;
    const grad = ctx.createLinearGradient(0, 200, 0, 420);
    grad.addColorStop(0, pane.bg);
    grad.addColorStop(1, "#141021");
    fillRound(ctx, px, 200, 120, 220, 12, grad);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 5;
    roundRect(ctx, px, 200, 120, 220, 12);
    ctx.stroke();
    drawSymbol(ctx, pane.kind, px + 60, 292, 42, "#f2d492");
    ctx.fillStyle = PALETTE.cream;
    ctx.font = "italic 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(pane.name, px + 60, 384);
    if (i < 2) {
      ctx.fillStyle = PALETTE.brassBright;
      ctx.font = "bold 30px Georgia, serif";
      ctx.fillText("→", px + 130, 312);
    }
  });
  ctx.fillStyle = PALETTE.cream;
  ctx.font = "19px Georgia, serif";
  ctx.fillText(game.locks.dial
    ? "The dial already reads it back: moon, comet, sun."
    : "Something in this room turns, and wants to be read the same way.", 640, 486);
}

function drawNotePanel(ctx) {
  panelCard(ctx, "Torn note", "From the desk drawer, in a hurried hand.");
  ctx.save();
  ctx.translate(640, 356);
  ctx.rotate(-0.02);
  ctx.fillStyle = "#e9dfc6";
  ctx.beginPath();
  ctx.moveTo(-210, -140);
  ctx.lineTo(150, -140);
  ctx.lineTo(206, -60);
  ctx.lineTo(178, 10);
  ctx.lineTo(212, 84);
  ctx.lineTo(160, 140);
  ctx.lineTo(-210, 140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3a2c1c";
  ctx.textAlign = "center";
  ctx.font = "italic 27px Georgia, serif";
  ctx.fillText("She counts the harbour", 0, -72);
  ctx.fillText("flashes, never the seconds.", 0, -34);
  ctx.font = "italic 23px Georgia, serif";
  ctx.fillStyle = "#5d4a33";
  ctx.fillText("The glass over the door", 0, 26);
  ctx.fillText("reads the way the rings turn.", 0, 60);
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText("— M.", 120, 112);
  ctx.restore();
}

function drawClockPanel(ctx, game, t) {
  panelCard(ctx, "The stopped clock", "Eleven forty-nine, and holding its breath.");
  const cx = 640;
  const cy = 356;
  const rim = ctx.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, 150);
  rim.addColorStop(0, "#8a6535");
  rim.addColorStop(1, "#4c3517");
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath();
  ctx.arc(cx, cy, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2c1c";
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((label, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(label, cx + Math.cos(a) * 98, cy + Math.sin(a) * 98);
  });
  const hand = (angle, length, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
    ctx.stroke();
  };
  hand(((11 + 49 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 70, 12, "#2c2114");
  hand((49 / 60) * Math.PI * 2 - Math.PI / 2, 104, 8, "#2c2114");
  hand((37 / 60) * Math.PI * 2 - Math.PI / 2 + Math.sin(t * 26) * 0.012, 112, 3, "#9c3d47");
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b9ac8c";
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText(game.locks.keypad
    ? "The seconds were never the code. The flashes were."
    : "Eleven minutes to midnight. But the note says: never the seconds.", 640, 548);
}

export function drawPanel(ctx, game, view) {
  if (!game.panel) return;
  if (game.panel === "keypad") drawKeypadPanel(ctx, game, view);
  else if (game.panel === "dial") drawDialPanel(ctx, game, view);
  else if (game.panel === "painting") drawPaintingPanel(ctx);
  else if (game.panel === "glass") drawGlassPanel(ctx, game);
  else if (game.panel === "note") drawNotePanel(ctx);
  else if (game.panel === "clock") drawClockPanel(ctx, game, view.t);
}
