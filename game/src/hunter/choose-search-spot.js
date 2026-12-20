// Where it looks when it has lost you: only in places you have taught it. It goes across the house for a place it is
// sure of, and to the places it merely knows when they are near. A place you never used, it walks past.
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { walkingDistance } from '../rooms/door-graph.js';
import { believed, belief, SURE } from './memory.js';

const NEAR = 16;
const ANYWHERE = 60;

export function spotsToSearch(state, around) {
  return believed(state, 'hide')
    .filter((id) => !(state.hunter.stageBound && HIDEOUT[id].room !== 'stage'))
    .map((id) => ({ id, sure: belief(state, `hide:${id}`) >= SURE, far: walkingDistance(state, around, { room: HIDEOUT[id].room, ...frontOf(HIDEOUT[id]) }) }))
    .filter((spot) => spot.far < (spot.sure ? ANYWHERE : NEAR))
    .sort((a, b) => Number(b.sure) - Number(a.sure) || a.far - b.far)
    .map((spot) => spot.id);
}
