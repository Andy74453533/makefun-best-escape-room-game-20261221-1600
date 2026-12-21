// room-render.js — the cabin itself: stone walls in one frame, plank floor,
// the storm porthole, hanging lamp, rug, and the cold/warm light that makes
// the room feel held shut. Furniture lives in props-render.js.

import { PAL, poly, line, circle, ring, seeded, glow, clamp } from './draw-util.js';

// Back wall corners; side walls and floor hang off these.
export const BACK = { x0: 150, x1: 1130, y0: 92, y1: 562 };
export const FLOOR_Y = 690;

export function drawRoom(ctx, state) {
  drawWalls(ctx, state);
  drawFloor(ctx, state);
  drawCeiling(ctx, state);
  drawPorthole(ctx, state);
  drawRug(ctx, state);
  drawHangingLamp(ctx, state);
}

function drawWalls(ctx, state) {
  // Back wall: cold stone, darker toward the floor.
  const g = ctx.createLinearGradient(0, BACK.y0, 0, BACK.y1);
  g.addColorStop(0, state.powerOn ? '#3d4c5e' : '#35424f');
  g.addColorStop(1, '#222b36');
  ctx.fillStyle = g;
  ctx.fillRect(BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0);
  // Stone courses with staggered joints and damp stains.
  const rand = seeded(1893);
  ctx.strokeStyle = 'rgba(10,14,20,0.35)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 9; row++) {
    const y = BACK.y0 + row * 52;
    line(ctx, BACK.x0, y, BACK.x1, y, 'rgba(10,14,20,0.4)', 1.5);
    const offset = row % 2 ? 60 : 0;
    for (let x = BACK.x0 + offset; x < BACK.x1; x += 122) {
      line(ctx, x, y, x, y + 52, 'rgba(10,14,20,0.3)', 1.5);
    }
  }
  for (let i = 0; i < 46; i++) {
    const x = BACK.x0 + rand() * (BACK.x1 - BACK.x0);
    const y = BACK.y0 + rand() * (BACK.y1 - BACK.y0);
    ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${0.025 + rand() * 0.04})`;
    ctx.fillRect(x, y, 30 + rand() * 90, 8 + rand() * 26);
  }
  // Damp creeping up from the floor line.
  const damp = ctx.createLinearGradient(0, BACK.y1 - 90, 0, BACK.y1);
  damp.addColorStop(0, 'rgba(8,20,18,0)');
  damp.addColorStop(1, 'rgba(8,20,18,0.55)');
  ctx.fillStyle = damp;
  ctx.fillRect(BACK.x0, BACK.y1 - 90, BACK.x1 - BACK.x0, 90);

  // Side walls, converging: the room is small and knows it.
  poly(ctx, [[0, 52], [BACK.x0, BACK.y0], [BACK.x0, BACK.y1], [0, FLOOR_Y]], '#26313d');
  poly(ctx, [[1280, 52], [BACK.x1, BACK.y0], [BACK.x1, BACK.y1], [1280, FLOOR_Y]], '#232d38');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 52); ctx.lineTo(BACK.x0, BACK.y0); ctx.lineTo(BACK.x0, BACK.y1); ctx.lineTo(0, FLOOR_Y);
  ctx.closePath(); ctx.clip();
  for (let i = 0; i < 8; i++) line(ctx, 0, 120 + i * 72, BACK.x0, 132 + i * 56, 'rgba(10,14,20,0.4)', 1.5);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1280, 52); ctx.lineTo(BACK.x1, BACK.y0); ctx.lineTo(BACK.x1, BACK.y1); ctx.lineTo(1280, FLOOR_Y);
  ctx.closePath(); ctx.clip();
  for (let i = 0; i < 8; i++) line(ctx, 1280, 120 + i * 72, BACK.x1, 132 + i * 56, 'rgba(10,14,20,0.4)', 1.5);
  ctx.restore();
  // Skirting boards.
  poly(ctx, [[BACK.x0, BACK.y1 - 16], [BACK.x1, BACK.y1 - 16], [BACK.x1, BACK.y1], [BACK.x0, BACK.y1]], PAL.woodDark);
}

function drawFloor(ctx, state) {
  poly(ctx, [[0, FLOOR_Y], [BACK.x0, BACK.y1], [BACK.x1, BACK.y1], [1280, FLOOR_Y]], '#2e2115');
  const rand = seeded(77);
  // Planks running away from the viewer, widening as they come.
  for (let i = 0; i <= 14; i++) {
    const bx = BACK.x0 + (i / 14) * (BACK.x1 - BACK.x0);
    const fx = (i / 14) * 1280;
    line(ctx, bx, BACK.y1, fx, FLOOR_Y, 'rgba(8,5,2,0.65)', 2);
  }
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    const y = BACK.y1 + (FLOOR_Y - BACK.y1) * t * t;
    const x0 = BACK.x0 * (1 - t * t);
    const x1 = 1280 - (1280 - BACK.x1) * (1 - t * t);
    line(ctx, x0, y, x1, y, 'rgba(8,5,2,0.4)', 1.5);
  }
  for (let i = 0; i < 60; i++) {
    const x = rand() * 1280;
    const y = BACK.y1 + rand() * (FLOOR_Y - BACK.y1);
    ctx.fillStyle = `rgba(255,220,170,${0.02 + rand() * 0.035})`;
    ctx.fillRect(x, y, 24 + rand() * 70, 2.5);
  }
  // Cold light pooling under the porthole.
  glow(ctx, 318, 600, 210, 'rgba(120,170,200,0.10)');
  if (state.doorOpen) glow(ctx, 1020, 610, 300, 'rgba(255,205,140,0.20)');
}

function drawCeiling(ctx, state) {
  poly(ctx, [[0, 52], [1280, 52], [BACK.x1, BACK.y0], [BACK.x0, BACK.y0]], '#1b222c');
  // Beams.
  for (const bx of [330, 640, 950]) {
    const topX = bx + (bx - 640) * 0.28;
    poly(ctx, [[topX - 17, 52], [topX + 17, 52], [bx + 13, BACK.y0], [bx - 13, BACK.y0]], '#241a10');
    poly(ctx, [[topX - 17, 52], [topX - 8, 52], [bx - 5, BACK.y0], [bx - 13, BACK.y0]], '#31241a');
  }
}

// The round window: storm sea, the dark tower, rain on glass, lightning.
function drawPorthole(ctx, state) {
  const cx = 304, cy = 226, r = 76;
  // Brass rim with bolts.
  circle(ctx, cx, cy, r + 13, '#4a3a20');
  circle(ctx, cx, cy, r + 9, PAL.brass);
  circle(ctx, cx, cy, r + 3, '#6e5326');
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    circle(ctx, cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), 3.2, '#3c2f18');
    circle(ctx, cx + Math.cos(a) * (r + 6) - 1, cy + Math.sin(a) * (r + 6) - 1, 1.2, PAL.brassLight);
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // Night sky and sea.
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, state.doorOpen ? '#5a6d84' : '#16283a');
  sky.addColorStop(0.52, state.doorOpen ? '#8b9aa8' : '#1d3d52');
  sky.addColorStop(0.54, PAL.sea);
  sky.addColorStop(1, PAL.seaDeep);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (state.lightning > 0.03) {
    ctx.fillStyle = `rgba(210,228,255,${state.lightning * 0.55})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // The tower across the yard, dark — the reason to get out.
  const tx = cx + 34, ty = cy + 6;
  poly(ctx, [[tx - 11, ty], [tx - 7, ty - 62], [tx + 7, ty - 62], [tx + 11, ty]], '#10161f');
  poly(ctx, [[tx - 9, ty - 62], [tx + 9, ty - 62], [tx + 6, ty - 76], [tx - 6, ty - 76]], '#0b1017');
  // Pale bands so it reads as a tower, not a sail.
  ctx.fillStyle = 'rgba(190,205,218,0.35)';
  ctx.fillRect(tx - 8.6, ty - 44, 17.2, 5);
  ctx.fillRect(tx - 9.8, ty - 22, 19.6, 5);
  ctx.fillStyle = state.won ? '#ffd98a' : '#1c2733';
  ctx.fillRect(tx - 4.5, ty - 73, 9, 9);
  if (state.won) glow(ctx, tx, ty - 68, 46, 'rgba(255,215,140,0.5)');
  // Waves shouldering in, foam crests moving with time.
  for (let row = 0; row < 4; row++) {
    const wy = cy + 14 + row * 17;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 6) {
      const y = wy + Math.sin(x * 0.055 + state.t * (1.6 + row * 0.35) + row * 2.1) * (3 + row);
      if (x === cx - r) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(188,216,221,${0.5 - row * 0.09})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Rain streaking the glass.
  const rand = seeded(4242);
  ctx.strokeStyle = 'rgba(200,225,240,0.4)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) {
    const rx = cx - r + rand() * r * 2;
    const speed = 60 + rand() * 90;
    const ry = cy - r + ((rand() * r * 2 + state.t * speed) % (r * 2));
    line(ctx, rx, ry, rx - 3, ry + 11, 'rgba(200,225,240,0.35)', 1.2);
  }
  // Condensation at the rim.
  ring(ctx, cx, cy, r - 5, 'rgba(190,220,235,0.18)', 9);
  ctx.restore();
  ring(ctx, cx, cy, r, 'rgba(0,0,0,0.45)', 2);
}

