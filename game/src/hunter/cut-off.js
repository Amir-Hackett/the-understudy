// When you run for a door it knows, it does not follow. It goes round, and stands on the other side.
import { otherSide } from '../data/doors.js';
import { doorsOf } from '../rooms/walls.js';
import { canPass, doorPoint } from '../rooms/door-state.js';
import { route } from '../rooms/door-graph.js';
import { ROOM } from '../data/rooms.js';
import { belief, KNOWS } from './memory.js';

const LONGEST_WAY_ROUND = 34;

export function farSide(d, room) {
  const p = doorPoint(d, otherSide(d, room) === d.b ? 1 : -1);
  return { room: otherSide(d, room), x: p.x, z: p.z, door: d.id };
}

/** The known door out of your room that it can reach from behind, if there is one. */
export function waitingPlace(state, quarry) {
  const hunter = state.hunter;
  for (const d of doorsOf(quarry.room)) {
    if (!d.b || d.arch || belief(state, `door:${d.id}`) < KNOWS || !canPass(state, d, 'player')) continue;
    const place = farSide(d, quarry.room);
    if (ROOM[place.room].safe) continue;
    const way = route(state, hunter, place, 'hunter', d.id);
    if (way && way.far < LONGEST_WAY_ROUND && !way.doors.some((other) => other.id === d.id)) return place;
  }
  return null;
}
