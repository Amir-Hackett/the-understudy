// How an empty costume comes to know you are there: by sight, slowly, or at once by a loud noise.
import { COSTUMES } from '../data/costumes.js';
import { far, turnGap, yawTo, turnToward } from '../base/measure.js';
import { canSee } from '../rooms/line-of-sight.js';
import { visibleFrom } from '../light/exposure.js';
import { loudestHeard } from '../sound/noise-travel.js';

const FIELD = 1.4;
const MUSIC = ['song', 'gramophone'];
/** They are quick to music and slow to everything else. */
const DULL = 0.35;

export function canSeeYou(state, extra) {
  const { player } = state;
  if (player.hiding) return false;
  const gap = far(extra, player);
  const reach = Math.min(COSTUMES[extra.kind].sight, visibleFrom(state));
  if (gap > reach) return false;
  if (gap > 1.4 && Math.abs(turnGap(extra.yaw, yawTo(extra, player))) > FIELD) return false;
  return canSee(state, extra, player, reach);
}

/** The collar turns toward you before the feet do. */
export function turnCollar(state, extra, dt) {
  const gap = far(extra, state.player);
  if (extra.kind === 'sheet' || state.player.hiding || gap > 14 || !canSee(state, extra, state.player, 14)) return;
  extra.yaw = turnToward(extra.yaw, yawTo(extra, state.player), 0.55 * dt);
}

/** True once it has seen you for long enough, or heard something worth walking to. */
export function noticed(state, extra, dt) {
  const sees = canSeeYou(state, extra);
  extra.aware = Math.max(0, extra.aware + (sees ? dt : -dt * 0.5));
  if (sees && extra.aware > COSTUMES[extra.kind].notice) {
    extra.target = { room: state.player.room, x: state.player.x, z: state.player.z, t: state.t };
    return true;
  }
  if (state.noises.length === 0 || extra.kind === 'sheet') return false;
  const noise = loudestHeard(state, extra);
  if (!noise) return false;
  const music = MUSIC.includes(noise.kind);
  if (!music && Math.hypot(noise.x - extra.x, noise.z - extra.z) > noise.loud * DULL) return false;
  extra.called = music;
  extra.target = { room: noise.room, x: noise.x, z: noise.z, t: state.t };
  return true;
}
