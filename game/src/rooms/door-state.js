// Which doors are shut, to whom, and why. The player needs keys and bolts; the Extras need an open way; the
// Understudy has every key in the house, but not the safe rooms.
import { DOORS, DOOR } from '../data/doors.js';
import { ROOM } from '../data/rooms.js';

export function doorsAsLeft() {
  const doors = {};
  for (const d of DOORS) doors[d.id] = { locked: Boolean(d.key), bolted: Boolean(d.bolt), barred: false, shut: d.id === 'street', swing: 0 };
  return doors;
}

export function canPass(state, d, who) {
  const now = state.doors[d.id];
  if (now.shut || !d.b) return false;
  if (who !== 'player' && (ROOM[d.a].safe || ROOM[d.b].safe)) return false;
  if (who === 'hunter') return true;
  return !now.locked && !now.bolted && !now.barred;
}

export function whyShut(state, d) {
  const now = state.doors[d.id];
  if (d.id === 'street') return 'LOCKED UNTIL THE SHOW ENDS';
  if (now.shut) return 'THE IRON CURTAIN IS DOWN';
  if (now.barred) return 'IT BARRED THIS DOOR: YOU USED IT TOO OFTEN';
  if (now.bolted) return 'BOLTED FROM THE OTHER SIDE';
  return `NEEDS THE ${DOOR[d.id].key.toUpperCase()} KEY`;
}

export function unlock(state, id) {
  state.doors[id].locked = false;
}

export function drawBolt(state, id) {
  state.doors[id].bolted = false;
}

/** Doors swing open to whoever is near and fall shut behind them. */
export function swingDoors(state, bodies, dt) {
  for (const d of DOORS) {
    const now = state.doors[d.id];
    const near = bodies.some((b) => (b.room === d.a || b.room === d.b) && nearDoor(d, b) < 1.5 && canPass(state, d, b.who));
    now.swing = Math.max(0, Math.min(1, now.swing + (near ? 3.2 : -1.1) * dt));
  }
}

export function nearDoor(d, body) {
  const across = d.wall === 'x' ? body.x - d.at : body.z - d.at;
  const along = d.wall === 'x' ? body.z - d.mid : body.x - d.mid;
  return Math.hypot(across, Math.max(0, Math.abs(along) - d.width / 2 + 0.3));
}

export function doorPoint(d, side = 0) {
  const room = side === 0 ? null : ROOM[side > 0 ? d.b : d.a];
  const push = room ? (d.wall === 'x' ? Math.sign((room.x0 + room.x1) / 2 - d.at) : Math.sign((room.z0 + room.z1) / 2 - d.at)) * 0.8 : 0;
  return d.wall === 'x' ? { x: d.at + push, z: d.mid } : { x: d.mid, z: d.at + push };
}
