// Builds each room once, shell and furniture together, and keeps apart the pieces that can change: hiding places turn
// red when they are known, doors swing, machines work.
import { ROOMS } from '../../data/rooms.js';
import { DOORS } from '../../data/doors.js';
import { FURNISHINGS } from '../../data/furnishings.js';
import { HIDEOUTS } from '../../data/hideouts.js';
import { MACHINES } from '../../data/machines.js';
import { makeMesh } from '../canvas-gl.js';
import { Solid } from '../solid.js';
import { place } from '../matrix.js';
import * as cloth from '../furniture/cloth.js';
import * as wood from '../furniture/wood.js';
import * as iron from '../furniture/iron.js';
import { pickupShapes } from '../furniture/pickups.js';
import { buildWalls } from './wall-faces.js';
import { buildFloor } from './floors.js';
import { buildDressing } from './dressing.js';

const BUILDERS = { ...cloth, ...wood, ...iron };

function doorFrame(solid, d) {
  const y = d.y ?? 0;
  const bar = (along0, along1, low, high) => (d.wall === 'x' ? solid.box(d.at - 0.11, low, along0, d.at + 0.11, high, along1, 0.88) : solid.box(along0, low, d.at - 0.11, along1, high, d.at + 0.11, 0.88));
  bar(d.mid - d.width / 2 - 0.12, d.mid - d.width / 2, y, y + d.height + 0.12);
  bar(d.mid + d.width / 2, d.mid + d.width / 2 + 0.12, y, y + d.height + 0.12);
  bar(d.mid - d.width / 2 - 0.12, d.mid + d.width / 2 + 0.12, y + d.height, y + d.height + 0.14);
}

/** One leaf, hinged at its own origin and one metre wide. */
function doorLeaf() {
  return new Solid().box(0, 0.02, -0.025, 1, 1, 0.025, 0.6).box(0.12, 0.08, -0.04, 0.88, 0.44, 0.04, 0.48).box(0.12, 0.52, -0.04, 0.88, 0.94, 0.04, 0.48).box(0.88, 0.45, -0.07, 0.95, 0.49, 0.07, 1);
}

export function buildHouse(gl) {
  const mesh = (solid) => makeMesh(gl, solid);
  const kinds = {};
  const kind = (name) => (kinds[name] ??= mesh(BUILDERS[name]()));
  const rooms = {};
  for (const room of ROOMS) {
    const solid = new Solid();
    buildWalls(solid, room);
    buildFloor(solid, room);
    buildDressing(solid, room);
    for (const d of DOORS) if (d.a === room.id && !d.arch) doorFrame(solid, d);
    for (const piece of FURNISHINGS[room.id]) solid.add(BUILDERS[piece.kind](), piece.x, room.y, piece.z, piece.turn);
    rooms[room.id] = mesh(solid);
  }
  const stand = (p) => ({ ...p, mesh: kind(p.kind), at: place(p.x, ROOMS.find((r) => r.id === p.room).y, p.z, -((p.turn * Math.PI) / 2)) });
  return {
    rooms,
    hideouts: HIDEOUTS.map((p) => ({ ...stand(p), opened: BUILDERS[`${p.kind}Open`] ? kind(`${p.kind}Open`) : null })),
    machines: MACHINES.map(stand),
    leaf: mesh(doorLeaf()),
    iron: mesh(new Solid().box(-0.06, 0, -5.5, 0.06, 6, 5.5, 0.7).box(-0.09, 2.6, -2.6, 0.09, 3.4, 2.6, 0.2)),
    chandelier: mesh(iron.chandelier()),
    bulb: mesh(new Solid().loft([{ y: -0.1, rx: 0.02, rz: 0.02 }, { y: 0, rx: 0.1, rz: 0.1 }, { y: 0.12, rx: 0.05, rz: 0.05 }], { sides: 7, tone: 1 })),
    pickups: Object.fromEntries(Object.entries(pickupShapes()).map(([name, solid]) => [name, mesh(solid)])),
  };
}
