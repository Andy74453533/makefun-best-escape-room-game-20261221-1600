// draw-util.js — small canvas helpers and the cabin's palette, shared by the
// room, props, panels and inventory renderers. Cold storm blues against one
// sickly amber lamp: the unease is in the colour, not the jump scare.

export const PAL = {
  ink: '#0b0f16',
  stoneDark: '#232c38',
  stone: '#33404f',
  stoneLight: '#46566a',
  woodDark: '#3a2a1c',
  wood: '#5a4128',
  woodLight: '#7d5c38',
  brass: '#c9973f',
  brassLight: '#e8bc62',
  iron: '#22282e',
  ironLight: '#3c454e',
  rust: '#8a4a2b',
  paper: '#e6d7b4',
  paperDark: '#c9b183',
  amber: '#ffb454',
  lampGlow: 'rgba(255,180,84,0.16)',
  seaDeep: '#0e2a3a',
  sea: '#17506b',
  foam: '#bcd8dd',
  red: '#c0453a',
  green: '#57b06a',
  text: '#e9e2d0',
  textDim: '#a9b2ba',
};

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function text(ctx, str, x, y, { size = 16, color = PAL.text, font = 'Georgia, serif', align = 'left', weight = '', spacing = 0 } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

// Deterministic pseudo-random from an integer seed, so stonework and rain do
// not shimmer between frames.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Soft radial glow (lamp, keypad, dawn through the door).
export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
