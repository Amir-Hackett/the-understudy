// Sleeves with nothing in them, closing. Pull free, or spend a stage hook and be free at once.
import { COSTUMES } from '../data/costumes.js';
import { far } from '../base/measure.js';
import { hurt } from '../player/health.js';
import { takeOut } from '../items/bag.js';
import { moveBody } from '../rooms/walls.js';

const CLOSE_FOR = 0.3;
const SQUEEZE = 13;
const PULL = 0.2;
const SLIPPING = 0.3;
const STAGGER = 3;
const SHOVE = 1.1;

/** How near the player's middle may pass before the sleeves close. */
export const gripOf = (kind) => COSTUMES[kind].half + 0.32;

export function tryGrab(state, extra, dt) {
  const { player } = state;
  const near = !player.hiding && !player.heldBy && player.room === extra.room && far(extra, player) < gripOf(extra.kind);
  extra.touch = near ? extra.touch + dt : 0;
  if (extra.touch < CLOSE_FOR || player.safeFor > 0) return;
  player.heldBy = extra.id;
  player.pull = 0;
  extra.mood = 'hold';
  extra.touch = 0;
  state.tally.grabs += 1;
  state.cues.push({ type: 'grab', kind: extra.kind });
}

function breakFree(state, extra) {
  state.player.heldBy = null;
  state.player.safeFor = 1.6;
  const gap = far(extra, state.player) || 1;
  moveBody(state, extra, ((extra.x - state.player.x) / gap) * SHOVE, ((extra.z - state.player.z) / gap) * SHOVE, 0.28, 'extra');
  Object.assign(extra, { mood: 'stagger', since: state.t });
  state.cues.push({ type: 'free' });
}

export function stepHold(state, controls, dt) {
  const { player } = state;
  const extra = state.extras.find((e) => e.id === player.heldBy);
  if (!extra || extra.mood !== 'hold') {
    player.heldBy = null;
    return;
  }
  hurt(state, SQUEEZE * dt, 'crowd', { kind: extra.kind });
  player.pull += SLIPPING * dt + (controls.press.struggle ? PULL : 0);
  if (controls.press.hook && takeOut(state, 'hook')) player.pull = 1;
  if (player.pull >= 1) breakFree(state, extra);
}

export const staggerOver = (state, extra) => state.t - extra.since > STAGGER;
