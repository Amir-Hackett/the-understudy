// Coming back to a saved show: you stand where you rested, turned toward the longest open view (a doorway, if one is
// open), never toward the kettle's wall.
import { look } from '../rooms/line-of-sight.js';

const TURNS = 24;
const FARTHEST = 30;

export function faceTheRoom(state) {
  const { player } = state;
  let best = { far: -1, yaw: player.yaw };
  for (let i = 0; i < TURNS; i += 1) {
    const yaw = (i / TURNS) * Math.PI * 2;
    const { far } = look(state, player.room, player.x, player.z, Math.cos(yaw), Math.sin(yaw), FARTHEST);
    if (far > best.far) best = { far, yaw };
  }
  player.yaw = best.yaw;
  player.pitch = 0;
}
