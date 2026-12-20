// How the test player keeps away from costumes: dear squares near them, and a shot when there is no way round.
import { far, yawTo } from '../base/measure.js';
import { COSTUMES } from '../data/costumes.js';
import { gripOf } from '../extras/grab.js';
import { countOf } from '../items/bag.js';
import { canSee } from '../rooms/line-of-sight.js';

const UP = (e) => !['down', 'gone', 'bow', 'dazzled'].includes(e.mood);

export function dearNearCostumes(state) {
  const near = state.extras.filter((e) => UP(e) && e.room === state.player.room);
  if (!near.length) return null;
  return (x, z) => {
    let sum = 0;
    for (const e of near) {
      const gap = Math.hypot(e.x - x, e.z - z) - gripOf(e.kind);
      if (gap < 0.15) sum += 40;
      else if (gap < 1.2) sum += 3 * (1.2 - gap);
    }
    return sum;
  };
}

/** The costume about to close on us, if any. */
export function pressing(state, within = 1.6) {
  const { player } = state;
  let best = null;
  for (const e of state.extras) {
    if (!UP(e) || e.room !== player.room) continue;
    const gap = far(e, player) - COSTUMES[e.kind].half;
    if (gap < within && (!best || gap < best.gap)) best = { body: e, gap };
  }
  return best;
}

/** Aims at a body and fires when the muzzle is on it. */
export function shootAt(state, body, controls, load) {
  const { player } = state;
  controls.aim = true;
  controls.yaw = yawTo(player, body);
  controls.pitch = Math.atan2(body.y + 1.3 - player.y - 1.5, far(body, player));
  controls.forward = -0.6;
  if (state.gun.load !== load) controls.press.swap = true;
  else if (player.aiming && state.t >= state.gun.ready && canSee(state, player, body, 16)) controls.press.fire = true;
}

export const canShoot = (state, load) => state.hasGun && countOf(state, load) > 0;
