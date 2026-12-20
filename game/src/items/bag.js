// Eight places and no more. A fuse takes two, so carrying one means leaving something.
import { PLACES, STACK } from '../data/pickups.js';

export const BAG_PLACES = 8;

export const placesUsed = (state) => state.bag.reduce((sum, stack) => sum + PLACES[stack.kind], 0);
export const countOf = (state, kind) => state.bag.reduce((sum, stack) => sum + (stack.kind === kind ? stack.count : 0), 0);

export function fits(state, kind, count = 1) {
  const loose = state.bag.reduce((sum, stack) => sum + (stack.kind === kind ? STACK[kind] - stack.count : 0), 0);
  return loose >= count || placesUsed(state) + PLACES[kind] <= BAG_PLACES;
}

export function putIn(state, kind, count = 1) {
  if (!fits(state, kind, count)) return false;
  let left = count;
  for (const stack of state.bag) {
    if (stack.kind !== kind) continue;
    const add = Math.min(left, STACK[kind] - stack.count);
    stack.count += add;
    left -= add;
  }
  if (left > 0) state.bag.push({ kind, count: left });
  return true;
}

export function takeOut(state, kind) {
  for (let i = state.bag.length - 1; i >= 0; i -= 1) {
    const stack = state.bag[i];
    if (stack.kind !== kind) continue;
    stack.count -= 1;
    if (stack.count === 0) state.bag.splice(i, 1);
    return true;
  }
  return false;
}

/** Leaves one stack on the floor where you stand; it can be picked up again. */
export function leaveBehind(state, slot) {
  const stack = state.bag[slot];
  if (!stack) return false;
  state.bag.splice(slot, 1);
  const { room, x, z } = state.player;
  state.items.push({ id: `left${state.items.length}`, kind: stack.kind, room, x, z, count: stack.count, taken: false });
  state.cues.push({ type: 'left', kind: stack.kind });
  return true;
}
