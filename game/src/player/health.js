// Being hurt, being mended, and the two ways the show can end for you.
import { takeOut } from '../items/bag.js';

const MEND = 45;

export function hurt(state, amount, cause, more = {}) {
  const { player } = state;
  player.health = Math.max(0, player.health - amount);
  player.sting = 1;
  state.tally.hurt += amount;
  if (player.health <= 0) takeThePart(state, cause, more);
}

/** The Understudy takes your part: the show goes on without you. */
export function takeThePart(state, cause, more = {}) {
  if (state.phase !== 'play') return;
  state.phase = 'dead';
  state.player.health = 0;
  state.ending = { cause, t: state.t, ...more };
  state.cues.push({ type: 'dead', cause });
}

export function bandage(state) {
  if (state.player.health > 95 || !takeOut(state, 'bandage')) return false;
  state.player.health = Math.min(100, state.player.health + MEND);
  state.cues.push({ type: 'mend' });
  return true;
}