function drawRug(ctx, state) {
  // A worn rug, perspective trapezoid, pattern faded to ghosts.
  poly(ctx, [[500, 598], [800, 598], [872, 676], [428, 676]], '#4a2e33');
  poly(ctx, [[516, 606], [784, 606], [844, 668], [456, 668]], '#5a383e');
  poly(ctx, [[548, 616], [752, 616], [798, 660], [502, 660]], '#46303a');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(500, 598); ctx.lineTo(800, 598); ctx.lineTo(872, 676); ctx.lineTo(428, 676);
  ctx.closePath(); ctx.clip();
  const rand = seeded(31);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(230,205,170,${0.025 + rand() * 0.04})`;
    const x = 470 + rand() * 360, y = 602 + rand() * 68;
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + rand() * 22, 3 + rand() * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// The swinging oil lamp: the room's one warm heart, and it will not sit still.
export function lampPosition(state) {
  const swing = Math.sin(state.t * 0.9) * 0.055;
  const pivotX = 588, pivotY = 56, len = 104;
  return { x: pivotX + Math.sin(swing) * len, y: pivotY + Math.cos(swing) * len, pivotX, pivotY };
}

function drawHangingLamp(ctx, state) {
  const { x, y, pivotX, pivotY } = lampPosition(state);
  const flicker = 0.92 + Math.sin(state.t * 11) * 0.03 + Math.sin(state.t * 23 + 1) * 0.025;
  glow(ctx, x, y + 6, 330 * flicker, PAL.lampGlow);
  glow(ctx, x, y + 6, 120 * flicker, 'rgba(255,190,100,0.20)');
  line(ctx, pivotX, pivotY, x, y - 16, '#14181e', 2.5);
  // Cap, glass chimney, flame, base.
  poly(ctx, [[x - 15, y - 12], [x + 15, y - 12], [x + 8, y - 24], [x - 8, y - 24]], PAL.ironLight);
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 13, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,205,130,0.28)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const flameH = 15 * flicker;
  ctx.beginPath();
  ctx.moveTo(x, y + 12 - flameH);
  ctx.quadraticCurveTo(x + 6, y + 8, x, y + 13);
  ctx.quadraticCurveTo(x - 6, y + 8, x, y + 12 - flameH);
  ctx.fillStyle = '#ffd98a';
  ctx.fill();
  circle(ctx, x, y + 9, 3.4, '#fff3d0');
  poly(ctx, [[x - 14, y + 20], [x + 14, y + 20], [x + 10, y + 30], [x - 10, y + 30]], PAL.brass);
}

// Vignette, dust in the lamplight, and the lightning wash over everything.
export function drawAtmosphere(ctx, state) {
  const v = ctx.createRadialGradient(640, 380, 340, 640, 400, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,4,8,0.52)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 52, 1280, FLOOR_Y - 52);
  const rand = seeded(999);
  for (let i = 0; i < 34; i++) {
    const bx = 200 + rand() * 880;
    const by = 120 + rand() * 460;
    const drift = Math.sin(state.t * 0.24 + i * 1.7) * 14;
    const fall = (state.t * (2 + rand() * 3) + i * 37) % 60;
    ctx.fillStyle = `rgba(255,225,180,${0.05 + rand() * 0.08})`;
    circle(ctx, bx + drift, by + fall - 30, 1.1 + rand() * 1.4, ctx.fillStyle);
  }
  if (state.lightning > 0.02) {
    ctx.fillStyle = `rgba(190,214,245,${clamp(state.lightning, 0, 1) * 0.13})`;
    ctx.fillRect(0, 52, 1280, FLOOR_Y - 52);
  }
}
