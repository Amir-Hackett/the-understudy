// Climbing into a hiding place and out again. Whether it saw you go in decides everything.
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { learn } from '../hunter/memory.js';
import { seesYou } from '../hunter/senses.js';

const COUNTS_AFTER = 0.8;

export function climbIn(state, id) {
  const { player } = state;
  player.seenHiding = state.hunter.on && state.hunter.stun <= 0 && seesYou(state);
  player.hiding = id;
  player.hidAt = state.t;
  player.torchWas = player.torch;
  player.torch = false;
  state.cues.push({ type: 'hid', hideout: id });
}

/** The first use is free. It finds the place out when you have gone, by the open door and the warm coats. */
function leaveTraces(state) {
  const { player } = state;
  if (state.t - player.hidAt < COUNTS_AFTER) return;
  state.tally.hides += 1;
  if (state.hunter.on) learn(state, `hide:${player.hiding}`);
}

export function climbOut(state) {
  const { player } = state;
  leaveTraces(state);
  const place = HIDEOUT[player.hiding];
  const front = frontOf(place);
  Object.assign(player, { x: front.x, z: front.z, yaw: front.yaw + Math.PI, hiding: null, torch: player.torchWas && player.battery > 0 });
  state.cues.push({ type: 'cameout' });
}
