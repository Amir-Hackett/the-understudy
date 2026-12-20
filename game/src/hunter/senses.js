// What the Understudy can see and hear of you tonight.
import { far, turnGap, yawTo } from '../base/measure.js';
import { ROOM } from '../data/rooms.js';
import { canSee } from '../rooms/line-of-sight.js';
import { visibleFrom } from '../light/exposure.js';
import { loudestHeard } from '../sound/noise-travel.js';
import { belief } from './memory.js';

const FIELD = 1.15;
const TOUCH = 1.6;

export function seesYou(state) {
  const { hunter, player } = state;
  if (player.hiding || ROOM[player.room].safe) return false;
  const gap = far(hunter, player);
  const reach = visibleFrom(state) + belief(state, 'light:beam') * 3 * (player.torch ? 1 : 0);
  if (gap > reach) return false;
  if (gap > TOUCH && Math.abs(turnGap(hunter.yaw, yawTo(hunter, player))) > FIELD) return false;
  return canSee(state, hunter, player, reach);
}

export function hearsYou(state) {
  const keen = 1 + 0.3 * belief(state, 'light:dark') * (state.player.torch ? 0 : 1);
  return loudestHeard(state, state.hunter, keen);
}
