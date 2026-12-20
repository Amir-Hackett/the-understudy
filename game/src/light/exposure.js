// How far off you can be seen: the torch that shows you the room shows the room you.
import { roomGlow } from './room-lamps.js';

const WITH_TORCH = 13;
const STANDING = 4.2;
const CROUCHING = 2.4;

export function visibleFrom(state) {
  const { player } = state;
  if (player.hiding) return 0;
  if (player.torch) return WITH_TORCH;
  return (player.crouch > 0.5 ? CROUCHING : STANDING) + roomGlow(state, player.room) * 4;
}
