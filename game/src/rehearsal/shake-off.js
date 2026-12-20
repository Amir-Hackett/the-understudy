// What the test player does when the Understudy is after it: a trick it has not seen, a hiding place it does not know,
// a safe room, or simply away.
import { far } from '../base/measure.js';
import { HIDEOUTS, frontOf } from '../data/hideouts.js';
import { ROOM, ROOMS } from '../data/rooms.js';
import { belief } from '../hunter/memory.js';
import { seesYou } from '../hunter/senses.js';
import { countOf } from '../items/bag.js';
import { canSee } from '../rooms/line-of-sight.js';
import { roomMiddle, walkingDistance } from '../rooms/door-graph.js';
import { canShoot, shootAt } from './stay-clear.js';

const ARMS_LENGTH = 4.2;

export const hunted = (state) => state.hunter.on && state.hunter.stun <= 0 && ['chase', 'search', 'cutoff'].includes(state.hunter.mood);

export function tryTrick(state, controls) {
  const { hunter, player } = state;
  if (hunter.stun > 0 || player.room !== hunter.room || far(hunter, player) > ARMS_LENGTH || !canSee(state, player, hunter, 8)) return false;
  if (countOf(state, 'flash') > 0 && belief(state, 'fight:flash') < 2) {
    controls.press.flash = true;
    return true;
  }
  if (far(hunter, player) < 1.7) return false;
  if (canShoot(state, 'blank') && belief(state, 'fight:blank') < 1) {
    shootAt(state, hunter, controls, 'blank');
    return true;
  }
  if (canShoot(state, 'live') && belief(state, 'fight:shot') < 1) {
    shootAt(state, hunter, controls, 'live');
    return true;
  }
  return false;
}

/** The nearest hiding place, again and again, whoever is watching: the player this house was made for. */
function favourite(state, mind) {
  const { player } = state;
  if (mind.refuge && state.t - mind.refugeAt < 6) return mind.refuge;
  const spots = HIDEOUTS.map((h) => ({ room: h.room, ...frontOf(h, 0.85), look: h, use: 'hide', id: h.id, near: 0.5 }));
  mind.refuge = spots.map((at) => ({ ...at, score: walkingDistance(state, player, at, 'player') })).sort((a, b) => a.score - b.score)[0];
  mind.refugeAt = state.t;
  return mind.refuge;
}

/** Somewhere to be instead: scored by how much sooner we get there than it does. */
export function refuge(state, mind) {
  const { player, hunter } = state;
  if (mind.stubborn) return favourite(state, mind);
  const places = [];
  const onStage = state.act === 5 && state.inLastScene && !state.showOver;
  const seen = seesYou(state);
  if (!onStage) {
    for (const h of HIDEOUTS) {
      if (seen || belief(state, `hide:${h.id}`) > 0 || h.room === 'stage') continue;
      const at = { room: h.room, ...frontOf(h, 0.85) };
      const mine = walkingDistance(state, player, at, 'player');
      if (mine < 24) places.push({ ...at, look: h, use: 'hide', id: h.id, near: 0.5, score: mine - walkingDistance(state, hunter, at) * 0.7 });
    }
    for (const r of ROOMS) {
      if (!r.safe) continue;
      const at = roomMiddle(r.id);
      const mine = walkingDistance(state, player, at, 'player');
      if (mine < 60) places.push({ ...at, use: null, near: 1, score: mine - walkingDistance(state, hunter, { room: hunter.room, x: hunter.x, z: hunter.z }) - 2 });
    }
  }
  const room = ROOM[player.room];
  for (const [x, z] of [[room.x0 + 1, room.z0 + 1], [room.x1 - 1, room.z0 + 1], [room.x0 + 1, room.z1 - 1], [room.x1 - 1, room.z1 - 1]]) {
    places.push({ room: room.id, x, z, use: null, near: 0.8, score: 9 + Math.hypot(x - player.x, z - player.z) - Math.hypot(x - hunter.x, z - hunter.z) * 1.4 });
  }
  if (mind.refuge && state.t - mind.refugeAt < 1.2) return mind.refuge;
  mind.refuge = places.sort((a, b) => a.score - b.score)[0];
  mind.refugeAt = state.t;
  return mind.refuge;
}
