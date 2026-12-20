// A battery lasts about four minutes on the narrow beam and less on the wide one. At the end the light stutters.
import { takeOut } from '../items/bag.js';
import { isHunting } from '../hunter/hunt.js';
import { learn } from '../hunter/memory.js';

const NARROW_SECONDS = 250;
const WIDE_SECONDS = 180;
const STUTTER_BELOW = 0.12;

export function switchTorch(state) {
  const { player } = state;
  if (!state.hasTorch) return;
  player.torch = !player.torch;
  state.cues.push({ type: 'click' });
  if (!player.torch && isHunting(state)) learn(state, 'light:dark');
}

export function drainBattery(state, dt) {
  const { player } = state;
  if (!player.torch) return;
  player.battery = Math.max(0, player.battery - (dt * state.drain) / (player.wide ? WIDE_SECONDS : NARROW_SECONDS));
  if (player.battery > 0) return;
  player.torch = false;
  state.cues.push({ type: 'batteryout' });
}

export function changeBattery(state) {
  if (!state.hasTorch || state.player.battery > 0.9 || !takeOut(state, 'battery')) return false;
  state.player.battery = 1;
  state.cues.push({ type: 'battery' });
  return true;
}

/** How bright the lamp burns this instant. */
export function glow(state) {
  const { torch, battery } = state.player;
  if (!torch) return 0;
  if (battery > STUTTER_BELOW) return 1;
  return Math.sin(state.t * 31) + Math.sin(state.t * 17.3) > -0.6 ? 0.75 : 0.15;
}
