// A show about to begin: every fact about tonight in one plain object, so it can be saved, copied and replayed.
import { BILLINGS, MEMORIES } from '../data/billings.js';
import { PICKUPS } from '../data/pickups.js';
import { between } from '../base/random.js';
import { doorsAsLeft } from '../rooms/door-state.js';
import { teach } from '../hunter/memory.js';
import { openAct } from '../acts/running-order.js';

const actor = () => ({
  room: 'foyer', x: 1.6, z: 11, y: 0, yaw: 0, pitch: 0, health: 100, battery: 0, torch: false, wide: false, aiming: false, hiding: null, hidAt: -9, seenHiding: false,
  crouch: 0, breath: 1, winded: false, running: false, pace: 0, stride: 0, heading: 0, heldBy: null, pull: 0, safeFor: 0, sting: 0, who: 'player',
});

const hunter = () => ({
  on: false, room: 'machinery', x: 20, z: 7, y: -4, yaw: 0, mood: 'away', since: 0, waited: 0, leg: null, stun: 0, limp: 0, wears: [], plate: false, stride: 0,
  spots: [], looks: 0, opening: 0, stoodOutside: false, stageBound: false, wentRound: false, seen: null, who: 'hunter',
});

export function newShow({ billing = 'evening', memory = 'nothing', seed = 1 } = {}) {
  const tonight = BILLINGS.find((b) => b.id === billing);
  const state = {
    billing, memoryId: memory, seed, rng: seed * 7919, t: 0, phase: 'play', ending: null, act: 1, actAt: 0, actsDone: [],
    pace: tonight.pace, lamps: tonight.lamps, drain: tonight.drain, fullHouse: tonight.full,
    player: actor(), hunter: hunter(), extras: [], costumes: [], memory: {}, doors: doorsAsLeft(), doorUse: {}, taken: {},
    items: PICKUPS.map((item) => ({ ...item, taken: false })), bag: [], keys: [], hasTorch: false, hasGun: false, hasBook: false, hasCueSheet: false,
    gun: { load: 'live', ready: 0, kick: 0 }, power: false, fuses: 0, gramophone: 0, chandelier: null, arbors: [0, 0, 0], cue: [], corridorBag: true,
    lines: {}, caught: 0, inLastScene: false, showOver: false, rested: 0, flash: 0, seenRooms: ['foyer'], trail: [],
    tally: { felled: 0, worn: 0, chases: 0, grabs: 0, hides: 0, shots: 0, fooled: 0, hurt: 0 }, cues: [], noises: [],
  };
  state.cue = [0, 1, 2].map(() => Math.floor(between(state, 1, 4.99)));
  teach(state, [...tonight.taught, ...MEMORIES.find((m) => m.id === memory).taught]);
  openAct(state, 1);
  return state;
}
