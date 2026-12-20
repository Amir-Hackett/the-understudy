// The torch as a shape: narrow and far, or wide and short, held at the right hand and pointed where you look.
import { turnGap } from '../base/measure.js';

export const BEAMS = {
  narrow: { half: 0.25, reach: 17, strength: 1 },
  wide: { half: 0.52, reach: 8.5, strength: 0.8 },
};

export const beamOf = (state) => BEAMS[state.player.wide ? 'wide' : 'narrow'];

export function torchHand(player) {
  const c = Math.cos(player.yaw);
  const s = Math.sin(player.yaw);
  return { x: player.x + c * 0.45 - s * 0.27, y: player.y + 1.22 - player.crouch * 0.45, z: player.z + s * 0.45 + c * 0.27 };
}

/** Whether a body stands in the light. */
export function inBeam(state, body, height = 1.2) {
  const { player } = state;
  if (!player.torch || player.battery <= 0) return false;
  const beam = beamOf(state);
  const hand = torchHand(player);
  const gap = Math.hypot(body.x - hand.x, body.z - hand.z);
  if (gap > beam.reach) return false;
  const aside = Math.abs(turnGap(player.yaw, Math.atan2(body.z - hand.z, body.x - hand.x)));
  const above = Math.abs(Math.atan2(body.y + height - hand.y, gap) - player.pitch);
  return aside < beam.half + 0.35 / Math.max(gap, 0.6) && above < beam.half + 0.9 / Math.max(gap, 0.6);
}
