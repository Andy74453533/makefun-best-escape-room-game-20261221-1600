// main.js — the frame loop and all input: mouse hover/click/wheel, keyboard
// (digits for the keypad, 1–6 for inventory, H hint, Esc close), the stall
// timer behind the hint button, lightning, and the door/box/drawer motion.

import { freshState, narrate } from './state.js';
import { hotspotAt, buttonAt, HOTSPOTS, VIEW } from './hotspots.js';
import { clickHotspot, clickInventory, pressKeypad, turnDial, askHint } from './puzzles.js';
import { drawRoom, drawAtmosphere } from './room-render.js';
import { drawProps, drawHover } from './props-render.js';
import { drawChrome, inventoryAt } from './inventory.js';
import { drawPanel, panelButtons } from './panels.js';
import { unlockAudio, setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = freshState();
const shot = new URLSearchParams(location.search).get('shot');
const staged = stageShot(state, shot);
if (staged) state.t = 12.4; // a composed instant: lamp swung, waves mid-crest

let scale = 1, offsetX = 0, offsetY = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  offsetX = (canvas.width - VIEW.w * scale) / 2;
  offsetY = (canvas.height - VIEW.h * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

let lastNarration = '';
function syncStatus() {
  if (state.narration !== lastNarration) {
    lastNarration = state.narration;
    statusEl.textContent = state.narration;
  }
}

function restart() {
  state = freshState();
  narrate(state, 'Another storm, another watch. The note is still pinned above the desk.');
  sfx.paper();
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGame(event);
  if (state.panel) { state.hoverId = null; canvas.style.cursor = 'default'; return; }
  const hot = hotspotAt(state, x, y);
  const id = hot ? hot.id : null;
  if (id !== state.hoverId) {
    state.hoverId = id;
    if (id) sfx.hover();
  }
  canvas.style.cursor = hot || buttonAt(x, y) || inventoryAt(state, x, y) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const { x, y } = toGame(event);
  // Panel buttons first: they float above the room.
  if (state.panel) {
    for (const b of panelButtons(state)) {
      const [bx, by, bw, bh] = b.rect;
      if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
        handlePanelButton(b.id);
        return;
      }
    }
    return; // clicks elsewhere on a panel do nothing; Esc or ✕ closes
  }
  const button = buttonAt(x, y);
  if (button) {
    if (button.id === 'hint') askHint(state);
    else if (button.id === 'help') { state.panel = 'help'; sfx.paper(); }
    else if (button.id === 'mute') {
      state.muted = !state.muted;
      setMuted(state.muted);
      narrate(state, state.muted ? 'Sound off. The storm keeps its own counsel.' : 'Sound on: rain, ratchets, and the stove ticking.');
      if (!state.muted) sfx.click();
    }
    return;
  }
  const itemId = inventoryAt(state, x, y);
  if (itemId) { clickInventory(state, itemId); return; }
  const hot = hotspotAt(state, x, y);
  if (hot) clickHotspot(state, hot.id);
});

function handlePanelButton(id) {
  if (id === 'close') { state.panel = null; sfx.click(); return; }
  if (id === 'restart') { restart(); return; }
  if (id.startsWith('key:')) { pressKeypad(state, id.slice(4)); return; }
  if (id.startsWith('dial:')) {
    const [, index, delta] = id.split(':');
    turnDial(state, Number(index), Number(delta));
  }
}

// Mouse wheel over a dial window turns that dial.
canvas.addEventListener('wheel', (event) => {
  if (state.panel !== 'dial' || state.strongboxOpen) return;
  event.preventDefault();
  const { x, y } = toGame(event);
  for (let i = 0; i < 3; i++) {
    const dx = 360 + 560 / 2 - 150 + i * 108;
    if (x >= dx && x <= dx + 92 && y >= 130 + 150 && y <= 130 + 366) {
      turnDial(state, i, event.deltaY > 0 ? -1 : 1);
      return;
    }
  }
}, { passive: false });

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key;
  if (key === 'Escape' && state.panel) { state.panel = null; sfx.click(); return; }
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypad(state, key);
    else if (key === 'Enter') pressKeypad(state, 'enter');
    else if (key === 'Backspace' || key === 'Delete') pressKeypad(state, 'clear');
    return;
  }
  if (state.panel === 'dial' && /^[1-3]$/.test(key)) {
    turnDial(state, Number(key) - 1, event.shiftKey ? -1 : 1);
    return;
  }
  if (state.panel) return;
  if (key === 'h' || key === 'H') askHint(state);
  else if (/^[1-6]$/.test(key)) {
    const itemId = state.inventory[Number(key) - 1];
    if (itemId) clickInventory(state, itemId);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) {
    state.t += dt;
    // Motion toward targets: drawer slides, strongbox rises, door swings.
    const approach = (cur, target, speed) => cur + Math.sign(target - cur) * Math.min(Math.abs(target - cur), speed * dt);
    state.drawerSlide = approach(state.drawerSlide, state.drawerOpen ? 1 : 0, 1.6);
    state.boxRise = approach(state.boxRise, state.strongboxUp ? 1 : 0, 0.45);
    state.doorSwing = approach(state.doorSwing, state.doorOpen ? 1 : 0, 0.55);
    state.keypadShake = Math.max(0, state.keypadShake - dt * 2.4);
    state.dialShake = Math.max(0, state.dialShake - dt * 2.4);
    // Lightning: a double-flash, then thunder rolling in after it.
    state.nextLightning -= dt;
    if (state.nextLightning <= 0) {
      state.lightning = 1;
      state.nextLightning = 7 + Math.random() * 11;
      setTimeout(() => { if (!state.muted) sfx.thunder(); }, 700 + Math.random() * 900);
    }
    if (state.lightning > 0) {
      state.lightning = Math.max(0, state.lightning - dt * 3.2);
      if (state.lightning > 0.35 && state.lightning < 0.5 && Math.random() < 0.4) state.lightning = 0.85;
    }
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070a0f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawRoom(ctx, state);
  drawProps(ctx, state);
  drawAtmosphere(ctx, state);
  const hovered = state.hoverId && !state.panel
    ? HOTSPOTS.find((h) => h.id === state.hoverId)
    : null;
  if (hovered) drawHover(ctx, state, hovered);
  drawChrome(ctx, state);
  drawPanel(ctx, state);
  syncStatus();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
