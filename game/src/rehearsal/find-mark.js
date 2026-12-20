// Where the test player has to stand for what the act wants next.
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { MACHINE } from '../data/machines.js';
import { PLACES } from '../data/pickups.js';
import { roomMiddle } from '../rooms/door-graph.js';
import { goalNow } from '../acts/running-order.js';
import { fits } from '../items/bag.js';

const DETOUR = 7;

export function markFor(state, goal) {
  if (goal.item) {
    const item = state.items.find((i) => i.id === goal.item);
    return { room: item.room, x: item.x, z: item.z, use: 'item', id: item.id, near: 0.9 };
  }
  if (goal.machine) {
    const m = MACHINE[goal.machine];
    return { room: m.room, ...frontOf(m, 0.85), look: m, use: 'machine', id: m.id, near: 0.5 };
  }
  if (goal.hideout) {
    const h = HIDEOUT[goal.hideout];
    return { room: h.room, ...frontOf(h, 0.85), look: h, use: 'hide', id: h.id, near: 0.5 };
  }
  if (goal.door) return { room: 'foyer', x: 0.4, z: 11, use: null, near: 0.1 };
  return { ...roomMiddle(goal.room), use: null, near: 0.6 };
}

/** Supplies close enough to the way to be worth the steps. */
function supplyNear(state) {
  const { player } = state;
  return state.items.find((i) => !i.taken && i.room === player.room && PLACES[i.kind] && i.kind !== 'fuse' && !i.id.startsWith('left')
    && Math.hypot(i.x - player.x, i.z - player.z) < DETOUR && fits(state, i.kind, i.count));
}

export function nextMark(state) {
  const goal = goalNow(state);
  if (!goal) return null;
  const supply = state.act < 5 && goal.machine !== 'gramophone' && goal.machine !== 'winch' ? supplyNear(state) : null;
  if (supply) return { room: supply.room, x: supply.x, z: supply.z, use: 'item', id: supply.id, near: 0.9 };
  return markFor(state, goal);
}
