// The Understudy's mind, one mood at a time: it roams, it listens, it chases, it searches the places it was taught,
// it goes round to wait behind a door, and it draws off for a while so the house can go quiet.
import { far, yawTo, turnToward } from '../base/measure.js';
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { chance } from '../base/random.js';
import { walkToward } from '../rooms/walk-route.js';
import { roomMiddle, walkingDistance } from '../rooms/door-graph.js';
import { ROOMS } from '../data/rooms.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { belief, doubt, learn } from './memory.js';
import { seesYou, hearsYou } from './senses.js';
import { spotsToSearch } from './choose-search-spot.js';
import { waitingPlace } from './cut-off.js';
import { nextLeg } from './roam.js';
import { putOn, gripReach, shoesSpeed, hasVoice, standsAsFurniture } from './wear-costume.js';
import { strike, openHideout } from './strike.js';
import { keepsLookingOn, wantsToLookOn } from './look-on.js';
import { watchFromAfar } from './watch-from-afar.js';

const GIRTH = 0.3;
const PACE = { roam: 1.25, listen: 1.7, search: 2.1, chase: 2.65, cutoff: 2.9, withdraw: 2.1, lookon: 3.1 };
const OPENING = 1.5;
const LOST_AFTER = 1.1;
/** Seconds it leaves the house alone after a hunt, so there is a quiet to break. */
const QUIET = 20;
/** Going off to its refuge it pays you no heed until it has gone this far. */
const HEEDLESS = 18;

function turnTo(state, mood, more = {}) {
  Object.assign(state.hunter, { mood, since: state.t, waited: 0, leg: null }, more);
}

function go(state, goal, dt) {
  const hunter = state.hunter;
  const limp = hunter.limp > state.t ? 0.6 : 1;
  const burst = hunter.mood === 'chase' ? shoesSpeed(state) : 1;
  return walkToward(state, hunter, goal, PACE[hunter.mood] * state.pace * limp * burst, dt, GIRTH, 'hunter');
}

function startChase(state) {
  const hunter = state.hunter;
  if (hunter.mood !== 'chase') {
    hunter.plate = true;
    state.cues.push({ type: 'chase' });
    state.tally.chases += 1;
    if (state.player.torch) learn(state, 'light:beam');
    if (hasVoice(state)) makeNoise(state, 'song', 24, hunter);
    turnTo(state, 'chase');
  }
  hunter.seen = { room: state.player.room, x: state.player.x, z: state.player.z, t: state.t };
}

function beginSearch(state, around) {
  const { room, x, z } = around; // the spot and not the one who stood there: the show has to stay plain enough to save
  turnTo(state, 'search', { spots: spotsToSearch(state, around), around: { room, x, z }, looks: 2, opening: 0 });
}

function chase(state, dt) {
  const { hunter, player } = state;
  const gap = far(hunter, player);
  if (!player.hiding && player.room === hunter.room && gap < gripReach(state)) {
    strike(state);
    if (state.phase === 'play') withdraw(state);
    return;
  }
  if (player.hiding && player.seenHiding) {
    turnTo(state, 'search', { spots: [player.hiding], around: hunter.seen, looks: 0, opening: 0 });
    return;
  }
  const lost = state.t - hunter.seen.t;
  if (lost > LOST_AFTER && !hunter.wentRound) {
    hunter.wentRound = true;
    const place = waitingPlace(state, hunter.seen);
    if (place) {
      turnTo(state, 'cutoff', { place });
      return;
    }
  }
  const left = go(state, lost > 0.2 ? hunter.seen : player, dt);
  if (lost > LOST_AFTER && (left < 0.6 || lost > 7)) beginSearch(state, hunter.seen);
}

function search(state, dt) {
  const { hunter, player } = state;
  const id = hunter.spots[0];
  if (id) {
    const front = { room: HIDEOUT[id].room, ...frontOf(HIDEOUT[id]) };
    if (go(state, front, dt) > 0.45) return;
    hunter.yaw = turnToward(hunter.yaw, front.yaw, 6 * dt);
    if (hunter.opening === 0) state.cues.push({ type: 'opening', hideout: id });
    hunter.opening += dt;
    if (hunter.opening < OPENING) return;
    hunter.opening = 0;
    hunter.spots.shift();
    if (player.hiding === id) openHideout(state, id, player.seenHiding);
    else {
      const wasSure = belief(state, `hide:${id}`) > 1;
      doubt(state, `hide:${id}`);
      if (wasSure) turnTo(state, 'puzzled', { wait: 6 });
    }
    return;
  }
  if (hunter.looks <= 0) {
    withdraw(state);
    return;
  }
  hunter.leg ??= { room: hunter.around.room, x: hunter.around.x + (chance(state) - 0.5) * 4, z: hunter.around.z + (chance(state) - 0.5) * 4 };
  if (go(state, hunter.leg, dt) < 0.9 || state.t - hunter.since > 12) {
    hunter.waited += dt;
    hunter.yaw += Math.sin(state.t * 1.3) * dt * 1.2;
    if (hunter.waited > 1.8) Object.assign(hunter, { waited: 0, looks: hunter.looks - 1, leg: null });
  }
}

