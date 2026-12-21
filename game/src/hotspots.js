// hotspots.js — where everything clickable lives in the one room, in the
// 1280x800 logical frame the renderers draw in. Labels change with state so
// hovering already tells the player what a thing is for.

export const VIEW = { w: 1280, h: 800, roomTop: 52, roomBottom: 690, narrationY: 690, inventoryY: 736 };

// Rects are [x, y, w, h]. The renderers draw the props inside these boxes.
export const HOTSPOTS = [
  { id: 'window',   rect: [222, 144, 164, 164], label: () => 'Porthole — the storm, and the dark tower beyond' },
  { id: 'note',     rect: [392, 288, 66, 84],   label: (s) => s.readNote ? 'Pinned note' : 'A note, pinned above the desk' },
  { id: 'poster',   rect: [468, 138, 110, 164], label: () => 'Tide chart' },
  { id: 'clock',    rect: [600, 152, 104, 104], label: () => 'Wall clock, stopped' },
  { id: 'shelf',    rect: [722, 168, 160, 92],  label: () => 'Shelf of bottles and oil cans' },
  { id: 'painting', rect: [724, 268, 158, 104], label: () => 'Painting: a ship in heavy weather' },
  { id: 'stove',    rect: [168, 352, 116, 216], label: (s) => s.tookBrassKey ? 'Wood stove, ticking as it cools' : 'Wood stove — a teapot keeps warm on top' },
  { id: 'desk',     rect: [318, 428, 298, 150], label: () => 'Keeper’s desk' },
  { id: 'drawer',   rect: [468, 468, 128, 62],  label: (s) => s.drawerOpen ? 'Desk drawer, open' : 'Desk drawer — locked' },
  { id: 'winch',    rect: [688, 424, 74, 96],   label: (s) => s.crankFitted ? 'Winch wheel, crank fitted' : 'Winch wheel — its crank is missing' },
  { id: 'hatch',    rect: [764, 386, 118, 182], label: (s) => s.strongboxUp ? (s.strongboxOpen ? 'Strongbox, open' : 'Strongbox — three dials') : 'Dumbwaiter hatch, shaft dark below' },
  { id: 'fusebox',  rect: [886, 296, 46, 88],   label: (s) => s.powerOn ? 'Fuse box — power hums' : 'Fuse box — dead' },
  { id: 'keypad',   rect: [1092, 312, 42, 104], label: (s) => s.keypadBolt ? 'Keypad — bolt drawn' : s.powerOn ? 'Keypad, lit and waiting' : 'Keypad — no power' },
  { id: 'door',     rect: [948, 168, 138, 400], label: (s) => s.doorOpen ? 'The open door' : 'Iron door — two bolts' },
  { id: 'rug',      rect: [470, 596, 340, 78],  label: () => 'A rug worn thin by pacing' },
  { id: 'crates',   rect: [34, 512, 132, 154],  label: () => 'Crates of lamp oil and rope' },
];

// Top-bar buttons (hint only wakes once the room has stalled).
export const BUTTONS = [
  { id: 'hint', rect: [1052, 10, 104, 34], label: 'Hint' },
  { id: 'help', rect: [1166, 10, 46, 34], label: '?' },
  { id: 'mute', rect: [1218, 10, 50, 34], label: 'Sound' },
];

export function hotspotAt(state, x, y) {
  // Later entries win overlaps (drawer sits inside desk, keypad beside door).
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

export function buttonAt(x, y) {
  for (const b of BUTTONS) {
    const [bx, by, bw, bh] = b.rect;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) return b;
  }
  return null;
}
