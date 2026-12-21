// props-render.js — everything in the cabin you can touch: stove and teapot,
// desk and its locked drawer, tide chart, stopped clock, winch and strongbox,
// fuse box, keypad, and the iron door with its two bolts and carved year.

import { PAL, poly, line, circle, ring, rr, fillRR, text, glow, seeded, clamp } from './draw-util.js';
import { CARVED_YEAR } from './puzzles.js';

export function drawProps(ctx, state) {
  drawCrates(ctx, state);
  drawNote(ctx, state);
  drawPoster(ctx, state);
  drawClock(ctx, state);
  drawShelf(ctx, state);
  drawPainting(ctx, state);
  drawStove(ctx, state);
  drawDesk(ctx, state);
  drawWinchAndHatch(ctx, state);
  drawFuseBox(ctx, state);
  drawDoor(ctx, state);
  drawKeypadProp(ctx, state);
}

// A soft brass outline + label chip over the hovered hotspot.
export function drawHover(ctx, state, hotspot) {
  if (!hotspot || state.panel) return;
  const [x, y, w, h] = hotspot.rect;
  const pulse = 0.55 + Math.sin(state.t * 5) * 0.2;
  ctx.save();
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 10);
  ctx.strokeStyle = `rgba(232,188,98,${pulse})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.restore();
  const label = hotspot.label(state);
  ctx.font = '600 15px Georgia, serif';
  const tw = ctx.measureText(label).width + 22;
  const lx = clamp(x + w / 2 - tw / 2, 8, 1280 - tw - 8);
  const ly = y > 150 ? y - 38 : y + h + 10;
  fillRR(ctx, lx, ly, tw, 28, 7, 'rgba(10,14,20,0.88)');
  rr(ctx, lx, ly, tw, 28, 7);
  ctx.strokeStyle = 'rgba(232,188,98,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, label, lx + tw / 2, ly + 15, { size: 15, align: 'center', weight: '600' });
}

function drawCrates(ctx, state) {
  // Lamp-oil crates and a rope coil on the left wall's floor.
  const crate = (x, y, w, h, tone) => {
    fillRR(ctx, x, y, w, h, 3, tone);
    ctx.strokeStyle = 'rgba(10,6,2,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    line(ctx, x, y, x + w, y + h, 'rgba(10,6,2,0.35)', 3);
    line(ctx, x + w, y, x, y + h, 'rgba(10,6,2,0.35)', 3);
  };
  crate(40, 566, 118, 100, '#4c3822');
  crate(56, 492, 92, 78, '#5a422a');
  text(ctx, 'LAMP OIL', 102, 540, { size: 13, align: 'center', color: 'rgba(230,215,180,0.75)', weight: '700', spacing: 1 });
  text(ctx, CARVED_YEAR, 102, 612, { size: 15, align: 'center', color: 'rgba(230,215,180,0.6)', weight: '700' });
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(196, 648 - i * 7, 34 - i * 5, 11 - i * 2, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 ? '#7a6238' : '#8f7444';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}

function drawNote(ctx, state) {
  const x = 396, y = 292, w = 58, h = 76;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.045);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
  ctx.fillStyle = PAL.paper;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(160,120,60,0.25)';
  ctx.fillRect(-w / 2, h / 2 - 10, w, 10);
  // Handwriting, unreadable at this size — click to read it properly.
  const rand = seeded(12);
  for (let i = 0; i < 6; i++) {
    const ly = -h / 2 + 16 + i * 10;
    line(ctx, -w / 2 + 8, ly, w / 2 - 8 - rand() * 16, ly, 'rgba(70,52,30,0.65)', 1.6);
  }
  circle(ctx, 0, -h / 2 + 5, 4, PAL.red);
  circle(ctx, -1.2, -h / 2 + 3.8, 1.4, '#e08a80');
  ctx.restore();
  if (!state.readNote) glow(ctx, x + w / 2, y + h / 2, 62, 'rgba(255,215,150,0.13)');
}

function drawPoster(ctx, state) {
  const x = 472, y = 142, w = 102, h = 156;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#7a5c33';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  text(ctx, 'TIDES', x + w / 2, y + 22, { size: 17, align: 'center', color: '#4a3820', weight: '700', spacing: 3 });
  text(ctx, '· tonight ·', x + w / 2, y + 40, { size: 11, align: 'center', color: '#6b5433' });
  const rows = [['18:00', '2.84'], ['21:00', '3.55'], ['00:00', '4.17'], ['03:00', '3.02']];
  rows.forEach(([t, v], i) => {
    const ry = y + 66 + i * 22;
    if (i === 2) { // the midnight row, water-stained — the clue in plain sight
      ctx.fillStyle = 'rgba(120,90,40,0.22)';
      ctx.fillRect(x + 9, ry - 10, w - 18, 20);
    }
    text(ctx, t, x + 12, ry, { size: 12, color: '#4a3820', font: 'ui-monospace, monospace' });
    text(ctx, v, x + w - 11, ry, { size: 12.5, align: 'right', color: '#4a3820', font: 'ui-monospace, monospace', weight: i === 2 ? '700' : '' });
  });
  // A little wave doodle along the bottom.
  ctx.beginPath();
  for (let px = x + 12; px <= x + w - 12; px += 4) {
    const py = y + h - 16 + Math.sin((px - x) * 0.22) * 3;
    if (px === x + 12) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#3d6a80';
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

function drawClock(ctx, state) {
  const cx = 652, cy = 204, r = 47;
  circle(ctx, cx + 3, cy + 4, r + 4, 'rgba(0,0,0,0.4)');
  circle(ctx, cx, cy, r + 4, PAL.woodDark);
  circle(ctx, cx, cy, r, '#e3d5b2');
  ring(ctx, cx, cy, r - 3, 'rgba(90,64,32,0.5)', 1.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? r - 13 : r - 9;
    line(ctx, cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5), '#4a3820', i % 3 === 0 ? 2.6 : 1.4);
  }
  // Stopped at 11:47 — the moment the light went out.
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 24, cy + Math.sin(hourA) * 24, '#2c2114', 4.5);
  line(ctx, cx, cy, cx + Math.cos(minA) * 36, cy + Math.sin(minA) * 36, '#2c2114', 3);
  circle(ctx, cx, cy, 4, PAL.brass);
  // Pendulum case below, still.
  fillRR(ctx, cx - 13, cy + r + 2, 26, 34, 4, PAL.woodDark);
  line(ctx, cx, cy + r + 4, cx + 5, cy + r + 26, PAL.brass, 2);
  circle(ctx, cx + 5, cy + r + 28, 6, PAL.brass);
}

function drawShelf(ctx, state) {
  const x = 726, y = 238, w = 152;
  poly(ctx, [[x, y], [x + w, y], [x + w - 8, y + 12], [x + 8, y + 12]], PAL.wood);
  poly(ctx, [[x + 8, y + 12], [x + w - 8, y + 12], [x + w - 8, y + 17], [x + 8, y + 17]], PAL.woodDark);
  const bottle = (bx, bw, bh, color) => {
    fillRR(ctx, bx, y - bh, bw, bh, 3, color);
    fillRR(ctx, bx + bw * 0.32, y - bh - 9, bw * 0.36, 10, 2, color);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(bx + 3, y - bh + 5, 3, bh - 12);
  };
  bottle(x + 12, 20, 44, '#2e4a3a');
  bottle(x + 40, 16, 36, '#5a3a22');
  bottle(x + 64, 22, 50, '#31465e');
  // Oil can with a spout.
  fillRR(ctx, x + 96, y - 34, 30, 34, 4, '#6e5636');
  line(ctx, x + 122, y - 32, x + 140, y - 52, '#8a6c42', 5);
  circle(ctx, x + 111, y - 20, 6, 'rgba(0,0,0,0.25)');
  // Books leaning.
  const bookCols = ['#6e3436', '#33506b', '#51663c'];
  bookCols.forEach((c, i) => {
    ctx.save();
    ctx.translate(x + 134 + i * 2, y);
    ctx.rotate(i === 2 ? 0.16 : 0);
    ctx.fillStyle = c;
    ctx.fillRect(-6, -42 + i * 3, 11, 42 - i * 3);
    ctx.fillStyle = 'rgba(230,215,180,0.5)';
    ctx.fillRect(-6, -36 + i * 3, 11, 2);
    ctx.restore();
  });
}

function drawPainting(ctx, state) {
  const x = 728, y = 272, w = 150, h = 96;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#8a6c34';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#6e5326';
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
  const ix = x + 10, iy = y + 10, iw = w - 20, ih = h - 20;
  const g = ctx.createLinearGradient(0, iy, 0, iy + ih);
  g.addColorStop(0, '#3a4c5e');
  g.addColorStop(0.55, '#5e6a72');
  g.addColorStop(0.58, '#274b5e');
  g.addColorStop(1, '#122c3c');
  ctx.fillStyle = g;
  ctx.fillRect(ix, iy, iw, ih);
  // The ship, heeling; the lighthouse behind it, dark.
  const sx = ix + 52, sy = iy + 46;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-0.14);
  poly(ctx, [[-30, 0], [30, 0], [20, 13], [-20, 13]], '#241a12');
  line(ctx, 0, 0, 0, -38, '#241a12', 3);
  poly(ctx, [[2, -36], [2, -4], [24, -4]], '#cfc3a4');
  poly(ctx, [[-2, -32], [-2, -4], [-20, -4]], '#b8ab8c');
  ctx.restore();
  poly(ctx, [[ix + iw - 26, iy + 44], [ix + iw - 21, iy + 12], [ix + iw - 13, iy + 12], [ix + iw - 9, iy + 44]], '#141c26');
  ctx.fillStyle = '#0e141c';
  ctx.fillRect(ix + iw - 20, iy + 6, 7, 7);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = ix + 4; px <= ix + iw - 4; px += 5) {
      const py = iy + ih - 8 - i * 8 + Math.sin(px * 0.14 + i * 2) * 2.6;
      if (px === ix + 4) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(200,225,230,${0.55 - i * 0.14})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function drawStove(ctx, state) {
  const x = 182, y = 414, w = 88, h = 150;
  // Pipe up into the dark, clear of the porthole.
  fillRR(ctx, x + 4, 150, 24, y - 140, 4, '#2a2f36');
  fillRR(ctx, x + 4, 150, 7, y - 140, 4, '#3c454e');
  for (let i = 0; i < 4; i++) line(ctx, x + 4, 196 + i * 58, x + 28, 196 + i * 58, 'rgba(0,0,0,0.5)', 3);
  // Body, belly door with ember glow, legs.
  fillRR(ctx, x, y, w, h - 18, 10, '#262c33');
  fillRR(ctx, x, y, w, 14, 7, '#39424c');
  const ember = 0.75 + Math.sin(state.t * 2.6) * 0.12 + Math.sin(state.t * 7.3) * 0.06;
  glow(ctx, x + w / 2, y + 78, 66, `rgba(255,120,50,${0.16 * ember})`);
  fillRR(ctx, x + 16, y + 44, w - 32, 68, 8, '#1a1f25');
  ctx.strokeStyle = '#454f59';
  ctx.lineWidth = 2;
  rr(ctx, x + 16, y + 44, w - 32, 68, 8);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    fillRR(ctx, x + 24, y + 58 + i * 18, w - 48, 7, 3, `rgba(255,${110 + i * 30},40,${0.75 * ember})`);
  }
  circle(ctx, x + w - 24, y + 78, 5, PAL.brass);
  for (const lx of [x + 10, x + w - 18]) poly(ctx, [[lx, y + h - 18], [lx + 8, y + h - 18], [lx + 6, y + h], [lx + 2, y + h]], '#1a1f25');
  // The teapot, keeping the secret warm.
  const tx = x + w / 2, ty = y - 2;
  ctx.beginPath();
  ctx.ellipse(tx, ty - 16, 27, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4e5a63';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(tx - 8, ty - 24, 12, 8, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.fill();
  poly(ctx, [[tx + 22, ty - 22], [tx + 40, ty - 34], [tx + 42, ty - 27], [tx + 26, ty - 12]], '#434e57');
  ctx.beginPath();
  ctx.arc(tx - 27, ty - 18, 11, Math.PI * 0.6, Math.PI * 1.65);
  ctx.strokeStyle = '#39424c';
  ctx.lineWidth = 5;
  ctx.stroke();
  circle(ctx, tx, ty - 36, 6, '#39424c');
  circle(ctx, tx, ty - 40, 3.4, PAL.brass);
  // Steam, if the key is still in there keeping warm.
  if (!state.tookBrassKey) {
    for (let i = 0; i < 3; i++) {
      const ph = (state.t * 0.5 + i / 3) % 1;
      ctx.beginPath();
      ctx.ellipse(tx + 40 + Math.sin(ph * 9 + i) * 3, ty - 38 - ph * 34, 3 + ph * 6, 5 + ph * 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220,235,245,${0.28 * (1 - ph)})`;
      ctx.fill();
    }
  }
}

