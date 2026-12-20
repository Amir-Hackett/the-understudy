// The house as a web of doors: the shortest list of doors between two places, and how far that walk is.
import { otherSide } from '../data/doors.js';
import { ROOM } from '../data/rooms.js';
import { canPass, doorPoint } from './door-state.js';
import { doorsOf } from './walls.js';

/**
 * Walks outward from a place until it meets the room asked for. `without` names one door to leave out, so a
 * caller can ask for another way round.
 */
export function route(state, from, to, who, without = null) {
  if (from.room === to.room) return { doors: [], far: Math.hypot(from.x - to.x, from.z - to.z) };
  const best = {};
  const open = [];
  const push = (room, at, far, doors) => {
    for (const d of doorsOf(room)) {
      if (d.id === without || !(canPass(state, d, who) || (who === 'player' && boltIsMine(state, d, room)))) continue;
      const p = doorPoint(d);
      const total = far + Math.hypot(p.x - at.x, p.z - at.z);
      const next = otherSide(d, room);
      const key = `${d.id}>${next}`;
      if (best[key] !== undefined && best[key] <= total) continue;
      best[key] = total;
      open.push({ far: total, room: next, at: p, doors: [...doors, d] });
    }
  };
  push(from.room, from, 0, []);
  while (open.length > 0) {
    let i = 0;
    for (let n = 1; n < open.length; n += 1) if (score(open[n], to) < score(open[i], to)) i = n;
    const now = open.splice(i, 1)[0];
    if (now.done) return { doors: now.doors, far: now.far };
    if (now.room === to.room) open.push({ ...now, far: now.far + Math.hypot(now.at.x - to.x, now.at.z - to.z), done: true });
    else push(now.room, now.at, now.far, now.doors);
  }
  return null;
}

const score = (leg) => leg.far;

/** A door bolted on your own side is a door you can open. */
function boltIsMine(state, d, room) {
  const now = state.doors[d.id];
  return now.bolted && d.bolt === room && !now.barred && !now.locked && !now.shut;
}

export function walkingDistance(state, from, to, who = 'hunter') {
  const way = route(state, from, to, who);
  return way ? way.far : Infinity;
}

/** The rooms one door away that this walker may enter. */
export function nextRooms(state, room, who) {
  return doorsOf(room).filter((d) => canPass(state, d, who)).map((d) => otherSide(d, room));
}

export const roomMiddle = (id) => ({ room: id, x: (ROOM[id].x0 + ROOM[id].x1) / 2, z: (ROOM[id].z0 + ROOM[id].z1) / 2 });
