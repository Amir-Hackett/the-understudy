// Replays of the test player's own shows, stopped at a moment worth looking at. `?replay=name` opens one in the real
// game: every step is played through the same loop a person plays in, and the picture is whatever is there.
import { inBeam } from '../light/torch-cone.js';
import { newShow } from '../show/new-show.js';
import { stepShow, STEP } from '../show/step.js';
import { testPlayer, newMind } from './test-player.js';

/** A costume of this kind stands lit, within so many metres. */
const standsBefore = (state, kind, metres) => state.extras.some((e) => e.kind === kind && e.room === state.player.room && e.mood !== 'gone' && Math.hypot(e.x - state.player.x, e.z - state.player.z) < metres && inBeam(state, e));

export const REPLAYS = {
  corridor: { billing: 'evening', memory: 'nothing', seed: 1, stop: (state) => state.act === 2 && state.player.room === 'corridor' && state.player.torch && standsBefore(state, 'gown', 4) },
  chorus: { billing: 'evening', memory: 'nothing', seed: 1, stop: (state) => state.act === 3 && state.player.room === 'auditorium' },
  house: { billing: 'evening', memory: 'nothing', seed: 1, stop: (state) => state.act === 4, screen: 'house' },
  playbill: { billing: 'evening', memory: 'nothing', seed: 3, stop: (state) => state.phase === 'dead' },
  street: { billing: 'evening', memory: 'nothing', seed: 1, stop: (state) => state.phase === 'escaped' },
};

const LONGEST = 1800;

/** Plays until the moment asked for; `eachStep` lets the game keep what it keeps while a person plays. */
export function playTo({ billing, memory, seed, stop, habits }, eachStep) {
  const state = newShow({ billing, memory, seed });
  const mind = newMind(habits);
  while (state.phase === 'play' && state.t < LONGEST && !stop(state)) {
    stepShow(state, testPlayer(state, mind), STEP);
    eachStep(state, STEP);
  }
  return { state, mind };
}