function drawDesk(ctx, state) {
  const x = 322, y = 446, w = 290;
  // Desk body and top.
  fillRR(ctx, x, y + 16, w, 112, 4, '#4a3520');
  poly(ctx, [[x - 8, y + 18], [x + w + 8, y + 18], [x + w - 4, y], [x + 4, y]], '#6b4d2c');
  poly(ctx, [[x - 8, y + 18], [x + w + 8, y + 18], [x + w + 8, y + 24], [x - 8, y + 24]], '#543c22');
  // Left cupboard doors.
  for (let i = 0; i < 2; i++) {
    fillRR(ctx, x + 14 + i * 66, y + 34, 58, 82, 3, '#41301d');
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 20 + i * 66, y + 40, 46, 70);
    circle(ctx, x + 62 + i * 66, y + 76, 3.6, PAL.brass);
  }
  // The drawer: shut, or slid open on its runners.
  const dx = 472, dy = 472, dw = 120, dh = 56;
  const slide = state.drawerSlide;
  if (slide > 0.02) {
    // The dark cavity the drawer slid out of, and its tray toward the viewer.
    fillRR(ctx, dx, dy, dw, 20 * slide, 3, '#140d07');
    poly(ctx, [[dx, dy + dh], [dx + dw, dy + dh], [dx + dw - 10, dy + dh + 26 * slide], [dx + 10, dy + dh + 26 * slide]], '#33261a');
    poly(ctx, [[dx + 8, dy + dh - 4], [dx + dw - 8, dy + dh - 4], [dx + dw - 14, dy + dh + 20 * slide], [dx + 14, dy + dh + 20 * slide]], '#241a10');
  }
  fillRR(ctx, dx, dy + slide * 17, dw, dh, 3, state.drawerOpen ? '#5d4429' : '#503a22');
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(dx + 7, dy + 7 + slide * 17, dw - 14, dh - 14);
  // Drawer pull + keyhole.
  ctx.beginPath();
  ctx.arc(dx + dw / 2, dy + 24 + slide * 17, 11, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  circle(ctx, dx + dw / 2, dy + 40 + slide * 17, 4, '#17110a');
  fillRR(ctx, dx + dw / 2 - 2, dy + 40 + slide * 17, 4, 8, 2, '#17110a');
  // On top: charts, ink, a cold cup, the desk lamp.
  ctx.save();
  ctx.translate(392, y - 4);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(-52, -6, 104, 12);
  ctx.strokeStyle = 'rgba(90,64,32,0.6)';
  ctx.beginPath();
  for (let px = -48; px <= 48; px += 6) {
    const py = Math.sin(px * 0.09) * 2.4;
    if (px === -48) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  fillRR(ctx, 452, y - 14, 13, 14, 2, '#1e2a38');
  circle(ctx, 458, y - 14, 5, '#0e141c');
  fillRR(ctx, 566, y - 16, 20, 16, 3, '#7d8a92');
  ctx.beginPath();
  ctx.arc(588, y - 8, 6, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#7d8a92';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Desk lamp with a green shade.
  line(ctx, 344, y, 344, y - 44, PAL.brass, 4);
  poly(ctx, [[322, y - 40], [366, y - 40], [356, y - 62], [332, y - 62]], '#2e5a44');
  glow(ctx, 344, y - 34, 92, 'rgba(255,205,130,0.13)');
  circle(ctx, 344, y - 40, 5, '#ffe2ae');
  // Chair in front of the desk, turned a little, as if someone left in a hurry.
  ctx.save();
  ctx.translate(404, 612);
  ctx.rotate(0.05);
  fillRR(ctx, -40, -92, 80, 15, 5, PAL.woodDark);
  for (const bx of [-34, -12, 10, 28]) fillRR(ctx, bx, -79, 7, 62, 3, PAL.wood);
  fillRR(ctx, -44, -18, 88, 13, 4, PAL.wood);
  for (const lx of [-38, 30]) fillRR(ctx, lx, -5, 8, 50, 3, PAL.woodDark);
  ctx.restore();
}

function drawWinchAndHatch(ctx, state) {
  // Hatch frame in the wall.
  const hx = 768, hy = 390, hw = 110, hh = 174;
  fillRR(ctx, hx - 6, hy - 6, hw + 12, hh + 12, 5, PAL.woodDark);
  const shaft = ctx.createLinearGradient(0, hy, 0, hy + hh);
  shaft.addColorStop(0, '#0a0e13');
  shaft.addColorStop(1, '#05070a');
  ctx.fillStyle = shaft;
  ctx.fillRect(hx, hy, hw, hh);
  // Rope from the winch down to whatever hangs below.
  const boxY = hy + hh - 66 * state.boxRise - 8;
  line(ctx, hx + hw / 2, hy, hx + hw / 2, Math.max(hy, boxY), '#8f7444', 2.5);
  if (state.boxRise > 0.02) drawStrongbox(ctx, hx + 9, boxY, hw - 18, 62, state);
  else {
    // A shape in the dark, far below.
    ctx.fillStyle = 'rgba(120,140,160,0.10)';
    ctx.fillRect(hx + 14, hy + hh - 34, hw - 28, 30);
    text(ctx, '?', hx + hw / 2, hy + hh - 52, { size: 20, align: 'center', color: 'rgba(200,215,230,0.28)', weight: '700' });
  }
  // Hatch doors, swung open.
  poly(ctx, [[hx - 6, hy - 6], [hx - 34, hy + 12], [hx - 34, hy + hh - 16], [hx - 6, hy + hh + 6]], '#41301d');
  poly(ctx, [[hx + hw + 6, hy - 6], [hx + hw + 34, hy + 12], [hx + hw + 34, hy + hh - 16], [hx + hw + 6, hy + hh + 6]], '#41301d');

  // The winch wheel beside it.
  const wx = 724, wy = 472, wr = 34;
  fillRR(ctx, wx - 8, wy + 20, 16, 74, 3, PAL.woodDark);
  ring(ctx, wx, wy, wr, '#39424c', 7);
  ring(ctx, wx, wy, wr - 4, 'rgba(255,255,255,0.10)', 2);
  const spin = state.boxRise * Math.PI * 5;
  for (let i = 0; i < 4; i++) {
    const a = spin + (i / 4) * Math.PI * 2 + 0.4;
    line(ctx, wx, wy, wx + Math.cos(a) * (wr - 3), wy + Math.sin(a) * (wr - 3), '#2c343d', 5);
  }
  circle(ctx, wx, wy, 9, PAL.ironLight);
  if (state.crankFitted) {
    // The crank, seated, handle out toward the player.
    const a = spin + 0.4;
    const ex = wx + Math.cos(a) * (wr + 12), ey = wy + Math.sin(a) * (wr + 12);
    line(ctx, wx, wy, ex, ey, PAL.brass, 5);
    circle(ctx, ex, ey, 6, PAL.woodLight);
    circle(ctx, ex - 2, ey - 2, 2, '#a87f4e');
  } else {
    fillRR(ctx, wx - 5, wy - 5, 10, 10, 2, '#0d1117');
  }
  // Rope from wheel to hatch.
  line(ctx, wx + 20, wy - 26, hx + 10, hy + 16, '#8f7444', 2.5);
}

export function drawStrongbox(ctx, x, y, w, h, state) {
  fillRR(ctx, x, y, w, h, 5, '#2c343d');
  fillRR(ctx, x, y, w, 12, 5, '#39424c');
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  for (const [rx, ry] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
    circle(ctx, rx, ry, 2.6, PAL.brass);
  }
  if (state.strongboxOpen) {
    fillRR(ctx, x + 8, y + 16, w - 16, h - 24, 3, '#10151c');
    text(ctx, 'empty', x + w / 2, y + h / 2 + 6, { size: 13, align: 'center', color: 'rgba(200,215,230,0.4)' });
  } else {
    // Three dial windows showing the current numbers.
    for (let i = 0; i < 3; i++) {
      const dx = x + w / 2 - 36 + i * 26;
      fillRR(ctx, dx, y + 22, 22, 28, 3, '#141a21');
      ctx.strokeStyle = PAL.brass;
      ctx.lineWidth = 1.4;
      rr(ctx, dx, y + 22, 22, 28, 3);
      ctx.stroke();
      text(ctx, String(state.dials[i]), dx + 11, y + 37, { size: 19, align: 'center', color: PAL.brassLight, font: 'ui-monospace, monospace', weight: '700' });
    }
  }
  // Carry handle.
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 2, 15, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#454f59';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawFuseBox(ctx, state) {
  const x = 888, y = 300, w = 42, h = 84;
  fillRR(ctx, x, y, w, h, 4, '#333c46');
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  // Two fuse slots; one blackened, one (once replaced) glowing.
  for (let i = 0; i < 2; i++) {
    const fy = y + 18 + i * 30;
    fillRR(ctx, x + 9, fy, w - 18, 16, 3, '#141a21');
    const alive = i === 0 || state.powerOn;
    fillRR(ctx, x + 13, fy + 5, w - 26, 6, 3, alive ? '#e8bc62' : '#241d18');
    if (alive && i === 1) glow(ctx, x + w / 2, fy + 8, 34, 'rgba(255,200,110,0.25)');
  }
  circle(ctx, x + w / 2, y + h - 11, 3.4, state.powerOn ? PAL.green : PAL.red);
  if (state.powerOn) glow(ctx, x + w / 2, y + h - 11, 20, 'rgba(87,176,106,0.35)');
  // Conduit running to the keypad.
  line(ctx, x + w, y + 20, 1092, 332, 'rgba(20,26,34,0.8)', 4);
  line(ctx, x + w, y + 20, 1092, 332, 'rgba(120,140,160,0.25)', 1.4);
}

function drawKeypadProp(ctx, state) {
  const x = 1094, y = 316, w = 38, h = 96;
  fillRR(ctx, x - 2, y - 2, w + 4, h + 4, 6, '#171d24');
  fillRR(ctx, x, y, w, h, 5, '#2e3947');
  ctx.strokeStyle = 'rgba(201,151,63,0.4)';
  ctx.lineWidth = 1.2;
  rr(ctx, x, y, w, h, 5);
  ctx.stroke();
  // Display.
  const disp = state.keypadBolt ? PAL.green : state.powerOn ? '#ffb454' : '#1a222c';
  fillRR(ctx, x + 5, y + 6, w - 10, 14, 2, disp);
  if (state.powerOn) glow(ctx, x + w / 2, y + 13, 30, state.keypadBolt ? 'rgba(87,176,106,0.30)' : 'rgba(255,180,84,0.28)');
  if (state.powerOn) text(ctx, state.keypadBolt ? 'OPEN' : '····', x + w / 2, y + 14, { size: 9, align: 'center', color: '#1c1408', font: 'ui-monospace, monospace', weight: '700' });
  // 3x4 keys.
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = x + 5 + c * 10, ky = y + 26 + r * 16;
      fillRR(ctx, kx, ky, 8, 12, 2, state.powerOn ? '#46545f' : '#3d4854');
      circle(ctx, kx + 4, ky + 6, 1.3, state.powerOn ? 'rgba(255,220,170,0.85)' : 'rgba(220,232,242,0.45)');
    }
  }
}

