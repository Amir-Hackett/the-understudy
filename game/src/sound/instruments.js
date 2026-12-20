// The few instruments everything is played on: a struck tone, a breath of noise, a dragged cloth, and a bell.

let room = null;

/** The sound only opens after a first key or click, as browsers ask. */
export function openSound() {
  if (room) {
    room.context.resume();
    return room;
  }
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return null;
  const context = new Context();
  const master = context.createGain();
  master.gain.value = 0.5;
  const limit = context.createDynamicsCompressor();
  master.connect(limit).connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  room = { context, master, noise };
  return room;
}

/** Everything stops where it is while nobody is looking at the page. */
export function holdSound(held) {
  if (!room) return;
  if (held) room.context.suspend();
  else room.context.resume();
}

function envelope(loud, at, attack, seconds) {
  const gain = room.context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(loud, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + seconds);
  return gain;
}

function panned(node, pan) {
  const side = room.context.createStereoPanner();
  side.pan.value = Math.max(-1, Math.min(1, pan));
  node.connect(side).connect(room.master);
}

export function tone(pitch, { loud = 0.2, seconds = 0.4, attack = 0.005, shape = 'sine', bend = 1, pan = 0, wait = 0 } = {}) {
  if (!room) return;
  const at = room.context.currentTime + wait;
  const voice = room.context.createOscillator();
  voice.type = shape;
  voice.frequency.setValueAtTime(pitch, at);
  if (bend !== 1) voice.frequency.exponentialRampToValueAtTime(pitch * bend, at + attack + seconds);
  const gain = envelope(loud, at, attack, seconds);
  voice.connect(gain);
  panned(gain, pan);
  voice.start(at);
  voice.stop(at + attack + seconds + 0.05);
}

export function breath({ loud = 0.2, seconds = 0.2, attack = 0.004, low = 100, high = 2000, pan = 0, wait = 0 } = {}) {
  if (!room) return;
  const at = room.context.currentTime + wait;
  const source = room.context.createBufferSource();
  source.buffer = room.noise;
  source.loop = true;
  const top = room.context.createBiquadFilter();
  top.type = 'lowpass';
  top.frequency.value = high;
  const bottom = room.context.createBiquadFilter();
  bottom.type = 'highpass';
  bottom.frequency.value = low;
  const gain = envelope(loud, at, attack, seconds);
  source.connect(top).connect(bottom).connect(gain);
  panned(gain, pan);
  source.start(at, Math.random());
  source.stop(at + attack + seconds + 0.05);
}

/** The prompter's bell: one small clear stroke. */
export function bell(pitch, loud = 0.16) {
  [[1, 1], [2.76, 0.5], [5.4, 0.22]].forEach(([ratio, part]) => tone(pitch * ratio, { loud: loud * part, seconds: 1.8 / ratio ** 0.5 }));
}
