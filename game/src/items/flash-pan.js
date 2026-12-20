// A flash pan: one white moment that blinds whatever was looking at you.
import { far } from '../base/measure.js';
import { canSee } from '../rooms/line-of-sight.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { trickWorks, stagger } from '../hunter/shrug-off.js';
import { takeOut } from './bag.js';

const REACH = 9;
const BLIND = 6;

export function lightFlashPan(state) {
  if (!takeOut(state, 'flash')) return false;
  const { player, hunter } = state;
  state.flash = 1;
  makeNoise(state, 'flash', LOUD.flash, player);
  state.cues.push({ type: 'flash' });
  for (const extra of state.extras) {
    if (['down', 'gone', 'bow'].includes(extra.mood) || far(extra, player) > REACH || !canSee(state, player, extra, REACH)) continue;
    if (player.heldBy === extra.id) player.heldBy = null;
    Object.assign(extra, { mood: 'dazzled', since: state.t, dazzledUntil: state.t + BLIND });
  }
  if (hunter.on && far(hunter, player) < REACH && canSee(state, player, hunter, REACH)) {
    stagger(state, BLIND * trickWorks(state, 'flash'));
  }
  return true;
}
