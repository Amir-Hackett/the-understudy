// What each thing that happens in the show sounds like. Soft things are soft: nothing here is loud to make you jump.
import { far, yawTo } from '../base/measure.js';
import { bell, breath, tone } from './instruments.js';

const FLOORS = {
  stone: { low: 300, high: 2400, knock: 170 },
  wood: { low: 90, high: 900, knock: 95 },
  carpet: { low: 60, high: 420, knock: 60 },
  iron: { low: 700, high: 5200, knock: 420 },
};
const WEIGHT = { creep: 0.03, aim: 0.04, walk: 0.1, run: 0.2 };

const sideOf = (state, at) => Math.sin(yawTo(state.player, at) - state.player.yaw);
const nearness = (state, at, reach = 16) => Math.max(0, 1 - far(state.player, at) / reach);

function footstep({ gait, floor }) {
  const ground = FLOORS[floor] ?? FLOORS.wood;
  const loud = WEIGHT[gait];
  breath({ loud, seconds: 0.07, low: ground.low, high: ground.high });
  tone(ground.knock * (0.95 + Math.random() * 0.1), { loud: loud * 0.9, seconds: 0.08, bend: 0.6 });
}

const choir = (state, at) => [220, 261.6, 329.6, 440].forEach((pitch, i) => tone(pitch, { loud: 0.05 * (0.3 + nearness(state, at, 26)), attack: 0.35, seconds: 1.1, shape: 'triangle', pan: sideOf(state, at) + (i - 1.5) * 0.15 }));
const thud = (loud = 0.4, wait = 0) => { breath({ loud, seconds: 0.35, low: 30, high: 380, wait }); tone(62, { loud, seconds: 0.45, bend: 0.5, wait }); };
const metal = (pitch, loud = 0.14) => { tone(pitch, { loud, seconds: 0.5, shape: 'square', bend: 0.97 }); breath({ loud, seconds: 0.1, low: 1500, high: 7000 }); };
const cloth = (loud = 0.12, seconds = 0.4) => breath({ loud, attack: 0.08, seconds, low: 900, high: 4200 });

const SOUNDS = {
  step: footstep,
  learned: (cue) => bell(cue.belief > 1 ? 1174.7 : 1318.5),
  fooled: () => { bell(880, 0.1); tone(440, { loud: 0.1, seconds: 0.8, bend: 0.5, wait: 0.16 }); },
  song: (cue, state) => choir(state, cue),
  shot: (cue) => { breath({ loud: 0.6, seconds: 0.28, low: 60, high: 5200 }); tone(cue.load === 'live' ? 90 : 160, { loud: 0.5, seconds: 0.3, bend: 0.4 }); },
  empty: () => metal(1400, 0.05),
  cock: () => metal(900, 0.06),
  click: () => breath({ loud: 0.12, seconds: 0.02, low: 1800, high: 6000 }),
  flash: () => breath({ loud: 0.4, attack: 0.01, seconds: 0.9, low: 500, high: 9000 }),
  chase: () => { tone(73.4, { loud: 0.28, attack: 0.15, seconds: 1.6, shape: 'sawtooth', bend: 0.94 }); tone(77.8, { loud: 0.2, attack: 0.3, seconds: 1.5, shape: 'sawtooth' }); },
  noticed: (cue, state) => cloth(0.16 * nearness(state, cue) + 0.02, 0.6),
  grab: () => { cloth(0.3, 0.3); thud(0.2); },
  free: () => cloth(0.28, 0.25),
  struck: () => thud(0.42),
  fall: () => { cloth(0.24, 0.8); thud(0.14); },
  rise: () => cloth(0.14, 1.2),
  opening: (cue, state) => tone(190, { loud: 0.1 * nearness(state, state.hunter, 20) + 0.01, attack: 0.2, seconds: 1, shape: 'sawtooth', bend: 1.5 }),
  wears: () => cloth(0.12, 1.4),
  hid: () => cloth(0.2, 0.3),
  cameout: () => cloth(0.16, 0.25),
  took: () => tone(587.3, { loud: 0.08, seconds: 0.2 }),
  fuse: () => { metal(330, 0.12); tone(110, { loud: 0.12, seconds: 1.2, shape: 'sawtooth' }); },
  power: () => [55, 110, 165].forEach((pitch, i) => tone(pitch, { loud: 0.14, attack: 0.9, seconds: 2.4, shape: 'sawtooth', wait: i * 0.2 })),
  clank: (cue) => metal(cue.right ? 392 : 262, 0.16),
  bolt: () => metal(240, 0.14),
  rattle: () => metal(180, 0.08),
  barred: () => thud(0.2),
  crash: () => { breath({ loud: 0.7, seconds: 1.9, low: 200, high: 9000 }); thud(0.6); [1567, 2093, 2637, 3136].forEach((pitch, i) => tone(pitch, { loud: 0.06, seconds: 1.4, wait: i * 0.07 })); },
  sandbag: () => thud(0.5),
  line: () => { metal(520, 0.1); thud(0.4); },
  iron: () => { thud(0.5); tone(48, { loud: 0.35, attack: 0.4, seconds: 2.6, shape: 'sawtooth' }); },
  clang: () => metal(640, 0.24),
  hooked: () => metal(720, 0.18),
  whistle: () => { tone(1568, { loud: 0.1, seconds: 0.2 }); tone(1976, { loud: 0.1, seconds: 0.4, wait: 0.2 }); },
  kettle: () => { breath({ loud: 0.08, attack: 0.8, seconds: 1.6, low: 1800, high: 4200 }); tone(1046.5, { loud: 0.05, attack: 0.9, seconds: 1.2, bend: 1.12 }); },
  outside: () => [0, 0.5, 1].forEach((wait) => thud(0.12, wait)),
  dead: () => { tone(65.4, { loud: 0.3, attack: 0.02, seconds: 3, shape: 'triangle', bend: 0.5 }); breath({ loud: 0.12, attack: 0.5, seconds: 2.4, low: 500, high: 2600 }); },
};

let dragged = 0;

export const playCue = (cue, state) => SOUNDS[cue.type]?.(cue, state);

/** Cloth on the floor: you hear a costume coming, and from which side, before you see it. */
export function playCloth(state) {
  if (state.t - dragged < 0.55 && state.t >= dragged) return;
  const moving = state.extras.filter((e) => ['come', 'return'].includes(e.mood) && e.room === state.player.room);
  moving.sort((a, b) => far(a, state.player) - far(b, state.player));
  if (!moving[0]) return;
  dragged = state.t;
  breath({ loud: 0.1 * nearness(state, moving[0], 12), attack: 0.12, seconds: 0.36, low: 700, high: 3000, pan: sideOf(state, moving[0]) });
}
