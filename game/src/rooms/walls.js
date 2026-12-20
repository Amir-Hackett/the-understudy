// Feet and walls: moves a body inside its room, slides it along furniture, and hands it to the next room when it
// steps through an open doorway. Returns the door it crossed, if any.
import { DOORS, otherSide } from '../data/doors.js';
import { ROOM } from '../data/rooms.js';
import { clamp } from '../base/measure.js';
import { SOLIDS } from './standing-things.js';
import { canPass } from './door-state.js';
import { floorAt } from './floor-height.js';

const DOORS_OF = Object.fromEntries(Object.keys(ROOM).map((id) => [id, DOORS.filter((d) => d.a === id || d.b === id)]));
export const doorsOf = (room) => DOORS_OF[room];

function doorwayAt(state, body, x, z, radius, who) {
  for (const d of DOORS_OF[body.room]) {
    const across = d.wall === 'x' ? x - d.at : z - d.at;
    const along = d.wall === 'x' ? z - d.mid : x - d.mid;
    if (Math.abs(across) < radius + 0.02 && Math.abs(along) < d.width / 2 - radius * 0.6 && canPass(state, d, who)) return d;
  }
  return null;
}

function pushOut(body, box, radius) {
  const nx = clamp(body.x, box.x0, box.x1);
  const nz = clamp(body.z, box.z0, box.z1);
  const dx = body.x - nx;
  const dz = body.z - nz;
  const gap = Math.hypot(dx, dz);
  if (gap >= radius) return;
  if (gap > 1e-6) {
    body.x = nx + (dx / gap) * radius;
    body.z = nz + (dz / gap) * radius;
    return;
  }
  const outs = [[body.x - box.x0, -1, 0], [box.x1 - body.x, 1, 0], [body.z - box.z0, 0, -1], [box.z1 - body.z, 0, 1]];
  const [depth, sx, sz] = outs.reduce((best, o) => (o[0] < best[0] ? o : best));
  body.x += sx * (depth + radius);
  body.z += sz * (depth + radius);
}

export function moveBody(state, body, dx, dz, radius, who) {
  const room = ROOM[body.room];
  let x = body.x + dx;
  let z = body.z + dz;
  const way = doorwayAt(state, body, x, z, radius, who);
  let crossed = null;
  if (way) {
    if (way.wall === 'x') z = clamp(z, way.mid - way.width / 2 + radius * 0.7, way.mid + way.width / 2 - radius * 0.7);
    else x = clamp(x, way.mid - way.width / 2 + radius * 0.7, way.mid + way.width / 2 - radius * 0.7);
    const next = ROOM[otherSide(way, body.room)];
    const inside = way.wall === 'x' ? x > next.x0 && x < next.x1 : z > next.z0 && z < next.z1;
    if (inside) {
      body.room = next.id;
      crossed = way;
    }
    if (way.wall === 'x') z = clamp(z, room.z0, room.z1);
    else x = clamp(x, room.x0, room.x1);
  } else {
    x = clamp(x, room.x0 + radius, room.x1 - radius);
    z = clamp(z, room.z0 + radius, room.z1 - radius);
  }
  body.x = x;
  body.z = z;
  for (const box of SOLIDS[body.room]) pushOut(body, box, radius);
  body.y = floorAt(ROOM[body.room], body.x, body.z);
  return crossed;
}
