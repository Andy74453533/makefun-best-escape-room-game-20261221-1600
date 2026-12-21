// panels.js — the close-ups: pinned note, tide chart, keeper's logbook,
// stopped clock, the door keypad, the strongbox dials, help, and the dawn.
// Each panel dims the room but leaves the inventory bar in sight.

import { PAL, poly, line, circle, ring, rr, fillRR, text, glow, seeded } from './draw-util.js';
import { CARVED_YEAR } from './puzzles.js';
import { drawItemIcon } from './inventory.js';

const PANEL = { x: 330, y: 96, w: 620, h: 500 };
const KEYPAD_PANEL = { x: 430, y: 104, w: 420, h: 520 };
const DIAL_PANEL = { x: 360, y: 130, w: 560, h: 440 };

function panelBox(state) {
  if (state.panel === 'keypad') return KEYPAD_PANEL;
  if (state.panel === 'dial') return DIAL_PANEL;
  return PANEL;
}

// Clickable regions inside the open panel: {id, rect}. main.js routes them.
export function panelButtons(state) {
  if (!state.panel) return [];
  const box = panelBox(state);
  const buttons = [{ id: 'close', rect: [box.x + box.w - 46, box.y + 12, 34, 34] }];
  if (state.panel === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
    keys.forEach((k, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      buttons.push({ id: `key:${k}`, rect: [box.x + 62 + col * 104, box.y + 196 + row * 72, 92, 60] });
    });
  }
  if (state.panel === 'dial') {
    for (let i = 0; i < 3; i++) {
      const dx = box.x + box.w / 2 - 150 + i * 108;
      buttons.push({ id: `dial:${i}:1`, rect: [dx, box.y + 150, 92, 44] });
      buttons.push({ id: `dial:${i}:-1`, rect: [dx, box.y + 322, 92, 44] });
    }
  }
  if (state.panel === 'win') {
    buttons.push({ id: 'restart', rect: [box.x + box.w / 2 - 110, box.y + box.h - 92, 220, 52] });
  }
  return buttons;
}

export function drawPanel(ctx, state) {
  if (!state.panel) return;
  ctx.fillStyle = 'rgba(4,7,11,0.62)';
  ctx.fillRect(0, 52, 1280, 638);
  const box = panelBox(state);
  // Shake on a wrong code.
  const shake = state.panel === 'keypad' ? state.keypadShake : state.panel === 'dial' ? state.dialShake : 0;
  const ox = shake > 0 ? Math.sin(state.t * 60) * 7 * shake : 0;
  ctx.save();
  ctx.translate(ox, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, box.x + 6, box.y + 10, box.w, box.h, 16);
  ctx.fill();
  const g = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  g.addColorStop(0, '#1d2631');
  g.addColorStop(1, '#141b24');
  rr(ctx, box.x, box.y, box.w, box.h, 16);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Close button.
  const [cx, cy] = [box.x + box.w - 29, box.y + 29];
  circle(ctx, cx, cy, 16, '#242f3b');
  ring(ctx, cx, cy, 16, 'rgba(201,151,63,0.5)', 1.2);
  line(ctx, cx - 6, cy - 6, cx + 6, cy + 6, PAL.text, 2.2);
  line(ctx, cx + 6, cy - 6, cx - 6, cy + 6, PAL.text, 2.2);

  switch (state.panel) {
    case 'note': drawNotePanel(ctx, box); break;
    case 'poster': drawPosterPanel(ctx, box); break;
    case 'logbook': drawLogbookPanel(ctx, box); break;
    case 'clock': drawClockPanel(ctx, box); break;
    case 'keypad': drawKeypadPanel(ctx, box, state); break;
    case 'dial': drawDialPanel(ctx, box, state); break;
    case 'help': drawHelpPanel(ctx, box); break;
    case 'win': drawWinPanel(ctx, box, state); break;
  }
  ctx.restore();
}

