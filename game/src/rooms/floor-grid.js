// The way across one room: a grid of half-metre squares, with the furniture taken out, searched from where a body
// stands to where it wants to be.
import { ROOM } from '../data/rooms.js';
import { SOLIDS } from './standing-things.js';

const CELL = 0.5;
const CLEARANCE = 0.34;
const STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
const GRIDS = {};

const blockedAt = (id, x, z, gap) => SOLIDS[id].some((b) => x > b.x0 - gap && x < b.x1 + gap && z > b.z0 - gap && z < b.z1 + gap);

function gridOf(id) {
  if (GRIDS[id]) return GRIDS[id];
  const room = ROOM[id];
  const wide = Math.round((room.x1 - room.x0) / CELL);
  const deep = Math.round((room.z1 - room.z0) / CELL);
  const open = new Uint8Array(wide * deep);
  for (let i = 0; i < open.length; i += 1) {
    open[i] = blockedAt(id, room.x0 + ((i % wide) + 0.5) * CELL, room.z0 + (Math.floor(i / wide) + 0.5) * CELL, CLEARANCE) ? 0 : 1;
  }
  GRIDS[id] = { room, wide, deep, open };
  return GRIDS[id];
}

export function clearLine(id, x, z, tx, tz) {
  const gap = Math.hypot(tx - x, tz - z);
  const parts = Math.ceil(gap / 0.2);
  for (let i = 1; i < parts; i += 1) if (blockedAt(id, x + ((tx - x) * i) / parts, z + ((tz - z) * i) / parts, CLEARANCE - 0.04)) return false;
  return true;
}

function nearestOpen(grid, x, z) {
  const cx = Math.max(0, Math.min(grid.wide - 1, Math.floor((x - grid.room.x0) / CELL)));
  const cz = Math.max(0, Math.min(grid.deep - 1, Math.floor((z - grid.room.z0) / CELL)));
  if (grid.open[cz * grid.wide + cx]) return cz * grid.wide + cx;
  let best = cz * grid.wide + cx;
  let gap = Infinity;
  for (let i = 0; i < grid.open.length; i += 1) {
    if (!grid.open[i]) continue;
    const d = Math.hypot((i % grid.wide) - cx, Math.floor(i / grid.wide) - cz);
    if (d < gap) [gap, best] = [d, i];
  }
  return best;
}

/** The points to walk through, in order; `cost` may make some squares dearer than others. */
export function pathInRoom(id, x, z, tx, tz, cost = null) {
  if (!cost && clearLine(id, x, z, tx, tz)) return [{ x: tx, z: tz }];
  const grid = gridOf(id);
  const start = nearestOpen(grid, x, z);
  const goal = nearestOpen(grid, tx, tz);
  const from = new Int32Array(grid.open.length).fill(-1);
  const spent = new Float64Array(grid.open.length).fill(Infinity); // not 32 bits: a total that rounds up would look cheaper for ever
  const done = new Uint8Array(grid.open.length);
  const open = [[0, start]];
  const gx = goal % grid.wide;
  const gz = Math.floor(goal / grid.wide);
  spent[start] = 0;
  while (open.length > 0) {
    let best = 0;
    for (let i = 1; i < open.length; i += 1) if (open[i][0] < open[best][0]) best = i;
    const at = open[best][1];
    open[best] = open[open.length - 1];
    open.pop();
    if (at === goal) break;
    if (done[at]) continue;
    done[at] = 1;
    const cx = at % grid.wide;
    const cz = Math.floor(at / grid.wide);
    for (const [sx, sz, len] of STEPS) {
      const nx = cx + sx;
      const nz = cz + sz;
      if (nx < 0 || nz < 0 || nx >= grid.wide || nz >= grid.deep) continue;
      const next = nz * grid.wide + nx;
      if (!grid.open[next] || (sx && sz && (!grid.open[cz * grid.wide + nx] || !grid.open[nz * grid.wide + cx]))) continue;
      const dear = cost ? cost(grid.room.x0 + (nx + 0.5) * CELL, grid.room.z0 + (nz + 0.5) * CELL) : 0;
      const total = spent[at] + len * (1 + dear);
      if (total >= spent[next]) continue;
      spent[next] = total;
      from[next] = at;
      open.push([total + Math.hypot(nx - gx, nz - gz), next]);
    }
  }
  const points = [{ x: tx, z: tz }];
  for (let at = goal; at !== start && at >= 0; at = from[at]) points.push({ x: grid.room.x0 + ((at % grid.wide) + 0.5) * CELL, z: grid.room.z0 + (Math.floor(at / grid.wide) + 0.5) * CELL });
  return points.reverse();
}
