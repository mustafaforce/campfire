/**
 * Procedural fire crackling sound using Web Audio API
 */
let audioCtx = null;
let crackleNode = null;
let gainNode = null;
let isPlaying = false;

function createAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function createCrackleNoise() {
  const ctx = createAudioContext();
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  // Bandpass filter to make it sound like crackling
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2000;
  filter.Q.value = 0.5;

  // Envelope filter for popping effect
  const envelope = ctx.createGain();
  envelope.gain.value = 0;

  // LFO to modulate the crackle intensity
  const lfo = ctx.createOscillator();
  lfo.type = 'sawtooth';
  lfo.frequency.value = 8;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.15;
  lfo.connect(lfoGain);
  lfoGain.connect(envelope.gain);
  lfo.start();

  noise.connect(filter);
  filter.connect(envelope);

  return { source: noise, envelope, lfo, lfoGain };
}

function createFireRumble() {
  const ctx = createAudioContext();
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.3;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 150;

  const gain = ctx.createGain();
  gain.gain.value = 0.08;

  noise.connect(filter);
  filter.connect(gain);

  return { source: noise, gain };
}

export function startFireSound() {
  if (isPlaying) return;
  const ctx = createAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  const crackle = createCrackleNoise();
  const rumble = createFireRumble();

  gainNode = ctx.createGain();
  gainNode.gain.value = 0.3;

  crackle.envelope.connect(gainNode);
  rumble.gain.connect(gainNode);
  gainNode.connect(ctx.destination);

  crackle.source.start();
  rumble.source.start();

  crackleNode = { crackle, rumble };
  isPlaying = true;
}

export function stopFireSound() {
  if (!isPlaying || !crackleNode) return;
  try {
    crackleNode.crackle.source.stop();
    crackleNode.crackle.lfo.stop();
    crackleNode.rumble.source.stop();
  } catch {
    // already stopped
  }
  isPlaying = false;
}

export function setFireVolume(vol) {
  if (gainNode) gainNode.gain.value = Math.max(0, Math.min(1, vol));
}

export function isFireSoundPlaying() {
  return isPlaying;
}
