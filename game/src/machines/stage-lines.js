// The three lines of the last scene. Each hangs over one hiding place on the stage, and each catches the Understudy
// once, when it goes to look where it is sure you are.
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';

const UNDER = 1.7;
const REWIND = 14;
const CAUGHT_FOR = 13;

export const lineReady = (state, machine) => !state.lines[machine.weapon]?.spent && (state.lines[machine.weapon]?.ready ?? 0) <= state.t;

export function underTheLine(state, machine) {
  const front = frontOf(HIDEOUT[machine.mark]);
  return state.hunter.room === 'stage' && Math.hypot(state.hunter.x - front.x, state.hunter.z - front.z) < UNDER;
}

export function pullLine(state, machine) {
  const hit = underTheLine(state, machine);
  state.lines[machine.weapon] = { spent: hit, ready: state.t + REWIND, fell: state.t };
  makeNoise(state, 'machine', LOUD.machine, state.player);
  state.cues.push({ type: 'line', weapon: machine.weapon, hit });
  if (!hit) {
    state.cues.push({ type: 'note', text: `NOTHING UNDER IT. ${REWIND} SECONDS TO WIND IT BACK.` });
    return;
  }
  const { hunter } = state;
  Object.assign(hunter, { stun: CAUGHT_FOR, mood: 'roam', since: state.t, waited: 0, leg: null, spots: [] });
  const known = state.memory[`hide:${machine.mark}`];
  if (known) known.belief = 0;
  state.caught += 1;
  state.cues.push({ type: 'caught', count: state.caught, mark: machine.mark });
}
