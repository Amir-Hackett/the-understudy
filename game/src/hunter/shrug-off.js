// How much a trick still works on it: all of it the first time, less than half the second, almost nothing after.
import { learn } from './memory.js';

const LEFT = [1, 0.45, 0.08];

/** Uses a trick against it, teaches it the trick, and returns how much of the effect is left. */
export function trickWorks(state, trick) {
  return LEFT[learn(state, `fight:${trick}`)];
}

/** The first shot after it puts on a breastplate is wasted, once for each chase. */
export function breastplateTakesIt(state) {
  const hunter = state.hunter;
  if (!hunter.wears.includes('soldier') || !hunter.plate) return false;
  hunter.plate = false;
  state.cues.push({ type: 'clang' });
  return true;
}

export function stagger(state, seconds) {
  const hunter = state.hunter;
  if (seconds < 0.3) return;
  hunter.stun = Math.max(hunter.stun, seconds);
  state.cues.push({ type: 'stagger', seconds });
}
