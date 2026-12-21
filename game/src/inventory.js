// inventory.js — the bar along the bottom: what you have found, drawn as
// little objects, the selected one lifted and ringed in brass. Also the
// narration line and the top bar with title, lock pips, timer and buttons.

import { PAL, poly, line, circle, ring, rr, fillRR, text, glow } from './draw-util.js';
import { ITEMS, locksBeaten } from './state.js';
import { BUTTONS, VIEW } from './hotspots.js';
import { hintAvailable } from './puzzles.js';

export const SLOT = { size: 54, gap: 12, y: VIEW.inventoryY + 6 };
export function slotRect(index) {
  const total = 6 * SLOT.size + 5 * SLOT.gap;
  const x0 = (VIEW.w - total) / 2;
  return [x0 + index * (SLOT.size + SLOT.gap), SLOT.y, SLOT.size, SLOT.size];
}

export function inventoryAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const [sx, sy, sw, sh] = slotRect(i);
    if (x >= sx && x <= sx + sw && y >= sy && y <= sy + sh) return state.inventory[i];
  }
  return null;
}

export function drawChrome(ctx, state) {
  drawTopBar(ctx, state);
  drawNarration(ctx, state);
  drawInventory(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#0d1219';
  ctx.fillRect(0, 0, VIEW.w, VIEW.roomTop);
  line(ctx, 0, VIEW.roomTop, VIEW.w, VIEW.roomTop, 'rgba(201,151,63,0.35)', 1.5);
  text(ctx, 'THE LAST WATCH', 22, 27, { size: 21, weight: '700', spacing: 3, color: PAL.paper });
  text(ctx, 'a lighthouse escape room', 252, 28, { size: 14, color: PAL.textDim });
  // Lock pips: three locks, filled as they fall.
  const beaten = locksBeaten(state);
  text(ctx, 'LOCKS', 560, 27, { size: 12, color: PAL.textDim, spacing: 2 });
  for (let i = 0; i < 3; i++) {
    const cx = 632 + i * 34, cy = 26;
    ctx.beginPath();
    ctx.arc(cx, cy - 3, 7, Math.PI, Math.PI * 2);
    ctx.strokeStyle = i < beaten ? PAL.green : '#5a6672';
    ctx.lineWidth = 3;
    ctx.stroke();
    fillRR(ctx, cx - 9, cy - 3, 18, 14, 3, i < beaten ? '#2e5a3a' : '#2a333e');
    circle(ctx, cx, cy + 4, 2.6, i < beaten ? '#bfe6c8' : '#7d8a92');
  }
  // Timer.
  const secs = state.won ? state.elapsed : Math.floor((performance.now() - state.startedAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, 810, 27, { size: 19, color: PAL.text, font: 'ui-monospace, monospace' });
  if (state.selectedId) {
    text(ctx, `in hand: ${ITEMS[state.selectedId].name}`, 884, 27, { size: 14, color: PAL.brassLight });
  }
  for (const b of BUTTONS) {
    const [bx, by, bw, bh] = b.rect;
    const isHint = b.id === 'hint';
    const ready = isHint && hintAvailable(state);
    fillRR(ctx, bx, by, bw, bh, 7, ready ? '#4a3a18' : '#1a222c');
    rr(ctx, bx, by, bw, bh, 7);
    ctx.strokeStyle = ready ? PAL.brass : 'rgba(160,175,190,0.35)';
    ctx.lineWidth = ready ? 1.8 : 1;
    ctx.stroke();
    if (ready) glow(ctx, bx + bw / 2, by + bh / 2, 54, 'rgba(255,200,110,0.16)');
    const label = b.id === 'mute' ? (state.muted ? 'Muted' : 'Sound') : b.label;
    text(ctx, label, bx + bw / 2, by + bh / 2 + 1, {
      size: 15, align: 'center', weight: '600',
      color: isHint && !ready ? '#6b7682' : PAL.text,
    });
  }
}

function drawNarration(ctx, state) {
  ctx.fillStyle = '#0d1219';
  ctx.fillRect(0, VIEW.narrationY, VIEW.w, VIEW.inventoryY - VIEW.narrationY);
  line(ctx, 0, VIEW.narrationY, VIEW.w, VIEW.narrationY, 'rgba(201,151,63,0.25)', 1.2);
  // Typewriter-ish fade: the line brightens as it arrives.
  const age = state.t - state.narrationAt;
  const alpha = Math.min(1, 0.35 + age * 2.2);
  ctx.save();
  ctx.globalAlpha = alpha;
  text(ctx, state.narration, VIEW.w / 2, VIEW.narrationY + 24, { size: 17.5, align: 'center', color: '#ece3cb' });
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#0a0f16';
  ctx.fillRect(0, VIEW.inventoryY, VIEW.w, VIEW.h - VIEW.inventoryY);
  line(ctx, 0, VIEW.inventoryY, VIEW.w, VIEW.inventoryY, 'rgba(201,151,63,0.35)', 1.5);
  text(ctx, 'FOUND', 22, VIEW.inventoryY + 33, { size: 13, color: PAL.textDim, spacing: 3 });
  text(ctx, 'select an item, then click where to use it', 22, VIEW.inventoryY + 52, { size: 12, color: '#69737e' });
  for (let i = 0; i < 6; i++) {
    const [sx, sy, sw, sh] = slotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && itemId === state.selectedId;
    const lift = selected ? -5 : 0;
    fillRR(ctx, sx, sy + lift, sw, sh, 9, selected ? '#2c2416' : '#141b24');
    rr(ctx, sx, sy + lift, sw, sh, 9);
    ctx.strokeStyle = selected ? PAL.brass : 'rgba(160,175,190,0.28)';
    ctx.lineWidth = selected ? 2.2 : 1.2;
    ctx.stroke();
    if (selected) glow(ctx, sx + sw / 2, sy + sh / 2 + lift, 46, 'rgba(255,200,110,0.15)');
    if (itemId) {
      drawItemIcon(ctx, ITEMS[itemId].icon, sx + sw / 2, sy + sh / 2 + lift - 4, 1);
      text(ctx, ITEMS[itemId].short, sx + sw / 2, sy + sh - 8 + lift, {
        size: 10.5, align: 'center', color: selected ? PAL.brassLight : PAL.textDim,
      });
    }
  }
  if (state.inventory.length === 0) {
    const [sx, sy, sw] = slotRect(2);
    text(ctx, 'nothing yet — search the room', sx + sw / 2, sy + 30, { size: 14, align: 'center', color: '#69737e' });
  }
}

// Little object portraits, drawn the same way in slots and panels.
export function drawItemIcon(ctx, icon, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (icon === 'key-brass' || icon === 'key-iron') {
    const metal = icon === 'key-brass' ? PAL.brass : '#9aa6b0';
    const dark = icon === 'key-brass' ? '#8a6524' : '#5a6672';
    ctx.rotate(-0.6);
    ring(ctx, -11, 0, 8, metal, 4);
    line(ctx, -4, 0, 17, 0, metal, 4.5);
    line(ctx, 12, 0, 12, 8, metal, 4);
    line(ctx, 17, 0, 17, 10, dark, 4);
    circle(ctx, -13, -3, 2, 'rgba(255,255,255,0.5)');
  } else if (icon === 'crank') {
    line(ctx, -14, 12, 4, -6, '#9aa6b0', 5);
    line(ctx, 4, -6, 15, -6, '#9aa6b0', 5);
    fillRR(ctx, 11, -12, 9, 20, 4, PAL.woodLight);
    fillRR(ctx, -19, 8, 11, 11, 2, '#5a6672');
    circle(ctx, -13, 13, 3, '#141a21');
  } else if (icon === 'book') {
    fillRR(ctx, -14, -17, 28, 34, 3, '#5a3436');
    fillRR(ctx, -11, -14, 23, 28, 2, PAL.paper);
    line(ctx, -7, -7, 8, -7, 'rgba(90,64,32,0.7)', 1.6);
    line(ctx, -7, -1, 8, -1, 'rgba(90,64,32,0.7)', 1.6);
    line(ctx, -7, 5, 4, 5, 'rgba(90,64,32,0.7)', 1.6);
    fillRR(ctx, -14, -17, 5, 34, 2, '#47282a');
  } else if (icon === 'fuse') {
    ctx.rotate(0.5);
    fillRR(ctx, -18, -6, 9, 12, 2, '#9aa6b0');
    fillRR(ctx, 9, -6, 9, 12, 2, '#9aa6b0');
    fillRR(ctx, -9, -5, 18, 10, 4, 'rgba(190,225,240,0.35)');
    line(ctx, -9, 0, 9, 0, PAL.brassLight, 2);
    ctx.strokeStyle = 'rgba(220,240,250,0.6)';
    ctx.lineWidth = 1;
    rr(ctx, -9, -5, 18, 10, 4);
    ctx.stroke();
  }
  ctx.restore();
}
