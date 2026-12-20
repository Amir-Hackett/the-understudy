// A player made of rules, who plays the show through the same controls a person has. It walks the running order, and
// its replays are the ones the pictures are taken from.
import { clamp, far, turnGap, turnToward, yawTo } from '../base/measure.js';
import { ROOM } from '../data/rooms.js';
import { HIDEOUT, HIDEOUTS, frontOf } from '../data/hideouts.js';
import { nextLine } from '../acts/last-scene.js';
import { countOf, placesUsed } from '../items/bag.js';
import { atHand } from '../player/reach-for.js';
import { inYourWay } from '../player/ways-past.js';
import { planWay } from '../rooms/walk-route.js';
import { belief, SURE } from '../hunter/memory.js';
import { seesYou } from '../hunter/senses.js';
import { underTheLine } from '../machines/stage-lines.js';
import { nextMark } from './find-mark.js';
import { dearNearCostumes, pressing, shootAt, canShoot } from './stay-clear.js';
import { hunted, refuge, tryTrick } from './shake-off.js';

const TURN = 7;
const PULLS_A_SECOND = 7;

export const newMind = (habits = {}) => ({ way: null, wayAt: -9, yaw: null, refuge: null, refugeAt: -9, pulledAt: 0, usedAt: -9, whistledAt: -9, stuckAt: 0, stuckX: 0, stuckZ: 0, dark: false, ...habits });

const idle = (player) => ({ forward: 0, side: 0, yaw: player.yaw, pitch: 0, run: false, crouch: false, aim: false, press: {} });

function steer(state, mind, mark, controls) {
  const { player } = state;
  if (!mind.way || state.t - mind.wayAt > 0.35 || mind.wayRoom !== player.room || mind.wayTo !== `${mark.room}${mark.x}${mark.z}`) {
    Object.assign(mind, { way: planWay(state, player, mark, 'player', dearNearCostumes(state)), wayAt: state.t, wayRoom: player.room, wayTo: `${mark.room}${mark.x}${mark.z}` });
  }
  if (!mind.way) return false;
  while (mind.way.length > 1 && Math.hypot(mind.way[0].x - player.x, mind.way[0].z - player.z) < 0.35) mind.way.shift();
  const next = mind.way[0];
  const yaw = yawTo(player, next);
  controls.yaw = yaw;
  const off = turnGap(turnToward(player.yaw, yaw, TURN / 60), yaw);
  controls.forward = Math.cos(off);
  controls.side = Math.sin(off);
  return true;
}

function press(state, mind, controls, name) {
  if (state.t - mind.usedAt < 0.5) return;
  mind.usedAt = state.t;
  controls.press[name] = true;
}

function goTo(state, mind, mark, controls) {
  const { player } = state;
  const gap = player.room === mark.room ? Math.hypot(mark.x - player.x, mark.z - player.z) : 99;
  if (gap > mark.near) {
    steer(state, mind, mark, controls);
    return;
  }
  controls.yaw = yawTo(player, mark.look ?? mark);
  if (!mark.use) return;
  const hand = atHand(state);
  const right = hand && hand.kind === mark.use && (hand.item?.id ?? hand.machine?.id ?? hand.id) === mark.id;
  const watched = mark.use === 'hide' && !mind.stubborn && !state.inLastScene && state.hunter.on && seesYou(state);
  if (right && watched) mind.refugeAt = -9;
  else if (right) press(state, mind, controls, 'use');
  else if (gap > 0.25) steer(state, mind, mark, controls);
}

function mindTheBag(state, mind, controls) {
  const { player } = state;
  if (player.health < 55 && countOf(state, 'bandage')) press(state, mind, controls, 'bandage');
  else if (state.hasTorch && player.battery < 0.06 && countOf(state, 'battery')) press(state, mind, controls, 'battery');
  else if (state.act === 2 && placesUsed(state) > 6 && !state.bag.some((s) => s.kind === 'fuse')) {
    const spare = state.bag.findIndex((s) => ['blank', 'battery', 'flash'].includes(s.kind));
    if (spare >= 0 && state.t - mind.usedAt > 0.5) {
      controls.press.leave = spare + 1;
      mind.usedAt = state.t;
    }
  }
}

function whileHidden(state, mind, controls) {
  const { player, hunter } = state;
  const sat = state.t - player.hidAt;
  if (mind.watchOut && hunter.on && hunter.room === HIDEOUT[player.hiding].room) controls.yaw = turnToward(player.yaw, yawTo(player, hunter), 0.08);
  const lying = mind.whistledFor && mind.whistledFor !== player.hiding;
  if (lying && (sat > 20 || (sat > 3 && !['search', 'puzzled'].includes(hunter.mood)))) {
    Object.assign(mind, { whistledFor: null, liedAt: state.t });
    press(state, mind, controls, 'use');
    return;
  }
  if (lying) return;
  const teaching = state.inLastScene && HIDEOUT[player.hiding].room === 'stage';
  if (teaching) {
    if (sat > 0.95) press(state, mind, controls, 'use');
    return;
  }
  const comingHere = hunter.mood === 'search' && hunter.spots[0] === player.hiding;
  const near = far(hunter, player) < 9 && Math.abs(hunter.y - player.y) < 3;
  if ((comingHere && !near) || (sat > 2 && !hunted(state) && !near) || sat > 45) press(state, mind, controls, 'use');
}

