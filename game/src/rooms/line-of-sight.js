// What can be seen from where. A look is a straight line walked room by room: it stops at walls and tall furniture
// and goes on through doorways and the windows of the boxes.
import { WINDOWS, otherSide } from '../data/doors.js';
import { ROOM } from '../data/rooms.js';
import { doorsOf } from './walls.js';
import { TALL } from './standing-things.js';

const MAX_ROOMS = 5;

function hitBox(box, x, z, dx, dz) {
  let near = 0;
  let last = Infinity;
  for (const [p, d, low, high] of [[x, dx, box.x0, box.x1], [z, dz, box.z0, box.z1]]) {
    if (Math.abs(d) < 1e-9) {
      if (p < low || p > high) return Infinity;
      continue;
    }
    const t0 = (low - p) / d;
    const t1 = (high - p) / d;
    near = Math.max(near, Math.min(t0, t1));
    last = Math.min(last, Math.max(t0, t1));
  }
  return near <= last && last > 0 ? near : Infinity;
}

const inOpening = (o, x, z) => Math.abs((o.wall === 'x' ? z : x) - o.mid) < o.width / 2;
const onWall = (o, x, z) => Math.abs((o.wall === 'x' ? x : z) - o.at) < 1e-4;

function openingAt(state, room, x, z, feet) {
  for (const d of doorsOf(room)) {
    if (!d.b || !onWall(d, x, z) || !inOpening(d, x, z)) continue;
    const now = state.doors[d.id];
    if (now.shut || now.barred) continue;
    if (d.arch || now.swing > 0.35) return otherSide(d, room);
  }
  if (!feet) for (const w of WINDOWS) if ((w.a === room || w.b === room) && onWall(w, x, z) && inOpening(w, x, z)) return otherSide(w, room);
  return null;
}

/** Walks from a point along a direction; tells how far it got and in which room it stopped. */
export function look(state, roomId, x, z, dx, dz, most, feet = false) {
  let id = roomId;
  let gone = 0;
  for (let n = 0; n < MAX_ROOMS; n += 1) {
    const room = ROOM[id];
    const tx = dx > 0 ? (room.x1 - x) / dx : dx < 0 ? (room.x0 - x) / dx : Infinity;
    const tz = dz > 0 ? (room.z1 - z) / dz : dz < 0 ? (room.z0 - z) / dz : Infinity;
    const wall = Math.max(0, Math.min(tx, tz));
    let stop = wall;
    for (const box of TALL[id]) stop = Math.min(stop, hitBox(box, x, z, dx, dz));
    if (gone + stop >= most) return { far: most, room: id, blocked: false };
    if (stop < wall - 1e-9) return { far: gone + stop, room: id, blocked: true };
    const px = tx <= tz ? (dx > 0 ? room.x1 : room.x0) : x + dx * wall;
    const pz = tz < tx ? (dz > 0 ? room.z1 : room.z0) : z + dz * wall;
    const next = openingAt(state, id, px, pz, feet);
    gone += wall;
    if (!next) return { far: gone, room: id, blocked: true };
    id = next;
    x = px;
    z = pz;
  }
  return { far: gone, room: id, blocked: true };
}

export function canSee(state, from, to, most = 40) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const gap = Math.hypot(dx, dz);
  if (gap > most) return false;
  if (gap < 0.01) return from.room === to.room;
  const got = look(state, from.room, from.x, from.z, dx / gap, dz / gap, gap);
  return !got.blocked && (got.room === to.room || gap - got.far < 0.02);
}
