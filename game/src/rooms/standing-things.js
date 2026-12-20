// Every solid thing on a room's floor as a box: furniture, hiding places and machines together.
import { ROOMS } from '../data/rooms.js';
import { FURNISHINGS } from '../data/furnishings.js';
import { HIDEOUTS } from '../data/hideouts.js';
import { MACHINES } from '../data/machines.js';
import { footprint } from '../data/furniture-sizes.js';

const SIGHT_HEIGHT = 1.2;

function boxesIn(room) {
  const pieces = [...FURNISHINGS[room.id], ...HIDEOUTS.filter((h) => h.room === room.id), ...MACHINES.filter((m) => m.room === room.id)];
  return pieces.map((piece) => ({ ...footprint(piece), id: piece.id ?? null }));
}

export const SOLIDS = Object.fromEntries(ROOMS.map((room) => [room.id, boxesIn(room)]));
export const TALL = Object.fromEntries(ROOMS.map((room) => [room.id, SOLIDS[room.id].filter((box) => box.h > SIGHT_HEIGHT)]));
