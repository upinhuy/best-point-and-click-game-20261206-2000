// audio.js — every sound the game makes, synthesized live with WebAudio.
// One job: turn game events into sound. No audio file is ever loaded; the
// sea ambience is a looping filtered-noise buffer made in code.

export function createAudio() {
  return { ctx: null, master: null, muted: false, waves: null, wavesGain: null };
}

// The AudioContext may only start after a user gesture, so it is created
// lazily on the first pointer or key event and stays silent until then.
export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  const Ctx = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctx) return;
  audio.ctx = new Ctx();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = audio.muted ? 0 : 0.5;
  audio.master.connect(audio.ctx.destination);
  startWaves(audio);
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}

function tone(audio, { freq, freqEnd, dur, type, gain, when = 0 }) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const g = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(audio.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(audio, { dur, gain, filterFreq, when = 0 }) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const len = Math.max(1, Math.floor(audio.ctx.sampleRate * dur));
  const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buffer;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = audio.ctx.createGain();
  g.gain.value = gain;
  src.connect(filter);
  filter.connect(g);
  g.connect(audio.master);
  src.start(t0);
}

// The sea: slow-breathing filtered noise, always under everything.
export function startWaves(audio) {
  if (!audio.ctx || audio.waves) return;
  const len = audio.ctx.sampleRate * 4;
  const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }
  const src = audio.ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = audio.ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = audio.ctx.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = audio.ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start();
  lfo.start();
  audio.waves = src;
  audio.wavesGain = gain;
}

export function playClick(audio) {
  tone(audio, { freq: 660, dur: 0.07, type: 'sine', gain: 0.18 });
}

export function playStep(audio) {
  noiseBurst(audio, { dur: 0.09, gain: 0.12, filterFreq: 700 });
}

export function playPickup(audio) {
  tone(audio, { freq: 523, dur: 0.12, type: 'triangle', gain: 0.22 });
  tone(audio, { freq: 784, dur: 0.18, type: 'triangle', gain: 0.2, when: 0.09 });
}

export function playPurr(audio) {
  tone(audio, { freq: 90, freqEnd: 70, dur: 0.5, type: 'sawtooth', gain: 0.08 });
  tone(audio, { freq: 140, dur: 0.3, type: 'sine', gain: 0.1, when: 0.05 });
}

export function playWindUp(audio) {
  for (let i = 0; i < 8; i++) {
    tone(audio, { freq: 300 + i * 60, dur: 0.06, type: 'square', gain: 0.08, when: i * 0.09 });
  }
  tone(audio, { freq: 392, dur: 0.4, type: 'triangle', gain: 0.2, when: 0.75 });
  tone(audio, { freq: 587, dur: 0.5, type: 'triangle', gain: 0.18, when: 0.85 });
}

export function playLampLight(audio) {
  noiseBurst(audio, { dur: 0.5, gain: 0.2, filterFreq: 2400 });
  tone(audio, { freq: 262, dur: 0.8, type: 'sine', gain: 0.15, when: 0.1 });
  tone(audio, { freq: 392, dur: 0.9, type: 'sine', gain: 0.15, when: 0.2 });
  tone(audio, { freq: 523, dur: 1.2, type: 'sine', gain: 0.18, when: 0.3 });
}

export function playDoor(audio) {
  noiseBurst(audio, { dur: 0.25, gain: 0.14, filterFreq: 300 });
  tone(audio, { freq: 180, freqEnd: 120, dur: 0.25, type: 'triangle', gain: 0.12 });
}