function drawDoor(ctx, state) {
  const x = 952, y = 176, w = 130, h = 388;
  // Stone arch and the carved year — the clue, in plain sight.
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h);
  ctx.lineTo(x - 14, y + 58);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 14, y + 58);
  ctx.lineTo(x + w + 14, y + h);
  ctx.closePath();
  ctx.fillStyle = '#2b3644';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, CARVED_YEAR, x + w / 2, y - 6, { size: 27, align: 'center', color: '#c8b285', weight: '700', spacing: 6 });
  text(ctx, '· EST ·', x + w / 2, y + 17, { size: 10, align: 'center', color: 'rgba(200,178,133,0.65)', spacing: 3 });

  // The opening behind the door: storm dark, or dawn.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 54);
  ctx.quadraticCurveTo(x + w / 2, y - 18, x + w, y + 54);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const dawn = state.doorSwing;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, dawn > 0.05 ? '#a8b8c4' : '#131c26');
  g.addColorStop(0.55, dawn > 0.05 ? '#e8c898' : '#18242f');
  g.addColorStop(1, dawn > 0.05 ? '#c9a877' : '#0d141c');
  ctx.fillStyle = g;
  ctx.fillRect(x, y - 20, w, h + 20);
  if (dawn > 0.05) {
    // Yard, rocks, the tower waiting, first light.
    circle(ctx, x + 88, y + 120, 22, 'rgba(255,226,170,0.9)');
    glow(ctx, x + 88, y + 120, 90, 'rgba(255,215,150,0.5)');
    poly(ctx, [[x + 12, y + h], [x + 26, y + 250], [x + 38, y + 250], [x + 46, y + h]], '#3a4149');
    poly(ctx, [[x + 20, y + 250], [x + 24, y + 168], [x + 36, y + 168], [x + 40, y + 250]], '#454e58');
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x + 26, y + 156, 8, 10);
    poly(ctx, [[x, y + h], [x + w, y + h], [x + w, y + h - 46], [x, y + h - 70]], '#5a5148');
  }
  // The door leaf itself, swinging on its left hinge (foreshortened).
  const swing = state.doorSwing;
  const leafW = w * (1 - swing * 0.86);
  const skew = swing * 26;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 54);
  ctx.quadraticCurveTo(x + leafW / 2, y - 18 + skew * 0.4, x + leafW, y + 54 + skew);
  ctx.lineTo(x + leafW, y + h - skew * 0.5);
  ctx.closePath();
  ctx.clip();
  const dg = ctx.createLinearGradient(x, 0, x + leafW, 0);
  dg.addColorStop(0, '#2e3a34');
  dg.addColorStop(0.7, '#232d28');
  dg.addColorStop(1, '#171f1b');
  ctx.fillStyle = dg;
  ctx.fillRect(x, y - 20, leafW, h + 20);
  // Riveted iron bands and rust weeping down.
  for (const by of [y + 92, y + 212, y + 332]) {
    ctx.fillStyle = '#1c2420';
    ctx.fillRect(x, by, leafW, 20);
    for (let i = 0; i < 6; i++) circle(ctx, x + 12 + i * (leafW - 24) / 5, by + 10, 3, '#46524a');
  }
  const rand = seeded(55);
  for (let i = 0; i < 22; i++) {
    const rx = x + rand() * leafW;
    ctx.fillStyle = `rgba(138,74,43,${0.08 + rand() * 0.16})`;
    ctx.fillRect(rx, y + 60 + rand() * 200, 3 + rand() * 6, 30 + rand() * 90);
  }
  // Porthole in the door, showing the same storm.
  if (swing < 0.5) {
    const px = x + leafW / 2, py = y + 138;
    circle(ctx, px, py, 27, PAL.brass);
    circle(ctx, px, py, 22, dawn > 0.05 ? '#c8d4dc' : '#1d3d52');
    ctx.beginPath();
    for (let wx = px - 20; wx <= px + 20; wx += 4) {
      const wy = py + 8 + Math.sin(wx * 0.16 + state.t * 2) * 3;
      if (wx === px - 20) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
    }
    ctx.strokeStyle = 'rgba(188,216,221,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Wheel handle, keyhole, and the two bolt indicators.
  if (swing < 0.6) {
    const wx = x + leafW - 30, wy = y + 262;
    ring(ctx, wx, wy, 24, '#39463e', 6);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + (state.doorUnlocked ? 0.7 : 0);
      line(ctx, wx, wy, wx + Math.cos(a) * 22, wy + Math.sin(a) * 22, '#2c3831', 4.5);
    }
    circle(ctx, wx, wy, 7, PAL.brass);
    circle(ctx, wx, wy + 44, 5.5, '#0d120f');
    fillRR(ctx, wx - 2.5, wy + 44, 5, 11, 2, '#0d120f');
    ring(ctx, wx, wy + 48, 11, 'rgba(201,151,63,0.65)', 2);
  }
  ctx.restore();
  // Bolt lamps on the frame: red held, green drawn.
  const boltLamp = (by, drawn, label) => {
    circle(ctx, x + w - 13, by, 5.5, drawn ? PAL.green : PAL.red);
    ring(ctx, x + w - 13, by, 7.5, 'rgba(0,0,0,0.55)', 1.4);
    if (drawn) glow(ctx, x + w - 13, by, 18, 'rgba(87,176,106,0.4)');
    text(ctx, label, x + w - 13, by + 18, { size: 9.5, align: 'center', color: 'rgba(233,226,208,0.85)', spacing: 1, weight: '700' });
  };
  boltLamp(y + 150, state.keypadBolt, 'CODE');
  boltLamp(y + 338, state.doorUnlocked, 'KEY');
  if (state.doorOpen) glow(ctx, x + w / 2, y + 240, 260, 'rgba(255,210,150,0.16)');
}