/** The other stage place nearest the one it is sure of: from inside it you can watch it look in the wrong one. */
function coverFor(markId) {
  const mark = HIDEOUT[markId];
  return HIDEOUTS.filter((h) => h.room === 'stage' && h.id !== markId).sort((a, b) => Math.hypot(a.x - mark.x, a.z - mark.z) - Math.hypot(b.x - mark.x, b.z - mark.z))[0];
}

/** A liar, once it is sure: whistle from beside another hiding place, climb in, and watch it go to the one you taught. */
function lieFromCover(state, mind, controls) {
  const line = state.inLastScene && !state.showOver ? nextLine(state) : null;
  if (!line || belief(state, `hide:${line.mark}`) < SURE || state.t - (mind.liedAt ?? -99) < 30) return false;
  const cover = coverFor(line.mark);
  const front = { room: 'stage', ...frontOf(cover, 0.85), look: cover, use: 'hide', id: cover.id, near: 0.5 };
  const gap = Math.hypot(front.x - state.player.x, front.z - state.player.z);
  if (gap < 0.6 && state.hunter.stun <= 0 && state.hunter.mood !== 'search' && !mind.whistledFor) {
    mind.whistledFor = line.mark;
    controls.press.whistle = true;
    return true;
  }
  goTo(state, mind, mind.whistledFor ? front : { ...front, use: null }, controls);
  return true;
}

/** The last scene: teach it the place, stand by the line, whistle, and wait for it to look. */
function waitAtLine(state, mind, mark, controls) {
  const line = mark.look;
  if (belief(state, `hide:${line.mark}`) < SURE && !underTheLine(state, line)) return false;
  const gap = Math.hypot(mark.x - state.player.x, mark.z - state.player.z);
  if (gap > mark.near) return false;
  controls.yaw = yawTo(state.player, line);
  if (underTheLine(state, line) && state.hunter.stun <= 0) press(state, mind, controls, 'use');
  else if (state.t - mind.whistledAt > 4 && state.hunter.stun <= 0 && state.hunter.mood !== 'search') {
    mind.whistledAt = state.t;
    controls.press.whistle = true;
  }
  return true;
}

function decide(state, mind, controls) {
  const { player, hunter } = state;
  if (player.heldBy) {
    if (state.t - mind.pulledAt > 1 / PULLS_A_SECOND) {
      mind.pulledAt = state.t;
      controls.press.struggle = true;
    }
    if (player.health < 60) controls.press.hook = true;
    return;
  }
  if (player.hiding) {
    whileHidden(state, mind, controls);
    return;
  }
  mindTheBag(state, mind, controls);
  if (atHand(state)?.mine) press(state, mind, controls, 'use');
  if (mind.liar && lieFromCover(state, mind, controls)) return;
  const mark = nextMark(state);
  if (mark?.use === 'machine' && mark.look.kind === 'lever' && state.player.room === 'stage' && waitAtLine(state, mind, mark, controls)) return;
  const closeBy = hunter.on && hunter.stun <= 0 && hunter.mood !== 'finale' && hunter.room === player.room && far(hunter, player) < 6;
  if (hunted(state) || closeBy) {
    controls.run = true;
    if (tryTrick(state, controls)) return;
    const inSafeRoom = ROOM[player.room].safe;
    if (inSafeRoom) return;
    if (hunter.mood === 'chase' || closeBy) {
      goTo(state, mind, refuge(state, mind), controls);
      return;
    }
  }
  if (ROOM[player.room].safe && hunter.on && far(hunter, player) < 9 && state.t - (mind.waitFrom ??= state.t) < 25) {
    if (state.rested !== state.act && player.health < 75) restByStove(state, mind, controls);
    return;
  }
  if (!ROOM[player.room].safe) mind.waitFrom = undefined;
  if (study(state, mind, controls)) return;
  if (player.wide) press(state, mind, controls, 'beam');
  const dash = mark?.id === 'gramophone' || mark?.use === 'item';
  if (!dash && drawAway(state, mind, mark, controls)) return;
  const threat = pressing(state);
  if (threat) {
    if (threat.body.mood !== 'perform' || threat.gap < 0.6) controls.run = true;
    const stuck = state.t - mind.stuckAt > 2.5;
    if (stuck && !dash && canShoot(state, 'live') && threat.gap > 0.5) {
      shootAt(state, threat.body, controls, 'live');
      return;
    }
  }
  if (mark) goTo(state, mind, mark, controls);
  if (state.inLastScene && !state.showOver) controls.run = true;
  if (pressing(state, 2.4)) controls.run = true;
}

