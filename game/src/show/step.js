// One sixtieth of a second of the show, in order: you, then the Understudy, then the Extras, then the house.
import { stepHunter } from '../hunter/hunt.js';
import { stepExtras } from '../extras/crowd.js';
import { stepHold } from '../extras/grab.js';
import { drainBattery, switchTorch, changeBattery } from '../light/battery-drain.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { leaveBehind } from '../items/bag.js';
import { fire, swapRounds } from '../items/revolver.js';
import { lightFlashPan } from '../items/flash-pan.js';
import { playGramophone } from '../machines/gramophone.js';
import { stepActs, leaveHouse } from '../acts/running-order.js';
import { swingDoors } from '../rooms/door-state.js';
import { clamp } from '../base/measure.js';
import { walk } from '../player/walk.js';
import { climbOut } from '../player/hide.js';
import { bandage } from '../player/health.js';
import { reachFor } from '../player/reach-for.js';

export const STEP = 1 / 60;
const TRAIL_EVERY = 0.25;
const PITCH = 0.75;

function useHands(state, controls) {
  const { press } = controls;
  if (press.torch) switchTorch(state);
  if (press.beam) state.player.wide = !state.player.wide;
  if (press.swap) swapRounds(state);
  if (press.fire) fire(state);
  if (press.flash) lightFlashPan(state);
  if (press.bandage) bandage(state);
  if (press.battery) changeBattery(state);
  if (press.leave) leaveBehind(state, press.leave - 1);
  if (press.whistle) {
    makeNoise(state, 'whistle', LOUD.whistle, state.player);
    state.cues.push({ type: 'whistle' });
  }
  if (press.use) reachFor(state);
}

function stepPlayer(state, controls, dt) {
  const { player } = state;
  player.yaw = controls.yaw;
  player.pitch = clamp(controls.pitch, -PITCH, PITCH);
  player.safeFor = Math.max(0, player.safeFor - dt);
  player.sting = Math.max(0, player.sting - dt * 2);
  if (player.heldBy) {
    stepHold(state, controls, dt);
    if (controls.press.flash) lightFlashPan(state);
    return;
  }
  if (player.hiding) {
    player.pace = 0;
    if (controls.press.use) climbOut(state);
    return;
  }
  player.aiming = Boolean(controls.aim && state.hasGun);
  walk(state, controls, dt);
  useHands(state, controls);
}

function leaveTrail(state, dt) {
  if (Math.floor(state.t / TRAIL_EVERY) === Math.floor((state.t - dt) / TRAIL_EVERY)) return;
  const { room, x, z, hiding } = state.player;
  state.trail.push({ t: state.t, room, x, z, hiding });
}

export function stepShow(state, controls, dt = STEP) {
  state.cues = [];
  state.noises = [];
  if (state.phase !== 'play') return;
  state.t += dt;
  state.gun.kick = Math.max(0, state.gun.kick - dt * 4);
  state.flash = Math.max(0, state.flash - dt * 1.6);
  stepPlayer(state, controls, dt);
  drainBattery(state, dt);
  playGramophone(state, dt);
  stepHunter(state, dt);
  stepExtras(state, dt);
  const bodies = [state.player, ...(state.hunter.on ? [state.hunter] : []), ...state.extras.filter((e) => e.mood === 'come')];
  swingDoors(state, bodies, dt);
  if (state.phase === 'play') {
    stepActs(state);
    leaveHouse(state);
  }
  leaveTrail(state, dt);
}

export const STILL = { forward: 0, side: 0, yaw: 0, pitch: 0, run: false, crouch: false, aim: false, press: {} };
