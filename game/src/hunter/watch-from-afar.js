// In the first act it only watches: a tall shape at the turn of the grand stair, gone when the light finds it.
import { far } from '../base/measure.js';
import { canSee } from '../rooms/line-of-sight.js';
import { inBeam } from '../light/torch-cone.js';

const PERCH = { room: 'grandstair', x: 2.1, z: 20.6, y: 0, yaw: -Math.PI / 2 };

export function takePerch(state) {
  Object.assign(state.hunter, PERCH, { mood: 'watch', since: state.t });
}

export function watchFromAfar(state, dt) {
  const { hunter, player } = state;
  if (hunter.mood !== 'watch') return;
  const seen = canSee(state, player, hunter, 16) && inBeam(state, hunter, 1.6);
  hunter.lit = seen ? (hunter.lit ?? 0) + dt : 0;
  if (hunter.lit < 0.9 && far(hunter, player) > 5) return;
  hunter.mood = 'away';
  state.cues.push({ type: 'glimpse' });
}
