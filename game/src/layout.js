// layout.js — where everything sits in the 1280x720 frame. The painter
// draws to these rectangles and input.js hit-tests against them, so what
// you see is exactly what you can click.

export const FRAME = { width: 1280, height: 720 };
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 54 };
export const BOTTOM_BAR = { x: 0, y: 598, w: 1280, h: 122 };

// Room hotspots, back to front. Later entries win the click.
export const HOTSPOTS = [
  { id: "window", label: "Arched window", x: 206, y: 104, w: 188, h: 262 },
  { id: "painting", label: "Lighthouse painting", x: 448, y: 116, w: 198, h: 190 },
  { id: "clock", label: "Stopped clock", x: 656, y: 112, w: 132, h: 140 },
  { id: "books", label: "Star atlases", x: 798, y: 104, w: 142, h: 366 },
  { id: "glass", label: "Stained glass", x: 962, y: 88, w: 158, h: 76 },
  { id: "vent", label: "Brass vent", x: 468, y: 398, w: 92, h: 62 },
  { id: "drawer", label: "Desk drawer", x: 238, y: 452, w: 176, h: 66 },
  { id: "lamp", label: "Desk lamp", x: 96, y: 330, w: 96, h: 128 },
  { id: "plant", label: "Fern", x: 656, y: 356, w: 104, h: 146 },
  { id: "rug", label: "Moon-pattern rug", x: 400, y: 498, w: 470, h: 92 },
  { id: "door", label: "Locked door", x: 962, y: 168, w: 158, h: 306 },
  { id: "chain", label: "Chain padlock", x: 958, y: 286, w: 92, h: 86 },
  { id: "keypad", label: "Keypad bolt", x: 1062, y: 262, w: 62, h: 92 },
  { id: "dial", label: "Symbol dial", x: 990, y: 380, w: 102, h: 92 },
];

export const HINT_BUTTON = { x: 1136, y: 10, w: 128, h: 34 };
export const MESSAGE_BOX = { x: 14, y: 610, w: 618, h: 98 };

// Four inventory slots along the bottom right, icon plus name.
export const INVENTORY_SLOTS = [0, 1, 2, 3].map((i) => ({
  x: 648 + i * 154,
  y: 612,
  w: 146,
  h: 94,
}));

// Close-up panels are centred cards over the room.
export const PANEL = { x: 330, y: 86, w: 620, h: 500 };
export const PANEL_CLOSE = { x: 906, y: 100, w: 34, h: 34 };

// Keypad panel: display plus a 3x4 grid of keys.
export const KEYPAD_DISPLAY = { x: 520, y: 168, w: 240, h: 58 };
export const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "enter"].map(
  (key, i) => ({
    key,
    x: 520 + (i % 3) * 84,
    y: 244 + Math.floor(i / 3) * 74,
    w: 72,
    h: 62,
  }),
);

// Dial panel: three rings stacked, each a wide button showing its symbol.
export const DIAL_RING_ROWS = [0, 1, 2].map((i) => ({
  ring: i,
  x: 470,
  y: 196 + i * 104,
  w: 340,
  h: 88,
}));

export function hit(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    if (hit(HOTSPOTS[i], x, y)) return HOTSPOTS[i];
  }
  return null;
}
