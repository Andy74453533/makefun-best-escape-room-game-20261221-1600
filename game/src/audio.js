// audio.js — every sound is synthesised with WebAudio: clicks, a key turning,
// the winch ratchet, dial detents, keypad beeps, thunder. No audio files.

let ctx = null;
let master = null;

function ensure() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null; // headless logic tests
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

// Browsers only let audio start from a gesture; main.js calls this on click.
export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, { gain = 0.2, lowpass = 1200, delay = 0, sweepTo = null } = {}) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(lowpass, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  hover() { tone(1400, 0.03, { gain: 0.015 }); },
  click() { noise(0.05, { gain: 0.12, lowpass: 2600 }); tone(620, 0.05, { type: 'triangle', gain: 0.06 }); },
  pickup() { tone(880, 0.09, { type: 'triangle', gain: 0.12 }); tone(1318, 0.14, { type: 'triangle', gain: 0.1, delay: 0.07 }); },
  paper() { noise(0.22, { gain: 0.07, lowpass: 3400, sweepTo: 900 }); },
  drawer() { noise(0.4, { gain: 0.14, lowpass: 500, sweepTo: 240 }); tone(96, 0.35, { type: 'triangle', gain: 0.1, slideTo: 70 }); },
  keyTurn() {
    noise(0.08, { gain: 0.16, lowpass: 3000 });
    tone(2100, 0.06, { type: 'square', gain: 0.035, delay: 0.09 });
    noise(0.12, { gain: 0.2, lowpass: 1600, delay: 0.16 });
    tone(180, 0.22, { type: 'triangle', gain: 0.16, delay: 0.16, slideTo: 120 });
  },
  ratchet() { for (let i = 0; i < 7; i++) noise(0.04, { gain: 0.14, lowpass: 2800, delay: i * 0.11 }); },
  dialTick() { tone(1900, 0.035, { type: 'square', gain: 0.04 }); noise(0.03, { gain: 0.08, lowpass: 3200 }); },
  dialOpen() { tone(520, 0.1, { type: 'triangle', gain: 0.14 }); tone(780, 0.16, { type: 'triangle', gain: 0.14, delay: 0.1 }); noise(0.3, { gain: 0.1, lowpass: 700, delay: 0.05 }); },
  beep(digit) { tone(660 + digit * 55, 0.09, { type: 'square', gain: 0.045 }); },
  denied() { tone(196, 0.16, { type: 'square', gain: 0.07 }); tone(185, 0.22, { type: 'square', gain: 0.07, delay: 0.15 }); },
  bolt() { noise(0.18, { gain: 0.22, lowpass: 900 }); tone(140, 0.3, { type: 'triangle', gain: 0.2, slideTo: 90 }); },
  fuseIn() { tone(440, 0.08, { type: 'triangle', gain: 0.1 }); noise(0.06, { gain: 0.1, lowpass: 4000, delay: 0.08 }); tone(1174, 0.25, { type: 'sine', gain: 0.08, delay: 0.12 }); },
  creak() { tone(84, 0.9, { type: 'sawtooth', gain: 0.05, slideTo: 58 }); noise(0.9, { gain: 0.05, lowpass: 420, sweepTo: 180 }); },
  thunder() { noise(2.4, { gain: 0.16, lowpass: 160, sweepTo: 60 }); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.13, delay: i * 0.16 }));
    noise(1.6, { gain: 0.04, lowpass: 5000, delay: 0.2 });
  },
};

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.5;
}
