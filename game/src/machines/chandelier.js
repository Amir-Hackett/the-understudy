// Two tons of glass on one winch. Bring them under it, then let it go.
import { CHANDELIER } from '../data/machines.js';
import { fall } from '../extras/fall-and-rise.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';

export const CROWD_WANTED = 3;
const NEVER = 1e9; // a number and not Infinity, which a saved show would lose

export function crowdBeneath(state) {
  return state.extras.filter((e) => !['down', 'gone'].includes(e.mood) && e.room === CHANDELIER.room && Math.hypot(e.x - CHANDELIER.x, e.z - CHANDELIER.z) < CHANDELIER.reach);
}

export function dropChandelier(state) {
  const crowd = crowdBeneath(state);
  if (crowd.length < CROWD_WANTED) {
    state.cues.push({ type: 'note', text: 'TOO FEW BENEATH IT. WIND THE GRAMOPHONE AND LET THEM GATHER.' });
    return;
  }
  for (const extra of crowd) {
    fall(state, extra);
    extra.riseAt = NEVER;
  }
  state.chandelier = { fell: state.t, crushed: crowd.length };
  state.gramophone = 0;
  makeNoise(state, 'crash', LOUD.crash, CHANDELIER);
  state.cues.push({ type: 'crash', crushed: crowd.length });
}
