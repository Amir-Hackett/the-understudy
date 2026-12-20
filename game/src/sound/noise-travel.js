// Noise goes through the house the way feet do: round the walls and through the doors. Loudness is how many metres
// of that walk it carries.
import { walkingDistance } from '../rooms/door-graph.js';

export const LOUD = { creep: 1.6, step: 5, run: 12, shot: 40, blank: 40, whistle: 26, machine: 18, gramophone: 38, song: 34, flash: 16, crash: 60 };

export function makeNoise(state, kind, loud, at) {
  state.noises.push({ kind, loud, room: at.room, x: at.x, z: at.z });
}

/** The noise that carries furthest past this listener, or null. */
export function loudestHeard(state, listener, keen = 1) {
  let best = null;
  let over = 0;
  for (const noise of state.noises) {
    const straight = Math.hypot(noise.x - listener.x, noise.z - listener.z);
    if (straight > noise.loud * keen) continue;
    const left = noise.loud * keen - walkingDistance(state, listener, noise);
    if (left > over) [best, over] = [noise, left];
  }
  return best;
}