function withdraw(state) {
  if (state.hunter.stageBound) {
    turnTo(state, 'roam');
    return;
  }
  const here = state.hunter;
  const away = ROOMS.filter((r) => !r.safe).map((r) => roomMiddle(r.id)).filter((p) => walkingDistance(state, here, p) < 45);
  away.sort((a, b) => walkingDistance(state, state.player, b) - walkingDistance(state, state.player, a));
  turnTo(state, 'withdraw', { refuge: away[Math.floor(chance(state) * 3)] ?? roomMiddle('machinery') });
  state.cues.push({ type: 'quiet' });
}

function roam(state, dt) {
  const hunter = state.hunter;
  hunter.leg ??= nextLeg(state);
  const leg = hunter.leg;
  if (go(state, leg, dt) > 0.7 && state.t - hunter.since < 60) return;
  hunter.waited += dt;
  hunter.furniture = leg.why === 'stair' && standsAsFurniture(state);
  if (leg.why === 'outside') hunter.yaw = turnToward(hunter.yaw, yawTo(hunter, state.player), dt);
  if (hunter.waited < leg.wait) return;
  if (leg.why === 'costume') {
    const costume = state.costumes.find((c) => c.id === leg.costume);
    if (costume && !costume.taken) putOn(state, costume);
  } else if (leg.why === 'spot') {
    beginSearch(state, hunter);
    hunter.spots = [leg.spot];
    hunter.looks = 0;
    return;
  } else if (leg.why === 'stair') doubt(state, `stair:${leg.stair}`);
  turnTo(state, 'roam', { furniture: false });
}

/** A noise draws it, but if it is sure of a hiding place it goes there instead: it knows where you run to. */
function listen(state, noise) {
  const sure = spotsToSearch(state, noise).filter((id) => belief(state, `hide:${id}`) > 1);
  if (sure.length) {
    turnTo(state, 'search', { spots: sure.slice(0, 1), around: noise, looks: 1, opening: 0 });
    return;
  }
  turnTo(state, 'listen', { noise });
}

function lookOn(state, dt) {
  const hunter = state.hunter;
  if (go(state, hunter.seat, dt) < 0.2) hunter.waited += dt;
  if (hunter.waited > 0) hunter.yaw = turnToward(hunter.yaw, yawTo(hunter, state.player), 4 * dt);
  const next = keepsLookingOn(state, dt);
  if (next === 'come') startChase(state);
  else if (next === 'go') turnTo(state, 'roam');
}

const DISTRACTED = ['roam', 'withdraw', 'listen', 'puzzled'];

export function stepHunter(state, dt) {
  const hunter = state.hunter;
  if (!hunter.on) {
    watchFromAfar(state, dt);
    return;
  }
  if (hunter.mood === 'finale') return;
  if (hunter.stun > 0) {
    hunter.stun -= dt;
    return;
  }
  if (hunter.mood === 'lookon') {
    lookOn(state, dt);
    return;
  }
  const leaving = hunter.mood === 'withdraw' && state.t - hunter.since < HEEDLESS;
  const seat = !leaving && ['roam', 'withdraw'].includes(hunter.mood) ? wantsToLookOn(state) : null;
  if (seat) {
    turnTo(state, 'lookon', { seat, lit: 0 });
    return;
  }
  if (!leaving && seesYou(state)) startChase(state);
  else if (!leaving && DISTRACTED.includes(hunter.mood)) {
    const noise = hearsYou(state);
    if (noise) listen(state, noise);
  }
  if (hunter.mood === 'chase') chase(state, dt);
  else hunter.wentRound = false;
  if (hunter.mood === 'search') search(state, dt);
  else if (hunter.mood === 'roam') roam(state, dt);
  else if (hunter.mood === 'listen') {
    if (go(state, hunter.noise, dt) < 0.9 || state.t - hunter.since > 25) beginSearch(state, hunter.noise);
  } else if (hunter.mood === 'cutoff') {
    if (go(state, hunter.place, dt) < 0.6) hunter.waited += dt;
    if (hunter.waited > 7 || state.t - hunter.since > 22) {
      doubt(state, `door:${hunter.place.door}`);
      beginSearch(state, hunter.seen);
    }
  } else if (hunter.mood === 'puzzled') {
    hunter.waited += dt;
    if (hunter.waited > hunter.wait) withdraw(state);
  } else if (hunter.mood === 'withdraw') {
    if (go(state, hunter.refuge, dt) < 1.5 || state.t - hunter.since > 40) hunter.waited += dt;
    if (hunter.waited > QUIET) turnTo(state, 'roam');
  }
}

/** Whether a whistle from where you stand would be heard and followed now: it is not hunting you or watching you, it
 * is not stunned or heading off heedless, and the sound would carry to it. The same tests `stepHunter` makes. */
export function wouldHeedWhistle(state) {
  const { hunter, player } = state;
  if (!hunter.on || hunter.stun > 0 || !DISTRACTED.includes(hunter.mood)) return false;
  if (hunter.mood === 'withdraw' && state.t - hunter.since < HEEDLESS) return false;
  if (seesYou(state)) return false;
  const whistle = { kind: 'whistle', loud: LOUD.whistle, room: player.room, x: player.x, z: player.z };
  return hearsYou({ ...state, noises: [whistle] }) !== null;
}

export const isHunting = (state) => state.hunter.on && ['chase', 'search', 'cutoff'].includes(state.hunter.mood);
