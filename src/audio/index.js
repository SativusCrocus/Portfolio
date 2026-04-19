import { Howl, Howler } from 'howler';
import * as Tone from 'tone';

const SAMPLE_RATE = 44100;

function writeString(view, offset, str) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function bufferToWavBlobUrl(interleaved, sampleRate, channels) {
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = interleaved.length * bytesPerSample;
  const bufferSize = 44 + dataSize;
  const ab = new ArrayBuffer(bufferSize);
  const view = new DataView(ab);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < interleaved.length; i++) {
    const s = Math.max(-1, Math.min(1, interleaved[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const blob = new Blob([ab], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function generateDroneBuffer() {
  const duration = 8;
  const length = Math.floor(SAMPLE_RATE * duration);
  const data = new Float32Array(length * 2);

  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;

    const lfo = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.125 * t);

    const s40 = Math.sin(2 * Math.PI * 40 * t) * 0.38 * lfo;
    const s60 = Math.sin(2 * Math.PI * 60 * t) * 0.26;
    const s80 = Math.sin(2 * Math.PI * 80 * t) * 0.18 * (1 - 0.6 * lfo);
    const sub = Math.sin(2 * Math.PI * 30 * t) * 0.1;

    const harmL = Math.sin(2 * Math.PI * 120 * t + Math.sin(t * 0.5) * 0.8) * 0.04;
    const harmR = Math.sin(2 * Math.PI * 120.25 * t + Math.sin(t * 0.5) * 0.8) * 0.04;

    const base = s40 + s60 + s80 + sub;
    data[i * 2] = (base + harmL) * 0.75;
    data[i * 2 + 1] = (base + harmR) * 0.75;
  }

  const fadeSamples = 512;
  for (let i = 0; i < fadeSamples; i++) {
    const gain = i / fadeSamples;
    data[i * 2] *= gain;
    data[i * 2 + 1] *= gain;
    const tailIdx = (length - 1 - i) * 2;
    data[tailIdx] *= gain;
    data[tailIdx + 1] *= gain;
  }

  return bufferToWavBlobUrl(data, SAMPLE_RATE, 2);
}

function generateNebulaWindBuffer() {
  const duration = 6;
  const length = Math.floor(SAMPLE_RATE * duration);
  const data = new Float32Array(length * 2);

  let lastL = 0;
  let lastR = 0;

  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;

    const nL = Math.random() * 2 - 1;
    const nR = Math.random() * 2 - 1;

    const hpL = nL - lastL * 0.92;
    const hpR = nR - lastR * 0.92;
    lastL = nL;
    lastR = nR;

    const shimmer =
      0.4 + 0.6 * Math.sin(2 * Math.PI * 0.5 * t + Math.sin(2 * Math.PI * 0.25 * t) * 1.8);

    data[i * 2] = hpL * 0.22 * shimmer;
    data[i * 2 + 1] = hpR * 0.22 * shimmer;
  }

  const fadeSamples = 2048;
  for (let i = 0; i < fadeSamples; i++) {
    const gain = i / fadeSamples;
    data[i * 2] *= gain;
    data[i * 2 + 1] *= gain;
    const tailIdx = (length - 1 - i) * 2;
    data[tailIdx] *= gain;
    data[tailIdx + 1] *= gain;
  }

  return bufferToWavBlobUrl(data, SAMPLE_RATE, 2);
}

let droneHowl = null;
let windHowl = null;
let ambientInitialized = false;

export function initAmbient() {
  if (ambientInitialized) return;

  const droneUrl = generateDroneBuffer();
  const windUrl = generateNebulaWindBuffer();

  droneHowl = new Howl({
    src: [droneUrl],
    format: ['wav'],
    loop: true,
    volume: 0,
    html5: false,
    preload: true,
  });

  windHowl = new Howl({
    src: [windUrl],
    format: ['wav'],
    loop: true,
    volume: 0,
    html5: false,
    preload: true,
  });

  ambientInitialized = true;
}

export function startAmbient() {
  if (!ambientInitialized) initAmbient();
  if (!droneHowl.playing()) droneHowl.play();
  if (!windHowl.playing()) windHowl.play();
}

export function fadeInAmbient(durationMs = 3000) {
  if (!ambientInitialized) initAmbient();
  startAmbient();
  droneHowl.fade(droneHowl.volume(), 0.7, durationMs);
  windHowl.fade(windHowl.volume(), 0.03, durationMs);
}

export function fadeOutAmbient(durationMs = 1500) {
  if (!ambientInitialized) return;
  droneHowl.fade(droneHowl.volume(), 0, durationMs);
  windHowl.fade(windHowl.volume(), 0, durationMs);
}

export function setAmbientPan(x) {
  if (!ambientInitialized) return;
  const clamped = Math.max(-1, Math.min(1, x));
  droneHowl.stereo(clamped * 0.4);
  windHowl.stereo(clamped * 0.8);
}

export function stopAmbient() {
  if (!ambientInitialized) return;
  droneHowl.stop();
  windHowl.stop();
}

let toneInitialized = false;
let masterGain = null;
let reverb = null;

async function ensureTone() {
  if (toneInitialized) return;
  await Tone.start();

  masterGain = new Tone.Gain(0.8).toDestination();
  reverb = new Tone.Reverb({ decay: 1.4, preDelay: 0.02, wet: 0.28 });
  await reverb.generate();
  reverb.connect(masterGain);

  toneInitialized = true;
}

function disposeAfter(nodes, ms) {
  setTimeout(() => {
    nodes.forEach((n) => {
      try { n.dispose(); } catch (_) { /* already disposed */ }
    });
  }, ms);
}

const DOCK_PITCHES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];

export const soundEvents = {
  boot: async () => {
    await ensureTone();
    const notes = ['C3', 'E3', 'G3'];
    const now = Tone.now();
    notes.forEach((note, i) => {
      const synth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.2, decay: 0.4, sustain: 0.5, release: 1.6 },
      }).connect(reverb);
      synth.volume.value = -10;
      synth.triggerAttackRelease(note, '2n', now + i * 0.08);
      disposeAfter([synth], 3200);
    });
  },

  dockHover: async (iconIndex = 0) => {
    await ensureTone();
    const note = DOCK_PITCHES[Math.abs(iconIndex) % DOCK_PITCHES.length];
    const synth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.008, decay: 0.08, sustain: 0, release: 0.12 },
    }).connect(masterGain);
    synth.volume.value = -22;
    synth.triggerAttackRelease(note, '16n');
    disposeAfter([synth], 500);
  },

  windowOpen: async () => {
    await ensureTone();
    const synth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.06 },
    }).connect(reverb);
    synth.volume.value = -14;
    const now = Tone.now();
    synth.frequency.setValueAtTime(300, now);
    synth.frequency.exponentialRampToValueAtTime(900, now + 0.12);
    synth.triggerAttackRelease(0.12, now);
    disposeAfter([synth], 800);
  },

  windowClose: async () => {
    await ensureTone();
    const synth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.005, decay: 0.08, sustain: 0, release: 0.05 },
    }).connect(masterGain);
    synth.volume.value = -14;
    const now = Tone.now();
    synth.frequency.setValueAtTime(900, now);
    synth.frequency.exponentialRampToValueAtTime(630, now + 0.1);
    synth.triggerAttackRelease(0.1, now);
    disposeAfter([synth], 500);
  },

  windowDrag: async () => {
    await ensureTone();
    const filter = new Tone.Filter({ frequency: 180, type: 'lowpass', Q: 1.6 }).connect(masterGain);
    const gain = new Tone.Gain(0.55).connect(filter);
    const noise = new Tone.Noise('brown').connect(gain);
    const lfo = new Tone.LFO({ frequency: 2, min: 80, max: 220 }).connect(filter.frequency);
    noise.volume.value = -30;
    noise.start();
    lfo.start();

    return {
      stop() {
        try {
          noise.stop();
          lfo.stop();
        } catch (_) { /* */ }
        disposeAfter([noise, filter, gain, lfo], 80);
      },
    };
  },

  fileClick: async () => {
    await ensureTone();
    const synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.002, decay: 0.04, sustain: 0, release: 0.02 },
    }).connect(masterGain);
    synth.volume.value = -18;
    synth.triggerAttackRelease('C5', '32n');
    disposeAfter([synth], 300);
  },

  folderOpen: async () => {
    await ensureTone();
    const synth = new Tone.PluckSynth({
      attackNoise: 0.5,
      dampening: 3000,
      resonance: 0.92,
    }).connect(reverb);
    synth.volume.value = -12;
    synth.triggerAttack('G4');
    disposeAfter([synth], 1200);
  },

  contactSend: async () => {
    await ensureTone();
    const notes = ['E4', 'G4', 'B4'];
    const now = Tone.now();
    notes.forEach((note, i) => {
      const synth = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.22, sustain: 0.15, release: 0.32 },
      }).connect(reverb);
      synth.volume.value = -14;
      synth.triggerAttackRelease(note, '8n', now + i * 0.12);
      disposeAfter([synth], 1500);
    });
  },

  error: async () => {
    await ensureTone();
    const synth = new Tone.Synth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.12 },
    }).connect(masterGain);
    synth.volume.value = -18;
    const now = Tone.now();
    synth.triggerAttackRelease('F4', '8n', now);
    synth.triggerAttackRelease('E4', '8n', now + 0.15);
    disposeAfter([synth], 800);
  },
};

export async function playSound(event, ...args) {
  const fn = soundEvents[event];
  if (!fn) {
    console.warn(`[audio] Unknown sound event: ${event}`);
    return null;
  }
  return await fn(...args);
}

export function muteAll() {
  Howler.mute(true);
  if (toneInitialized) {
    Tone.Destination.mute = true;
  }
}

export function unmuteAll() {
  Howler.mute(false);
  if (toneInitialized) {
    Tone.Destination.mute = false;
  }
}

export function isToneInitialized() {
  return toneInitialized;
}