const STUDIES_FOR = 8;

/** A careful player stops the first time a costume blocks the way, keeps the light on it and gives ground. */
function study(state, mind, controls) {
  const blocking = inYourWay(state);
  if (!mind.careful || !blocking || blocking.gap > mind.careful) return false;
  const { extra, gap } = blocking;
  mind.studied ??= {};
  const from = (mind.studied[extra.id] ??= state.t);
  if (state.t - from > STUDIES_FOR || gap < 1.7) return false;
  controls.yaw = yawTo(state.player, extra);
  controls.forward = gap < mind.careful - 0.6 ? -0.5 : 0;
  if (!state.player.wide) press(state, mind, controls, 'beam');
  return true;
}

/** A costume stands on the mark: shoot it down, or walk it to the far corner and come back round faster than it can. */
function drawAway(state, mind, mark, controls) {
  const { player } = state;
  const threat = pressing(state, 2.6);
  if (mind.drawnTo && state.t < mind.drawnUntil && mind.drawnTo.room === player.room) {
    if (Math.hypot(mind.drawnTo.x - player.x, mind.drawnTo.z - player.z) > 1 && !(threat && threat.gap < 0.9 && state.t > mind.drawnUntil - 4)) {
      controls.run = true;
      steer(state, mind, mind.drawnTo, controls);
      return true;
    }
    const chaser = pressing(state, 3.4);
    if (!chaser || chaser.gap > 2.8) return true;
  }
  mind.drawnTo = null;
  if (!threat || threat.body.mood === 'perform' || !mark || mark.room !== player.room || Math.hypot(mark.x - player.x, mark.z - player.z) > 4) return false;
  if (canShoot(state, 'live') && threat.gap > 0.5 && threat.body.shots <= countOf(state, 'live')) {
    shootAt(state, threat.body, controls, 'live');
    return true;
  }
  const room = ROOM[player.room];
  const corners = [[room.x0 + 1, room.z0 + 1], [room.x1 - 1, room.z0 + 1], [room.x0 + 1, room.z1 - 1], [room.x1 - 1, room.z1 - 1]].map(([x, z]) => ({ room: room.id, x, z }));
  const score = (c) => Math.hypot(c.x - mark.x, c.z - mark.z) + Math.hypot(c.x - threat.body.x, c.z - threat.body.z);
  mind.drawnTo = corners.sort((a, b) => score(b) - score(a))[0];
  mind.drawnUntil = state.t + 14;
  return true;
}

function restByStove(state, mind, controls) {
  const stove = player => (player.room === 'boxoffice' ? { x: 11.3, z: 2.9, at: { x: 10.4, z: 2.6 } } : { x: 55.4, z: 15, at: { x: 54.5, z: 15 } });
  const s = stove(state.player);
  goTo(state, mind, { room: state.player.room, ...s.at, look: s, near: 0.5, use: null }, controls);
  if (atHand(state)?.kind === 'stove') press(state, mind, controls, 'use');
}

function wantTorch(state, mind) {
  if (!state.hasTorch || state.player.battery <= 0) return false;
  if (state.inLastScene && !state.showOver) return false;
  return !mind.dark && mind.darkIn !== state.player.room;
}

/** Runs to one place and does one thing there, whatever else happens. */
export function walkTo(state, mind, mark) {
  const { player } = state;
  const controls = idle(player);
  controls.run = true;
  if (player.heldBy) controls.press.struggle = state.t - mind.pulledAt > 1 / PULLS_A_SECOND && Boolean(mind.pulledAt = state.t);
  else if (player.hiding && mark.id !== player.hiding) press(state, mind, controls, 'use');
  else if (!player.hiding) {
    if (mark.first && !mind.didFirst) mind.didFirst = controls.press[mark.first] = true;
    goTo(state, mind, mark, controls);
  }
  controls.yaw = turnToward(player.yaw, controls.yaw, TURN / 60);
  return controls;
}

export function testPlayer(state, mind) {
  const { player } = state;
  const controls = idle(player);
  if (Math.hypot(player.x - mind.stuckX, player.z - mind.stuckZ) > 0.8) Object.assign(mind, { stuckAt: state.t, stuckX: player.x, stuckZ: player.z });
  decide(state, mind, controls);
  if (!player.hiding && !player.heldBy && wantTorch(state, mind) !== player.torch && state.t - (mind.clickedAt ?? -9) > 0.6) {
    mind.clickedAt = state.t;
    controls.press.torch = true;
  }
  controls.yaw = turnToward(player.yaw, controls.yaw, TURN / 60);
  controls.forward = clamp(controls.forward, -1, 1);
  return controls;
}
