// Between chases it goes about the house: to a costume left on the floor, to a stair or a hiding place it is sure of,
// and otherwise to rooms not far from yours. Once, it stands outside your safe room and listens.
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { chance, pick } from '../base/random.js';
import { nextRooms, roomMiddle, walkingDistance } from '../rooms/door-graph.js';
import { doorsOf } from '../rooms/walls.js';
import { otherSide } from '../data/doors.js';
import { believed, SURE } from './memory.js';
import { nearestCostume } from './wear-costume.js';
import { farSide } from './cut-off.js';

function roomsAbout(state, room, steps) {
  let ring = [room];
  for (let n = 0; n < steps; n += 1) ring = [...new Set(ring.flatMap((id) => [id, ...nextRooms(state, id, 'hunter')]))];
  return ring.filter((id) => !ROOM[id].safe);
}

function besideSafeRoom(room) {
  const d = doorsOf(room).find((door) => door.b && !ROOM[otherSide(door, room)].safe);
  return d ? farSide(d, room) : null;
}

export function nextLeg(state) {
  const { hunter, player } = state;
  if (hunter.stageBound) return { ...roomMiddle('stage'), x: 35 + chance(state) * 8, z: 4 + chance(state) * 10, why: 'pace', wait: 2 };
  if (ROOM[player.room].safe) {
    if (state.act >= 3 && !hunter.stoodOutside) {
      hunter.stoodOutside = true;
      state.cues.push({ type: 'outside' });
      return { ...besideSafeRoom(player.room), why: 'outside', wait: 14 };
    }
    const away = roomsAbout(state, hunter.room, 2).filter((id) => walkingDistance(state, roomMiddle(id), { ...farSafe(player.room) }) > 18);
    if (away.length) return { ...roomMiddle(pick(state, away)), why: 'drift', wait: 6 };
  }
  const costume = nearestCostume(state);
  if (costume && chance(state) < 0.6) return { room: costume.room, x: costume.x, z: costume.z, why: 'costume', costume: costume.id, wait: 2.4 };
  const places = believed(state, 'hide', SURE);
  if (places.length && chance(state) < 0.5) return { room: HIDEOUT[places[0]].room, ...frontOf(HIDEOUT[places[0]]), why: 'spot', spot: places[0], wait: 1.5 };
  const stairs = believed(state, 'stair', SURE).filter((id) => id !== player.room);
  if (stairs.length && chance(state) < 0.35) return { ...roomMiddle(stairs[0]), why: 'stair', stair: stairs[0], wait: 9 };
  const rooms = roomsAbout(state, player.room, chance(state) < 0.5 ? 1 : 2).filter((id) => id !== hunter.room);
  const to = rooms.length ? pick(state, rooms) : hunter.room;
  return { ...roomMiddle(to), why: 'drift', wait: 3 + chance(state) * 4 };
}

const farSafe = (room) => besideSafeRoom(room) ?? roomMiddle('corridor');