function paperSheet(ctx, box, w = 440, h = 400) {
  const x = box.x + (box.w - w) / 2, y = box.y + 48;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.008);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#ecdcb6');
  g.addColorStop(1, '#d8c294');
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const rand = seeded(8);
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(150,110,55,${0.04 + rand() * 0.06})`;
    ctx.beginPath();
    ctx.ellipse(-w / 2 + rand() * w, -h / 2 + rand() * h, 12 + rand() * 40, 6 + rand() * 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return { x, y, w, h };
}

function handLines(ctx, lines, x, y, { size = 21, gap = 34, color = '#46351d' } = {}) {
  lines.forEach((ln, i) => {
    text(ctx, ln, x, y + i * gap, { size, color, font: '"Segoe Print", "Bradley Hand", Georgia, serif' });
  });
}

function drawNotePanel(ctx, box) {
  text(ctx, 'Pinned above the desk', box.x + box.w / 2, box.y + 30, { size: 16, align: 'center', color: PAL.textDim, spacing: 2 });
  const s = paperSheet(ctx, box, 470, 386);
  circle(ctx, s.x + s.w / 2, s.y + 16, 9, PAL.red);
  circle(ctx, s.x + s.w / 2 - 3, s.y + 13, 3, '#e08a80');
  handLines(ctx, [
    'Relief keeper —',
    '',
    'If the storm has shut you in,',
    'do not fret. The drawer key is',
    'where the tea stays warm.',
    '',
    'Everything else, the logbook',
    'in the drawer will tell you.',
    '',
    'Mind the light. — M.',
  ], s.x + 52, s.y + 66, { size: 23, gap: 33 });
}

function drawPosterPanel(ctx, box) {
  text(ctx, 'Tide chart, tonight', box.x + box.w / 2, box.y + 30, { size: 16, align: 'center', color: PAL.textDim, spacing: 2 });
  const s = paperSheet(ctx, box, 430, 400);
  ctx.strokeStyle = '#7a5c33';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(s.x + 14, s.y + 14, s.w - 28, s.h - 28);
  text(ctx, 'TIDES', s.x + s.w / 2, s.y + 58, { size: 40, align: 'center', color: '#4a3820', weight: '700', spacing: 8 });
  text(ctx, 'the station cove · metres', s.x + s.w / 2, s.y + 92, { size: 16, align: 'center', color: '#6b5433' });
  const rows = [
    ['18:00', '2.84', 'ebb'],
    ['21:00', '3.55', 'flood'],
    ['00:00', '4.17', 'MIDNIGHT — highest'],
    ['03:00', '3.02', 'ebb'],
    ['06:00', '2.41', 'low slack'],
  ];
  rows.forEach(([t, v, note], i) => {
    const ry = s.y + 142 + i * 44;
    if (i === 2) {
      ctx.fillStyle = 'rgba(120,90,40,0.20)';
      ctx.fillRect(s.x + 26, ry - 20, s.w - 52, 40);
      ctx.strokeStyle = 'rgba(122,92,51,0.65)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(s.x + 26, ry - 20, s.w - 52, 40);
    }
    text(ctx, t, s.x + 48, ry, { size: 23, color: '#4a3820', font: 'ui-monospace, monospace' });
    text(ctx, v, s.x + 196, ry, { size: 25, color: '#4a3820', font: 'ui-monospace, monospace', weight: i === 2 ? '700' : '' });
    text(ctx, note, s.x + 268, ry, { size: 15, color: '#6b5433' });
  });
  ctx.beginPath();
  for (let px = s.x + 36; px <= s.x + s.w - 36; px += 5) {
    const py = s.y + s.h - 40 + Math.sin((px - s.x) * 0.07) * 6;
    if (px === s.x + 36) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#3d6a80';
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

function drawLogbookPanel(ctx, box) {
  text(ctx, "The keeper's logbook — last entries", box.x + box.w / 2, box.y + 30, { size: 16, align: 'center', color: PAL.textDim, spacing: 2 });
  const s = paperSheet(ctx, box, 520, 404);
  line(ctx, s.x + s.w / 2, s.y + 18, s.x + s.w / 2, s.y + s.h - 18, 'rgba(122,92,51,0.45)', 2);
  handLines(ctx, [
    '11:47 — Light out. Fuse gone,',
    'and the spare is in the',
    'strongbox, as always.',
    '',
    'Strongbox: the midnight tide,',
    'point dropped. Haul it up',
    'with the winch first.',
  ], s.x + 34, s.y + 56, { size: 18.5, gap: 30 });
  handLines(ctx, [
    'Door: two bolts. The iron key',
    'is with the fuse.',
    '',
    'Keypad takes the year over',
    'the door, read backwards —',
    'the way the sea reads it.',
    '',
    'Light it before dawn. — M.',
  ], s.x + s.w / 2 + 26, s.y + 56, { size: 18.5, gap: 30 });
}

function drawClockPanel(ctx, box) {
  text(ctx, 'The wall clock', box.x + box.w / 2, box.y + 30, { size: 16, align: 'center', color: PAL.textDim, spacing: 2 });
  const cx = box.x + box.w / 2, cy = box.y + 238, r = 148;
  circle(ctx, cx + 5, cy + 7, r + 10, 'rgba(0,0,0,0.45)');
  circle(ctx, cx, cy, r + 10, PAL.woodDark);
  circle(ctx, cx, cy, r, '#e3d5b2');
  ring(ctx, cx, cy, r - 8, 'rgba(90,64,32,0.5)', 2);
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30), { size: 21, align: 'center', color: '#4a3820', weight: '700' });
  });
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 76, cy + Math.sin(hourA) * 76, '#2c2114', 9);
  line(ctx, cx, cy, cx + Math.cos(minA) * 116, cy + Math.sin(minA) * 116, '#2c2114', 6);
  circle(ctx, cx, cy, 9, PAL.brass);
  text(ctx, 'Stopped at 11:47 — the moment the light went out. It is not a code; it is a timestamp.', cx, box.y + box.h - 34, { size: 16.5, align: 'center', color: PAL.textDim });
}

function drawKeypadPanel(ctx, box, state) {
  text(ctx, 'Door keypad', box.x + box.w / 2, box.y + 32, { size: 17, align: 'center', color: PAL.textDim, spacing: 2 });
  const px = box.x + 52, py = box.y + 56, pw = box.w - 104, ph = box.h - 84;
  fillRR(ctx, px, py, pw, ph, 16, '#202933');
  ctx.strokeStyle = 'rgba(160,175,190,0.35)';
  ctx.lineWidth = 1.6;
  rr(ctx, px, py, pw, ph, 16);
  ctx.stroke();
  // Display: four slots, filled as you type; green when the bolt draws.
  const dispColor = state.keypadBolt ? '#1d3a26' : '#2c2110';
  fillRR(ctx, px + 26, py + 24, pw - 52, 66, 9, dispColor);
  glow(ctx, px + pw / 2, py + 57, 130, state.keypadBolt ? 'rgba(87,176,106,0.20)' : 'rgba(255,180,84,0.16)');
  if (state.keypadBolt) {
    text(ctx, 'BOLT DRAWN', px + pw / 2, py + 58, { size: 27, align: 'center', color: '#8fd79e', font: 'ui-monospace, monospace', weight: '700', spacing: 3 });
  } else {
    for (let i = 0; i < 4; i++) {
      const sx = px + pw / 2 - 84 + i * 56;
      const ch = state.keypadEntry[i] ?? '·';
      text(ctx, ch, sx, py + 58, { size: 40, align: 'center', color: state.keypadEntry[i] ? '#ffb454' : 'rgba(255,180,84,0.35)', font: 'ui-monospace, monospace', weight: '700' });
      line(ctx, sx - 16, py + 80, sx + 16, py + 80, 'rgba(255,180,84,0.4)', 2);
    }
  }
  text(ctx, `the year over the door is ${CARVED_YEAR}`, px + pw / 2, py + 112, { size: 15, align: 'center', color: PAL.textDim });
  // Keys.
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  keys.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const kx = box.x + 62 + col * 104, ky = box.y + 196 + row * 72;
    const special = k === 'C' || k === '↵';
    fillRR(ctx, kx, ky + 3, 92, 60, 10, '#11161e');
    fillRR(ctx, kx, ky, 92, 60, 10, special ? '#33302a' : '#2e3947');
    ctx.strokeStyle = 'rgba(200,215,230,0.20)';
    ctx.lineWidth = 1.2;
    rr(ctx, kx, ky, 92, 60, 10);
    ctx.stroke();
    text(ctx, k, kx + 46, ky + 31, { size: 27, align: 'center', color: special ? PAL.brassLight : PAL.text, font: 'ui-monospace, monospace', weight: '700' });
  });
}

function drawDialPanel(ctx, box, state) {
  text(ctx, 'The strongbox — three dials', box.x + box.w / 2, box.y + 34, { size: 17, align: 'center', color: PAL.textDim, spacing: 2 });
  // The box itself, big.
  const bx = box.x + 60, by = box.y + 118, bw = box.w - 120, bh = 262;
  fillRR(ctx, bx, by, bw, bh, 14, '#2c343d');
  fillRR(ctx, bx, by, bw, 40, 14, '#39424c');
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 8, by + 8, bw - 16, bh - 16);
  for (const [rx, ry] of [[bx + 20, by + 20], [bx + bw - 20, by + 20], [bx + 20, by + bh - 20], [bx + bw - 20, by + bh - 20]]) {
    circle(ctx, rx, ry, 5, PAL.brass);
  }
  ctx.beginPath();
  ctx.arc(box.x + box.w / 2, by - 2, 42, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#454f59';
  ctx.lineWidth = 9;
  ctx.stroke();
  if (state.strongboxOpen) {
    fillRR(ctx, bx + 30, by + 58, bw - 60, bh - 92, 8, '#10151c');
    drawItemIcon(ctx, 'fuse', box.x + box.w / 2 - 70, by + 140, 1.7);
    drawItemIcon(ctx, 'key-iron', box.x + box.w / 2 + 70, by + 140, 1.7);
    text(ctx, 'A glass fuse and the iron door key. Taken.', box.x + box.w / 2, by + bh - 52, { size: 18, align: 'center', color: PAL.brassLight });
    return;
  }
  for (let i = 0; i < 3; i++) {
    const dx = box.x + box.w / 2 - 150 + i * 108;
    // Up / down chevron buttons.
    for (const [dy, dir] of [[150, 1], [322, -1]]) {
      fillRR(ctx, dx, box.y + dy, 92, 44, 9, '#242f3b');
      ctx.strokeStyle = 'rgba(201,151,63,0.45)';
      ctx.lineWidth = 1.3;
      rr(ctx, dx, box.y + dy, 92, 44, 9);
      ctx.stroke();
      const cxp = dx + 46, cyp = box.y + dy + 22;
      poly(ctx, dir > 0
        ? [[cxp - 13, cyp + 7], [cxp + 13, cyp + 7], [cxp, cyp - 9]]
        : [[cxp - 13, cyp - 7], [cxp + 13, cyp - 7], [cxp, cyp + 9]], PAL.brassLight);
    }
    // The dial window with its neighbours ghosting above and below.
    const wy = box.y + 202;
    fillRR(ctx, dx, wy, 92, 112, 10, '#141a21');
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 2;
    rr(ctx, dx, wy, 92, 112, 10);
    ctx.stroke();
    const cur = state.dials[i];
    text(ctx, String((cur + 9) % 10), dx + 46, wy + 24, { size: 30, align: 'center', color: 'rgba(232,188,98,0.30)', font: 'ui-monospace, monospace' });
    text(ctx, String(cur), dx + 46, wy + 58, { size: 56, align: 'center', color: PAL.brassLight, font: 'ui-monospace, monospace', weight: '700' });
    text(ctx, String((cur + 1) % 10), dx + 46, wy + 94, { size: 30, align: 'center', color: 'rgba(232,188,98,0.30)', font: 'ui-monospace, monospace' });
    line(ctx, dx + 8, wy + 38, dx + 84, wy + 38, 'rgba(201,151,63,0.35)', 1.2);
    line(ctx, dx + 8, wy + 80, dx + 84, wy + 80, 'rgba(201,151,63,0.35)', 1.2);
  }
  text(ctx, '“the midnight tide, point dropped” — click ▲▼ or use the mouse wheel', box.x + box.w / 2, box.y + box.h - 30, { size: 15.5, align: 'center', color: PAL.textDim });
}

function drawHelpPanel(ctx, box) {
  text(ctx, 'How to play', box.x + box.w / 2, box.y + 38, { size: 24, align: 'center', weight: '700', spacing: 2 });
  const lines = [
    'You are the relief keeper, shut in the cabin by the storm.',
    'The iron door has two bolts; the tower across the yard is dark.',
    '',
    '· Click objects to search and read them. Hovering names them.',
    '· Click a found item to take it in hand, then click where to use it.',
    '· Three locks chain together: a drawer, a strongbox, the door.',
    '· Every code is written somewhere in this one room.',
    '· Keypad: type digits. Dials: ▲▼ buttons or the mouse wheel.',
    '· Keys 1–6 select inventory. H asks for a hint, Esc closes a panel.',
    '· A hint only wakes once you have stalled — the room teaches first.',
  ];
  lines.forEach((ln, i) => {
    text(ctx, ln, box.x + 64, box.y + 104 + i * 38, { size: 18.5, color: i < 2 ? PAL.brassLight : PAL.text });
  });
}

function drawWinPanel(ctx, box, state) {
  // Dawn over the yard, inside the panel.
  const ix = box.x + 36, iy = box.y + 36, iw = box.w - 72, ih = 250;
  const g = ctx.createLinearGradient(0, iy, 0, iy + ih);
  g.addColorStop(0, '#7d94a8');
  g.addColorStop(0.6, '#e8c898');
  g.addColorStop(1, '#c9a877');
  rr(ctx, ix, iy, iw, ih, 12);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  rr(ctx, ix, iy, iw, ih, 12);
  ctx.clip();
  circle(ctx, ix + iw - 120, iy + 78, 34, 'rgba(255,230,180,0.95)');
  glow(ctx, ix + iw - 120, iy + 78, 150, 'rgba(255,215,150,0.55)');
  // The tower, lit at last, beam sweeping.
  const tx = ix + 150, ty = iy + ih - 30;
  poly(ctx, [[tx - 34, ty], [tx - 20, ty - 150], [tx + 20, ty - 150], [tx + 34, ty]], '#3a4149');
  poly(ctx, [[tx - 24, ty - 150], [tx + 24, ty - 150], [tx + 16, ty - 178], [tx - 16, ty - 178]], '#2c333c');
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(tx - 11, ty - 172, 22, 20);
  const beamA = Math.sin(state.t * 0.7) * 0.35;
  ctx.save();
  ctx.translate(tx, ty - 162);
  ctx.rotate(beamA);
  const bg = ctx.createLinearGradient(0, 0, 380, 0);
  bg.addColorStop(0, 'rgba(255,225,160,0.55)');
  bg.addColorStop(1, 'rgba(255,225,160,0)');
  ctx.fillStyle = bg;
  poly(ctx, [[10, -8], [380, -46], [380, 46], [10, 8]], bg);
  ctx.restore();
  poly(ctx, [[ix, iy + ih], [ix + iw, iy + ih], [ix + iw, iy + ih - 34], [ix, iy + ih - 58]], '#5a5148');
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = ix + 260; px <= ix + iw - 10; px += 6) {
      const py = iy + ih - 44 - i * 12 + Math.sin(px * 0.05 + state.t * 1.4 + i) * 3;
      if (px === ix + 260) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(240,248,250,${0.6 - i * 0.15})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
  text(ctx, 'THE LIGHT IS LIT', box.x + box.w / 2, box.y + 320, { size: 34, align: 'center', weight: '700', spacing: 4, color: PAL.paper });
  const mm = Math.floor(state.elapsed / 60), ss = state.elapsed % 60;
  text(ctx, `You escaped in ${mm}:${String(ss).padStart(2, '0')} · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used`, box.x + box.w / 2, box.y + 356, { size: 18, align: 'center', color: PAL.textDim });
  text(ctx, 'Drawer, strongbox, door — three locks, one room, every clue in plain sight.', box.x + box.w / 2, box.y + 384, { size: 16, align: 'center', color: PAL.textDim });
  const [bx, by, bw, bh] = [box.x + box.w / 2 - 110, box.y + box.h - 92, 220, 52];
  fillRR(ctx, bx, by, bw, bh, 10, '#4a3a18');
  rr(ctx, bx, by, bw, bh, 10);
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, 'Keep another watch', bx + bw / 2, by + bh / 2 + 1, { size: 18, align: 'center', weight: '700', color: PAL.brassLight });
}
