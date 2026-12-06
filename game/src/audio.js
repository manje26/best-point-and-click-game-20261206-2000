// Synthesized sound for The Tide Lantern: no audio files, everything is
// built from WebAudio oscillators and filtered noise at run time. The audio
// context starts on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let wavesOn = false;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

// Start (or resume) the context on a gesture; safe to call repeatedly.
export function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') void c.resume();
  return !!c;
}

// A single soft tone: frequency, seconds, shape and volume.
function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A short burst of filtered noise, for waves, wind and the door.
function noiseBurst(dur, filterFreq, vol, when = 0, type = 'lowpass') {
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// Looping sea wash: a quiet low-pass noise loop whose gain breathes.
export function startWaves() {
  const c = ensureCtx();
  if (!c || wavesOn) return;
  wavesOn = true;
  const len = c.sampleRate * 3;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = c.createGain();
  gain.gain.value = 0.05;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playPickup() {
  tone(880, 0.12, 'sine', 0.16);
  tone(1318, 0.18, 'sine', 0.14, 0.08);
}

export function playDoor() {
  noiseBurst(0.5, 300, 0.18);
  tone(140, 0.45, 'sawtooth', 0.05, 0, 90);
}

export function playPour() {
  noiseBurst(0.9, 900, 0.1, 0, 'bandpass');
  tone(300, 0.8, 'sine', 0.05, 0, 180);
}

export function playGull() {
  tone(1400, 0.16, 'square', 0.05, 0, 900);
  tone(1500, 0.14, 'square', 0.05, 0.18, 1000);
}

export function playTrade() {
  playGull();
  tone(1046, 0.14, 'sine', 0.16, 0.1);
  tone(1568, 0.2, 'sine', 0.14, 0.2);
}

export function playStep() {
  noiseBurst(0.06, 500, 0.05);
}

// The lamp lighting: a rising chord, then the beam hum.
export function playLight() {
  tone(523, 0.5, 'sine', 0.16);
  tone(659, 0.5, 'sine', 0.16, 0.12);
  tone(784, 0.7, 'sine', 0.18, 0.24);
  tone(1046, 1.0, 'sine', 0.16, 0.36);
  noiseBurst(0.8, 2400, 0.06, 0.3, 'highpass');
}

export function playWin() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((f, i) => tone(f, 0.6, 'triangle', 0.15, i * 0.14));
  tone(261, 1.4, 'sine', 0.1, 0.2);
}
