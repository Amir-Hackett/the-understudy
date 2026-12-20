// Plays the last moments over again with one thing done differently, and sees whether you live.
import { HIDEOUTS, frontOf } from '../data/hideouts.js';
import { ROOM, ROOMS } from '../data/rooms.js';
import { belief } from '../hunter/memory.js';
import { countOf } from '../items/bag.js';
import { roomMiddle, walkingDistance } from '../rooms/door-graph.js';
import { stepShow, STEP } from '../show/step.js';
import { newMind, walkTo } from './test-player.js';

const LIVES_FOR = 22;
const FURTHEST = 26;

function survives(moment, plan) {
  const state = moment.state;
  const mind = newMind();
  const until = state.t + LIVES_FOR;
  while (state.phase === 'play' && state.t < until) stepShow(state, walkTo(state, mind, plan), STEP);
  return state.phase !== 'dead' && state.trail;
}

/** The steps of the other try, up to the moment it got there. */
function stepsTo(trail, plan) {
  const there = trail.findIndex((s) => s.room === plan.room && Math.hypot(s.x - plan.x, s.z - plan.z) < 0.9);
  return there < 0 ? trail : trail.slice(0, there + 1);
}

function otherPlans(state) {
  const { player } = state;
  const plans = [];
  for (const h of HIDEOUTS) {
    if (belief(state, `hide:${h.id}`)) continue;
    const at = { room: h.room, ...frontOf(h, 0.85) };
    const metres = walkingDistance(state, player, at, 'player');
    if (metres < FURTHEST) plans.push({ ...at, look: h, use: 'hide', id: h.id, near: 0.5, metres, name: h.name, why: 'IT DID NOT KNOW IT' });
  }
  for (const r of ROOMS) {
    const metres = r.safe ? walkingDistance(state, player, roomMiddle(r.id), 'player') : Infinity;
    if (metres < 40) plans.push({ ...roomMiddle(r.id), use: null, near: 1, metres, name: ROOM[r.id].name, why: 'IT CANNOT COME IN' });
  }
  plans.sort((a, b) => a.metres - b.metres);
  if (countOf(state, 'flash') && belief(state, 'fight:flash') < 1 && plans.length) plans.push({ ...plans[0], first: 'flash', name: 'THE FLASH PAN', why: 'IT HAD NEVER SEEN ONE' });
  return plans.slice(0, 5);
}

/** The latest moment, of those asked for, from which another choice would have kept you alive. */
export function findBetterChoice(moments, times) {
  for (const time of times) {
    const start = moments.at(time);
    if (!start) continue;
    for (const plan of otherPlans(start.state)) {
      const trail = survives(moments.at(time), plan);
      if (trail) return { t: start.t, room: start.state.player.room, x: start.state.player.x, z: start.state.player.z, plan, steps: stepsTo(trail, plan) };
    }
  }
  return null;
}
