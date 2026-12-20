// At the end of each act it bars the door you used most, if the show can still be finished without it.
import { DOOR } from '../data/doors.js';
import { showCanFinish } from '../rooms/reach.js';
import { belief, learn } from './memory.js';

const USED_OFTEN = 3;

export function barFavouriteDoor(state) {
  const often = Object.entries(state.doorUse)
    .filter(([id, times]) => times >= USED_OFTEN && !DOOR[id].arch && !state.doors[id].barred)
    .sort((a, b) => b[1] - a[1]);
  for (const [id] of often) {
    state.doors[id].barred = true;
    if (showCanFinish(state)) {
      if (belief(state, `door:${id}`) === 0) learn(state, `door:${id}`);
      state.cues.push({ type: 'barred', door: id });
      return id;
    }
    state.doors[id].barred = false;
  }
  return null;
}
