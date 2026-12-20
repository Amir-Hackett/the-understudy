// Its hands. Found in a hiding place, you are finished; caught in the open, you are hurt and thrown clear.
import { hurt, takeThePart } from '../player/health.js';
import { takeOut, countOf } from '../items/bag.js';
import { moveBody } from '../rooms/walls.js';
import { trickWorks, stagger } from './shrug-off.js';

const BLOW = 34;
const BOW = 2.6;

export function strike(state) {
  const { hunter, player } = state;
  const gap = Math.hypot(player.x - hunter.x, player.z - hunter.z) || 1;
  if (countOf(state, 'hook') > 0) {
    takeOut(state, 'hook');
    stagger(state, 1.2 + 3 * trickWorks(state, 'hook'));
    state.cues.push({ type: 'hooked' });
    return;
  }
  hunter.stun = BOW;
  state.cues.push({ type: 'struck' });
  moveBody(state, player, ((player.x - hunter.x) / gap) * 0.9, ((player.z - hunter.z) / gap) * 0.9, 0.3, 'player');
  hurt(state, BLOW, 'caught');
}

export function openHideout(state, id, sawYou) {
  takeThePart(state, sawYou ? 'seenhiding' : 'hidtwice', { hideout: id });
}
