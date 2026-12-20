// Whatever you put down leaves its costume, and the Understudy puts the costume on.
import { walkingDistance } from '../rooms/door-graph.js';

const WORTH_THE_WALK = 45;

export function nearestCostume(state) {
  let best = null;
  let gap = WORTH_THE_WALK;
  for (const costume of state.costumes) {
    if (costume.taken || state.hunter.wears.includes(costume.kind)) continue;
    const d = walkingDistance(state, state.hunter, costume);
    if (d < gap) [best, gap] = [costume, d];
  }
  return best;
}

export function putOn(state, costume) {
  costume.taken = true;
  state.hunter.wears.push(costume.kind);
  state.tally.worn += 1;
  const extra = state.extras.find((e) => e.id === costume.extra);
  if (extra) extra.mood = 'gone';
  state.cues.push({ type: 'wears', kind: costume.kind });
}

export const gripReach = (state) => 0.95 + (state.hunter.wears.includes('gown') ? 0.35 : 0);

/** Dancing shoes: a second and a half of running in every nine. */
export function shoesSpeed(state) {
  return state.hunter.wears.includes('dancer') && state.t % 9 < 1.5 ? 1.45 : 1;
}

/** A stolen voice: it calls the Extras in when it first sees you. */
export const hasVoice = (state) => state.hunter.wears.includes('chorus');
export const standsAsFurniture = (state) => state.hunter.wears.includes('sheet');
