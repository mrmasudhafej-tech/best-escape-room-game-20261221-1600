// paint-room.js — the room itself, painted in canvas vector shapes: one
// frame, one room. Moonlit window, lighthouse painting (the clue in plain
// sight), stopped clock, star atlases, and a door wearing all three locks.

import { HOTSPOTS } from "./layout.js";

export const PALETTE = {
  ink: "#141021",
  wallDeep: "#2b3350",
  wall: "#39436a",
  wallLight: "#4a5680",
  wood: "#5a3d28",
  woodDark: "#3c281a",
  brass: "#d8b26a",
  brassBright: "#f2d492",
  cream: "#f0e4c3",
  red: "#8e3b46",
  teal: "#2e6f6a",
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, fill) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return value / 2147483648;
  };
}

// One of the four dial symbols, drawn the same way everywhere it appears:
// stained glass, rug, dial rings, inventory of shapes.
export function drawSymbol(ctx, kind, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (kind === "moon") {
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(r * 0.45, 0, r * 0.78, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "sun") {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(2, r * 0.16);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05);
      ctx.stroke();
    }
  } else if (kind === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === "comet") {
    // A bright head with three fanned tail streaks trailing down-left.
    ctx.lineCap = "round";
    for (const [off, len, width] of [[-0.5, 0.85, 0.13], [0, 1.05, 0.17], [0.5, 0.8, 0.12]]) {
      ctx.lineWidth = Math.max(2, r * width);
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(r * 0.28 + off * r * 0.22, -r * 0.28 + off * r * 0.22);
      ctx.lineTo(r * 0.28 - len * r + off * r * 0.55, -r * 0.28 + len * r * 0.82 + off * r * 0.3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.42, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.42, r * 0.52, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function paintWallsAndFloor(ctx, game) {
  const dawn = game.flags.escaped ? game.doorSwing : 0;
  const back = ctx.createLinearGradient(0, 54, 0, 474);
  back.addColorStop(0, dawn > 0.4 ? "#4c4a63" : PALETTE.wallLight);
  back.addColorStop(1, PALETTE.wallDeep);
  ctx.fillStyle = back;
  ctx.fillRect(150, 54, 980, 420);

  // Damask wallpaper: a quiet diamond lattice with a dot at each crossing.
  ctx.save();
  ctx.beginPath();
  ctx.rect(150, 54, 980, 420);
  ctx.clip();
  ctx.strokeStyle = "rgba(240,228,195,0.07)";
  ctx.lineWidth = 1.5;
  for (let x = 110; x < 1180; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 54);
    ctx.lineTo(x + 210, 474);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 210, 54);
    ctx.lineTo(x, 474);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(216,178,106,0.16)";
  for (let x = 178; x < 1130; x += 56) {
    for (let y = 82; y < 474; y += 56) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Side walls, darker, with wainscot lines converging to the back wall.
  const side = (points, shade) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = shade;
    ctx.fill();
  };
  side([[0, 54], [150, 54], [150, 474], [0, 598]], "#272f4c");
  side([[1130, 54], [1280, 54], [1280, 598], [1130, 474]], "#232a45");
  ctx.strokeStyle = "rgba(20,16,33,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.lineTo(150, 392);
  ctx.moveTo(1280, 452);
  ctx.lineTo(1130, 392);
  ctx.stroke();

  // Wainscot band on the back wall.
  ctx.fillStyle = "#2e2438";
  ctx.fillRect(150, 392, 980, 82);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(150, 390, 980, 3);
  ctx.strokeStyle = "rgba(216,178,106,0.22)";
  ctx.lineWidth = 2;
  for (let x = 186; x < 1100; x += 118) ctx.strokeRect(x, 406, 92, 52);

  // Floorboards running toward the viewer.
  const floor = ctx.createLinearGradient(0, 474, 0, 598);
  floor.addColorStop(0, "#4a3220");
  floor.addColorStop(1, "#6b4a2e");
  ctx.beginPath();
  ctx.moveTo(0, 598);
  ctx.lineTo(150, 474);
  ctx.lineTo(1130, 474);
  ctx.lineTo(1280, 598);
  ctx.closePath();
  ctx.fillStyle = floor;
  ctx.fill();
  ctx.strokeStyle = "rgba(20,12,6,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i += 1) {
    const topX = 150 + (i / 12) * 980;
    const botX = (i / 12) * 1280;
    ctx.beginPath();
    ctx.moveTo(topX, 474);
    ctx.lineTo(botX, 598);
    ctx.stroke();
  }
  for (const y of [500, 532, 566]) {
    ctx.beginPath();
    ctx.moveTo(0, y + 26);
    ctx.lineTo(1280, y + 26);
    ctx.stroke();
  }
}

function paintWindow(ctx, t) {
  const x = 216;
  const y = 112;
  const w = 168;
  const h = 246;
  // Moonlight spill on the floor.
  const spill = ctx.createLinearGradient(x, y + h, x + 190, 598);
  spill.addColorStop(0, "rgba(190,214,255,0.20)");
  spill.addColorStop(1, "rgba(190,214,255,0)");
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.lineTo(x + w - 8, y + h);
  ctx.lineTo(x + w + 150, 598);
  ctx.lineTo(x + 60, 598);
  ctx.closePath();
  ctx.fillStyle = spill;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#101a3d");
  sky.addColorStop(1, "#2b3a6e");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 50, w, h + 60);
  const rand = seeded(4172);
  ctx.fillStyle = "#e9efff";
  for (let i = 0; i < 70; i += 1) {
    const sx = x + rand() * w;
    const sy = y - 30 + rand() * (h - 40);
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.beginPath();
    ctx.arc(sx, sy, rand() * 1.7 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, halo first.
  const halo = ctx.createRadialGradient(x + 118, y + 62, 6, x + 118, y + 62, 74);
  halo.addColorStop(0, "rgba(240,244,255,0.55)");
  halo.addColorStop(1, "rgba(240,244,255,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x + 30, y - 20, 160, 170);
  ctx.fillStyle = "#f4f0dc";
  ctx.beginPath();
  ctx.arc(x + 118, y + 62, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(190,190,170,0.5)";
  for (const [cx, cy, cr] of [[108, 54, 6], [128, 72, 4.5], [116, 78, 3.4]]) {
    ctx.beginPath();
    ctx.arc(x + cx - 8, y + cy - 8, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rooftops below.
  ctx.fillStyle = "#0b1026";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 42);
  ctx.lineTo(x + 44, y + h - 66);
  ctx.lineTo(x + 82, y + h - 40);
  ctx.lineTo(x + 122, y + h - 72);
  ctx.lineTo(x + w, y + h - 44);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,196,96,0.9)";
  for (const [wx, wy] of [[30, 214], [96, 222], [140, 210]]) ctx.fillRect(x + wx, y + wy, 7, 10);
  ctx.restore();

  // Frame, mullions, curtains.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 128);
  ctx.lineTo(x + w - 4, y + 128);
  ctx.stroke();
  const sway = Math.sin(t * 0.7) * 3;
  for (const sideSign of [-1, 1]) {
    const cx = sideSign < 0 ? x - 6 : x + w + 6;
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.quadraticCurveTo(cx + sideSign * 30, y + 120, cx + sideSign * (16 + sway), y + h + 16);
    ctx.lineTo(cx - sideSign * 4, y + h + 16);
    ctx.quadraticCurveTo(cx - sideSign * 10, y + 110, cx, y - 6);
    ctx.closePath();
    const cloth = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
    cloth.addColorStop(0, "#5e2733");
    cloth.addColorStop(0.5, "#8e3b46");
    cloth.addColorStop(1, "#4c1f2a");
    ctx.fillStyle = cloth;
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 22, y - 16, w + 44, 6);
}

// The lighthouse painting: the keypad clue hiding in plain sight. Its
// flashes group 4, 1, 7, 2 — small here, unmistakable in the close-up.
export function paintLighthouseScene(ctx, x, y, w, h, detailed) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#16224d");
  sky.addColorStop(0.62, "#33507e");
  sky.addColorStop(0.63, "#10203c");
  sky.addColorStop(1, "#0a1626");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const rand = seeded(90210);
  ctx.fillStyle = "#dfe8ff";
  for (let i = 0; i < (detailed ? 90 : 36); i += 1) {
    ctx.globalAlpha = 0.3 + rand() * 0.7;
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h * 0.55, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Sea sparkle.
  ctx.strokeStyle = "rgba(170,205,255,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const sy = y + h * 0.68 + rand() * h * 0.28;
    const sx = x + rand() * w * 0.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 14 + rand() * 26, sy);
    ctx.stroke();
  }
  // Rocky point and the lighthouse.
  const baseX = x + w * 0.24;
  const baseY = y + h * 0.86;
  ctx.fillStyle = "#0c0f1c";
  ctx.beginPath();
  ctx.moveTo(x, baseY + h * 0.14);
  ctx.lineTo(baseX - w * 0.1, baseY - h * 0.05);
  ctx.lineTo(baseX + w * 0.16, baseY - h * 0.02);
  ctx.lineTo(x + w * 0.52, baseY + h * 0.14);
  ctx.closePath();
  ctx.fill();
  const towerW = w * 0.13;
  const towerH = h * 0.58;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "#e8ddc4" : "#9c3d47";
    const bandY = baseY - towerH + (i * towerH) / 5;
    const inset = (i / 5) * towerW * 0.18;
    ctx.fillRect(baseX - towerW / 2 + inset, bandY, towerW - inset * 2, towerH / 5 + 1);
  }
  const lampX = baseX;
  const lampY = baseY - towerH - h * 0.045;
  ctx.fillStyle = "#1c1c28";
  ctx.fillRect(lampX - towerW * 0.42, lampY - h * 0.05, towerW * 0.84, h * 0.1);
  ctx.beginPath();
  ctx.moveTo(lampX - towerW * 0.55, lampY - h * 0.05);
  ctx.lineTo(lampX, lampY - h * 0.13);
  ctx.lineTo(lampX + towerW * 0.55, lampY - h * 0.05);
  ctx.closePath();
  ctx.fill();
  const beam = ctx.createLinearGradient(lampX, lampY, x + w, lampY - h * 0.16);
  beam.addColorStop(0, "rgba(255,226,150,0.75)");
  beam.addColorStop(1, "rgba(255,226,150,0)");
  ctx.beginPath();
  ctx.moveTo(lampX, lampY);
  ctx.lineTo(x + w, lampY - h * 0.2);
  ctx.lineTo(x + w, lampY + h * 0.1);
  ctx.closePath();
  ctx.fillStyle = beam;
  ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(lampX, lampY, detailed ? 9 : 6, 0, Math.PI * 2);
  ctx.fill();
  // The flashes, grouped in the beam: 4 · 1 · 7 · 2.
  const groups = [4, 1, 7, 2];
  // Fit all fourteen flashes inside the beam: 14 dots, 3 wider group gaps.
  const dotR = Math.min(detailed ? 8 : 4.6, (w * 0.52) / (14 * 2.3 + 3 * 2.2));
  let cursorX = x + w * 0.44;
  const rowY = y + h * 0.3;
  for (const count of groups) {
    for (let i = 0; i < count; i += 1) {
      const glow = ctx.createRadialGradient(cursorX, rowY, 1, cursorX, rowY, dotR * 1.8);
      glow.addColorStop(0, "rgba(255,233,168,0.95)");
      glow.addColorStop(1, "rgba(255,233,168,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cursorX, rowY, dotR * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff3c4";
      ctx.beginPath();
      ctx.arc(cursorX, rowY, dotR * 0.62, 0, Math.PI * 2);
      ctx.fill();
      cursorX += dotR * 2.3;
    }
    cursorX += dotR * 2.2;
  }
}

function paintPainting(ctx) {
  fillRound(ctx, 448, 116, 198, 190, 6, "#7a5a2e");
  fillRound(ctx, 456, 124, 182, 174, 4, PALETTE.brass);
  ctx.save();
  ctx.beginPath();
  ctx.rect(464, 132, 166, 158);
  ctx.clip();
  paintLighthouseScene(ctx, 464, 132, 166, 158, false);
  ctx.restore();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = "italic 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("“Count what flashes”", 547, 326);
}

function paintClock(ctx, t) {
  const cx = 722;
  const cy = 182;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(cx + 5, cy + 8, 62, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  const rim = ctx.createRadialGradient(cx - 18, cy - 20, 8, cx, cy, 64);
  rim.addColorStop(0, "#8a6535");
  rim.addColorStop(1, "#4c3517");
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2c1c";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((label, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(label, cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
  });
  // Stopped at 11:49 — eleven minutes to midnight.
  const hand = (angle, length, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
    ctx.stroke();
  };
  hand(((11 + 49 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 28, 6, "#2c2114");
  hand((49 / 60) * Math.PI * 2 - Math.PI / 2, 42, 4, "#2c2114");
  const tremble = Math.sin(t * 26) * 0.012;
  hand((37 / 60) * Math.PI * 2 - Math.PI / 2 + tremble, 46, 1.6, "#9c3d47");
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  // Pendulum case below.
  fillRound(ctx, cx - 26, cy + 58, 52, 74, 8, "#4c3517");
  fillRound(ctx, cx - 19, cy + 65, 38, 60, 6, "#241a30");
  const swing = Math.sin(t * 1.4) * 0.06;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 68);
  ctx.lineTo(cx + Math.sin(swing) * 44, cy + 68 + Math.cos(swing) * 44);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(cx + Math.sin(swing) * 44, cy + 68 + Math.cos(swing) * 44, 10, 0, Math.PI * 2);
  ctx.fill();
}

function paintBookshelf(ctx) {
  fillRound(ctx, 798, 104, 142, 366, 6, PALETTE.woodDark);
  fillRound(ctx, 806, 112, 126, 350, 4, "#241812");
  const rand = seeded(1234);
  const spineColors = ["#7a3b46", "#2e6f6a", "#39436a", "#8a6535", "#5d4a7a", "#74522e", "#31556e"];
  for (let shelf = 0; shelf < 4; shelf += 1) {
    const shelfY = 112 + shelf * 88;
    let bx = 812;
    while (bx < 918) {
      const bw = 11 + rand() * 9;
      const bh = 58 + rand() * 18;
      ctx.fillStyle = spineColors[Math.floor(rand() * spineColors.length)];
      ctx.fillRect(bx, shelfY + 80 - bh, bw, bh);
      ctx.fillStyle = "rgba(240,228,195,0.55)";
      ctx.fillRect(bx + 2, shelfY + 80 - bh + 7, bw - 4, 2);
      ctx.fillRect(bx + 2, shelfY + 80 - bh + 13, bw - 4, 2);
      bx += bw + 2;
    }
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(806, shelfY + 80, 126, 7);
  }
  // A brass telescope resting on top shelf edge.
  ctx.save();
  ctx.translate(868, 128);
  ctx.rotate(-0.32);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-34, -5, 68, 10);
  ctx.fillStyle = "#8a6535";
  ctx.fillRect(22, -7, 14, 14);
  ctx.restore();
}

function paintDeskAndLamp(ctx, game, t) {
  // Desk body and top.
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(250, 566, 215, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  fillRound(ctx, 66, 438, 368, 118, 8, "#4c3220");
  fillRound(ctx, 52, 420, 396, 26, 8, "#6b4a2e");
  ctx.fillStyle = "rgba(242,212,146,0.16)";
  ctx.fillRect(52, 420, 396, 5);
  // Drawer front (the hotspot), knob, and the gap when open.
  const openGap = game.flags.drawerOpen ? 14 : 0;
  fillRound(ctx, 238, 452 + openGap, 176, 62, 6, game.flags.drawerOpen ? "#5d4028" : "#5a3d28");
  ctx.strokeStyle = "rgba(216,178,106,0.5)";
  ctx.lineWidth = 2;
  roundRect(ctx, 248, 460 + openGap, 156, 46, 5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(326, 483 + openGap, 7, 0, Math.PI * 2);
  ctx.fill();
  if (game.flags.drawerOpen) {
    ctx.fillStyle = "#191020";
    ctx.fillRect(238, 448, 176, 12);
  }
  // Cabinet door on the left of the desk.
  fillRound(ctx, 84, 452, 128, 92, 6, "#54391f");
  ctx.strokeStyle = "rgba(216,178,106,0.35)";
  roundRect(ctx, 94, 462, 108, 72, 5);
  ctx.stroke();
  // Papers, an inkwell, a stopped pocket watch on the desktop.
  ctx.save();
  ctx.translate(330, 414);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#e9dfc6";
  ctx.fillRect(-52, -10, 104, 20);
  ctx.strokeStyle = "rgba(58,44,28,0.6)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-44, -4 + i * 6);
    ctx.lineTo(38 - i * 12, -4 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#1c2438";
  fillRound(ctx, 398, 398, 26, 22, 4, "#1c2438");
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(205, 414, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath();
  ctx.arc(205, 414, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2c2114";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(205, 414);
  ctx.lineTo(205, 406);
  ctx.moveTo(205, 414);
  ctx.lineTo(211, 417);
  ctx.stroke();

  // The lamp: stem, green shade, and a breathing pool of warm light.
  const flicker = 0.92 + Math.sin(t * 9.3) * 0.03 + Math.sin(t * 23.7) * 0.02;
  const glow = ctx.createRadialGradient(144, 372, 8, 144, 372, 230);
  glow.addColorStop(0, `rgba(255,205,120,${0.34 * flicker})`);
  glow.addColorStop(1, "rgba(255,205,120,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-90, 140, 470, 460);
  ctx.strokeStyle = "#2c2114";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(118, 420);
  ctx.quadraticCurveTo(112, 366, 138, 348);
  ctx.stroke();
  ctx.fillStyle = "#2c2114";
  ctx.beginPath();
  ctx.ellipse(118, 422, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(146, 344);
  ctx.rotate(0.5);
  const shade = ctx.createLinearGradient(-46, 0, 46, 0);
  shade.addColorStop(0, "#1e4d47");
  shade.addColorStop(0.5, "#2e7f74");
  shade.addColorStop(1, "#173d38");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(-48, 16);
  ctx.quadraticCurveTo(0, -34, 48, 16);
  ctx.quadraticCurveTo(0, 30, -48, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255,226,150,${0.95 * flicker})`;
  ctx.beginPath();
  ctx.ellipse(0, 17, 40, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintVentAndPlant(ctx, game) {
  // Brass vent, low on the back wall.
  fillRound(ctx, 468, 398, 92, 62, 6, "#6e5226");
  fillRound(ctx, 474, 404, 80, 50, 4, game.flags.ventOpen ? "#100c18" : "#3a2c14");
  if (!game.flags.ventOpen) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(480, 414 + i * 11);
      ctx.lineTo(548, 414 + i * 11);
      ctx.stroke();
    }
    ctx.fillStyle = "#d8c690";
    for (const [sx, sy] of [[480, 410], [548, 410], [480, 448], [548, 448]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Open: dark cavity, two bent slats, the grille leaning beside it.
    ctx.strokeStyle = "rgba(216,178,106,0.65)";
    ctx.lineWidth = 3.4;
    for (const sy of [418, 442]) {
      ctx.beginPath();
      ctx.moveTo(480, sy);
      ctx.quadraticCurveTo(514, sy + 7, 548, sy);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(568, 436);
    ctx.rotate(0.32);
    fillRound(ctx, -26, -22, 52, 44, 5, "#6e5226");
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-20, -12 + i * 12);
      ctx.lineTo(20, -12 + i * 12);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Fern in a brass pot.
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(708, 502, 58, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  const pot = ctx.createLinearGradient(668, 0, 748, 0);
  pot.addColorStop(0, "#6e5226");
  pot.addColorStop(0.5, "#a37c3a");
  pot.addColorStop(1, "#5d451f");
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.moveTo(674, 448);
  ctx.lineTo(742, 448);
  ctx.lineTo(732, 500);
  ctx.lineTo(684, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(668, 440, 80, 12);
  const rand = seeded(777);
  for (let i = 0; i < 26; i += 1) {
    const angle = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const length = 52 + rand() * 52;
    const ex = 708 + Math.cos(angle) * length;
    const ey = 442 + Math.sin(angle) * length + 16;
    ctx.strokeStyle = i % 3 === 0 ? "#3f8f6a" : "#2c6e52";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(708, 442);
    ctx.quadraticCurveTo(708 + Math.cos(angle) * length * 0.5, 442 + Math.sin(angle) * length * 0.72, ex, ey);
    ctx.stroke();
  }
}

function paintRug(ctx, game) {
  ctx.beginPath();
  ctx.moveTo(430, 502);
  ctx.lineTo(848, 502);
  ctx.lineTo(900, 592);
  ctx.lineTo(382, 592);
  ctx.closePath();
  const cloth = ctx.createLinearGradient(0, 502, 0, 592);
  cloth.addColorStop(0, "#5e2733");
  cloth.addColorStop(1, "#7c3340");
  ctx.fillStyle = cloth;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(446, 510);
  ctx.lineTo(834, 510);
  ctx.lineTo(880, 584);
  ctx.lineTo(402, 584);
  ctx.closePath();
  ctx.stroke();
  // The pattern repeats the glass: moon, comet, sun.
  const kinds = ["moon", "comet", "sun"];
  for (let i = 0; i < 6; i += 1) {
    drawSymbol(ctx, kinds[i % 3], 492 + i * 62, 548, 17, "rgba(242,212,146,0.75)");
  }
  // The curled corner, and what was under it.
  ctx.beginPath();
  ctx.moveTo(382, 592);
  ctx.lineTo(448, 592);
  ctx.quadraticCurveTo(404, 556, 396, 528);
  ctx.closePath();
  ctx.fillStyle = game.flags.rugLifted ? "#8e4453" : "#6e2f3c";
  ctx.fill();
  ctx.strokeStyle = "rgba(20,12,16,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function paintStainedGlass(ctx, game) {
  fillRound(ctx, 962, 88, 158, 76, 8, PALETTE.woodDark);
  const panes = [
    { kind: "moon", bg: "#2b3a6e" },
    { kind: "comet", bg: "#5d2f4a" },
    { kind: "sun", bg: "#8a5a24" },
  ];
  panes.forEach((pane, i) => {
    const px = 970 + i * 50;
    const grad = ctx.createLinearGradient(0, 94, 0, 158);
    grad.addColorStop(0, pane.bg);
    grad.addColorStop(1, "#141021");
    fillRound(ctx, px, 95, 44, 62, 5, grad);
    const lit = game.locks.dial ? "#ffe9a8" : "#f2d492";
    drawSymbol(ctx, pane.kind, px + 22, 126, 15, lit);
  });
  ctx.strokeStyle = "rgba(20,16,33,0.8)";
  ctx.lineWidth = 3;
  roundRect(ctx, 962, 88, 158, 76, 8);
  ctx.stroke();
}

function paintPadlock(ctx, x, y, open) {
  ctx.save();
  ctx.translate(x, y);
  if (open) ctx.rotate(0.26);
  ctx.strokeStyle = "#c9ccd6";
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (open) ctx.arc(0, -12, 17, Math.PI * 0.95, Math.PI * 2.25);
  else ctx.arc(0, -12, 17, Math.PI, Math.PI * 2);
  ctx.stroke();
  const body = ctx.createLinearGradient(-24, 0, 24, 0);
  body.addColorStop(0, "#8a6535");
  body.addColorStop(0.5, "#e3bc72");
  body.addColorStop(1, "#7a5a2e");
  fillRound(ctx, -25, -14, 50, 44, 8, body);
  ctx.fillStyle = "#2c2114";
  ctx.beginPath();
  ctx.arc(0, 4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-3, 4, 6, 13);
  ctx.restore();
}

function paintDoor(ctx, game, t) {
  const swing = game.doorSwing;
  // Dawn light behind the door once it opens.
  if (swing > 0.02) {
    const light = ctx.createLinearGradient(962, 0, 1280, 0);
    light.addColorStop(0, `rgba(255,214,150,${0.85 * swing})`);
    light.addColorStop(1, "rgba(255,214,150,0)");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(962, 168);
    ctx.lineTo(1120, 168);
    ctx.lineTo(1280, 598);
    ctx.lineTo(900, 598);
    ctx.closePath();
    ctx.fill();
  }
  // Frame.
  fillRound(ctx, 954, 160, 174, 318, 10, PALETTE.woodDark);
  // The door leaf, foreshortened as it swings toward the viewer.
  const leafW = 158 * (1 - swing * 0.78);
  const leafX = 962;
  const leaf = ctx.createLinearGradient(leafX, 0, leafX + leafW, 0);
  leaf.addColorStop(0, "#4c3421");
  leaf.addColorStop(1, "#654628");
  ctx.fillStyle = leaf;
  ctx.fillRect(leafX, 168, leafW, 306);
  if (swing < 0.5) {
    ctx.strokeStyle = "rgba(20,12,6,0.55)";
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(leafX + (leafW / 4) * i, 172);
      ctx.lineTo(leafX + (leafW / 4) * i, 470);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(216,178,106,0.28)";
    ctx.lineWidth = 2;
    roundRect(ctx, leafX + 16, 186, leafW - 32, 104, 8);
    ctx.stroke();
    roundRect(ctx, leafX + 16, 386, leafW - 32, 70, 8);
    ctx.stroke();
  }
  if (swing >= 0.5) {
    // Wide open: dawn sky in the doorway, rooftops, the leaf edge-on.
    const dawnSky = ctx.createLinearGradient(0, 168, 0, 474);
    dawnSky.addColorStop(0, "#f7c873");
    dawnSky.addColorStop(0.55, "#e88f5f");
    dawnSky.addColorStop(1, "#7a4a63");
    ctx.fillStyle = dawnSky;
    ctx.fillRect(leafX + leafW, 168, 158 - leafW, 306);
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(1064, 392, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3a2c44";
    ctx.beginPath();
    ctx.moveTo(leafX + leafW, 474);
    ctx.lineTo(leafX + leafW, 430);
    ctx.lineTo(1030, 404);
    ctx.lineTo(1072, 432);
    ctx.lineTo(1120, 414);
    ctx.lineTo(1120, 474);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2c2114";
    ctx.fillRect(leafX + leafW - 5, 168, 5, 306);
    return;
  }

  // Lock 1: the chain and padlock, diagonal across the leaf.
  if (!game.locks.chain) {
    ctx.strokeStyle = "#9aa0ae";
    ctx.lineWidth = 6;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    ctx.moveTo(958, 282);
    ctx.lineTo(1046, 344);
    ctx.moveTo(958, 356);
    ctx.lineTo(1046, 300);
    ctx.stroke();
    ctx.setLineDash([]);
    paintPadlock(ctx, 1002, 322, false);
  } else {
    ctx.strokeStyle = "#7d8494";
    ctx.lineWidth = 6;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    ctx.moveTo(962, 430);
    ctx.quadraticCurveTo(1010, 472, 1078, 452);
    ctx.stroke();
    ctx.setLineDash([]);
    paintPadlock(ctx, 1002, 448, true);
  }

  // Lock 2: the keypad bolt on the door's right edge.
  fillRound(ctx, 1062, 262, 62, 92, 8, "#1c2438");
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 1062, 262, 62, 92, 8);
  ctx.stroke();
  fillRound(ctx, 1070, 270, 46, 20, 4, game.locks.keypad ? "#1e4d3a" : "#0d2b33");
  ctx.fillStyle = game.locks.keypad ? "#7fe6b0" : "#6fd3e7";
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(game.locks.keypad ? "OPEN" : game.keypadEntry.padEnd(4, "·"), 1093, 281);
  ctx.fillStyle = "#39436a";
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      fillRound(ctx, 1071 + c * 16, 298 + r * 16, 13, 13, 3, "#39436a");
    }
  }
  ctx.fillStyle = game.locks.keypad ? "#7fe6b0" : "#e2606e";
  ctx.beginPath();
  ctx.arc(1112, 272, 4, 0, Math.PI * 2);
  ctx.fill();

  // Lock 3: the symbol dial — three concentric rings on a brass wheel.
  const dx = 1041;
  const dy = 426;
  const wheel = ctx.createRadialGradient(dx - 14, dy - 16, 6, dx, dy, 50);
  wheel.addColorStop(0, "#e3bc72");
  wheel.addColorStop(1, "#7a5a2e");
  ctx.fillStyle = wheel;
  ctx.beginPath();
  ctx.arc(dx, dy, 47, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4c3517";
  ctx.lineWidth = 3;
  for (const r of [47, 34, 22]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Spokes, turning a touch when a ring clicks (t-driven idle sway only).
  ctx.strokeStyle = "rgba(76,53,23,0.7)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(dx + Math.cos(a) * 12, dy + Math.sin(a) * 12);
    ctx.lineTo(dx + Math.cos(a) * 45, dy + Math.sin(a) * 45);
    ctx.stroke();
  }
  const ringRadii = [40, 28, 16];
  game.dialRings.forEach((symbol, i) => {
    const sy = dy - ringRadii[i] + 6;
    ctx.fillStyle = "#efe3c2";
    ctx.beginPath();
    ctx.arc(dx, sy, i === 2 ? 10.5 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4c3517";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawSymbol(ctx, symbol, dx, sy, i === 2 ? 7.5 : 8.5, "#2c2114");
  });
  ctx.fillStyle = game.locks.dial ? "#7fe6b0" : "#4c3517";
  ctx.beginPath();
  ctx.arc(dx, dy, 7, 0, Math.PI * 2);
  ctx.fill();
  // Pointer at the top of the wheel.
  ctx.fillStyle = "#e2606e";
  ctx.beginPath();
  ctx.moveTo(dx - 7, dy - 54);
  ctx.lineTo(dx + 7, dy - 54);
  ctx.lineTo(dx, dy - 43);
  ctx.closePath();
  ctx.fill();
}

function paintDustAndVignette(ctx, t) {
  const rand = seeded(4242);
  ctx.fillStyle = "rgba(240,228,195,0.5)";
  for (let i = 0; i < 42; i += 1) {
    const baseX = 120 + rand() * 1040;
    const baseY = 90 + rand() * 470;
    const drift = Math.sin(t * 0.24 + i * 1.7) * 14;
    const rise = ((t * 6 + i * 37) % 90) - 45;
    ctx.globalAlpha = 0.05 + rand() * 0.13;
    ctx.beginPath();
    ctx.arc(baseX + drift, baseY + rise * 0.4, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const vignette = ctx.createRadialGradient(640, 330, 330, 640, 330, 820);
  vignette.addColorStop(0, "rgba(5,4,12,0)");
  vignette.addColorStop(1, "rgba(5,4,12,0.52)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 54, 1280, 544);
}

export function drawRoom(ctx, game, view) {
  const { t, hoverId } = view;
  ctx.save();
  if (game.elapsedMs < game.shakeUntil) {
    ctx.translate(Math.sin(game.elapsedMs * 0.09) * 5, 0);
  }
  paintWallsAndFloor(ctx, game);
  paintWindow(ctx, t);
  paintPainting(ctx);
  paintClock(ctx, t);
  paintBookshelf(ctx);
  paintStainedGlass(ctx, game);
  paintRug(ctx, game);
  paintVentAndPlant(ctx, game);
  paintDeskAndLamp(ctx, game, t);
  paintDoor(ctx, game, t);
  paintDustAndVignette(ctx, t);
  // Hover: a brass breath around the thing under the cursor.
  if (hoverId && !game.panel) {
    const spot = HOTSPOTS.find((h) => h.id === hoverId);
    if (spot) {
      ctx.strokeStyle = `rgba(242,212,146,${0.55 + Math.sin(t * 5) * 0.2})`;
      ctx.lineWidth = 2.5;
      roundRect(ctx, spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4, 10);
      ctx.stroke();
    }
  }
  // A gold wash the moment a lock opens.
  if (game.elapsedMs < game.flashUntil) {
    const left = (game.flashUntil - game.elapsedMs) / 700;
    ctx.fillStyle = `rgba(255,220,150,${0.16 * Math.max(0, Math.min(1, left))})`;
    ctx.fillRect(0, 54, 1280, 544);
  }
  ctx.restore();
}
