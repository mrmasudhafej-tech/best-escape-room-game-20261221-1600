// audio.js — every sound is synthesised with WebAudio: clicks with weight,
// a padlock clunk, keypad beeps, the dial's ratchet, and a soft room tone
// of clock ticks. No audio files, so the game loads nothing at all.

let context = null;
let tickTimer = null;

export function ensureAudio() {
  if (context) {
    if (context.state === "suspended") context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  startClockTicks();
  return context;
}

function tone({ freq = 440, end = null, type = "sine", seconds = 0.15, gain = 0.12, delay = 0 }) {
  if (!context) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(context.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noiseBurst({ seconds = 0.12, gain = 0.08, delay = 0, lowpass = 1200 }) {
  if (!context) return;
  const start = context.currentTime + delay;
  const frames = Math.max(1, Math.floor(context.sampleRate * seconds));
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = context.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(context.destination);
  source.start(start);
}

function startClockTicks() {
  if (tickTimer) return;
  let high = false;
  tickTimer = window.setInterval(() => {
    high = !high;
    tone({ freq: high ? 1900 : 1500, type: "square", seconds: 0.03, gain: 0.008 });
  }, 1000);
}

const SOUNDS = {
  click: () => tone({ freq: 900, end: 500, type: "triangle", seconds: 0.07, gain: 0.08 }),
  soft: () => tone({ freq: 520, end: 420, type: "sine", seconds: 0.1, gain: 0.05 }),
  pickup: () => {
    tone({ freq: 660, type: "triangle", seconds: 0.12, gain: 0.09 });
    tone({ freq: 990, type: "triangle", seconds: 0.16, gain: 0.09, delay: 0.08 });
  },
  paper: () => noiseBurst({ seconds: 0.22, gain: 0.05, lowpass: 2600 }),
  drawer: () => {
    noiseBurst({ seconds: 0.3, gain: 0.09, lowpass: 700 });
    tone({ freq: 140, end: 90, type: "triangle", seconds: 0.25, gain: 0.1, delay: 0.05 });
  },
  screws: () => {
    for (let i = 0; i < 4; i += 1) tone({ freq: 2400 - i * 250, type: "square", seconds: 0.05, gain: 0.035, delay: i * 0.13 });
    noiseBurst({ seconds: 0.2, gain: 0.07, delay: 0.55, lowpass: 900 });
  },
  rattle: () => {
    noiseBurst({ seconds: 0.09, gain: 0.1, lowpass: 3200 });
    noiseBurst({ seconds: 0.09, gain: 0.08, delay: 0.11, lowpass: 2800 });
    tone({ freq: 210, end: 150, type: "triangle", seconds: 0.16, gain: 0.08 });
  },
  beep: () => tone({ freq: 1175, type: "square", seconds: 0.08, gain: 0.045 }),
  buzz: () => tone({ freq: 160, type: "sawtooth", seconds: 0.32, gain: 0.07 }),
  ratchet: () => {
    tone({ freq: 1700, type: "square", seconds: 0.035, gain: 0.05 });
    tone({ freq: 1250, type: "square", seconds: 0.045, gain: 0.05, delay: 0.05 });
  },
  oil: () => tone({ freq: 700, end: 1400, type: "sine", seconds: 0.35, gain: 0.06 }),
  tick: () => tone({ freq: 1800, type: "square", seconds: 0.04, gain: 0.04 }),
  chime: () => {
    tone({ freq: 1046, type: "sine", seconds: 0.4, gain: 0.07 });
    tone({ freq: 1568, type: "sine", seconds: 0.5, gain: 0.05, delay: 0.12 });
  },
  unlock: () => {
    noiseBurst({ seconds: 0.08, gain: 0.12, lowpass: 4000 });
    tone({ freq: 320, end: 140, type: "triangle", seconds: 0.3, gain: 0.14, delay: 0.04 });
    tone({ freq: 784, type: "sine", seconds: 0.45, gain: 0.08, delay: 0.16 });
    tone({ freq: 1175, type: "sine", seconds: 0.6, gain: 0.07, delay: 0.3 });
  },
  escape: () => {
    [523, 659, 784, 1046].forEach((freq, i) =>
      tone({ freq, type: "triangle", seconds: 0.7, gain: 0.09, delay: i * 0.16 }));
    noiseBurst({ seconds: 0.8, gain: 0.03, delay: 0.1, lowpass: 500 });
  },
};

export function playSound(name) {
  if (!context) return;
  const play = SOUNDS[name] || SOUNDS.soft;
  try {
    play();
  } catch {
    // A silent room is still a playable room.
  }
}
