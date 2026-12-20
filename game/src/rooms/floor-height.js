// How high the floor is underfoot: level in a room, climbing on a stair.
import { clamp } from '../base/measure.js';

export function floorAt(room, x, z) {
  const ramp = room.ramp;
  if (!ramp) return room.y;
  const along = ramp.axis === 'x' ? x : z;
  return ramp.y0 + (ramp.y1 - ramp.y0) * clamp((along - ramp.from) / (ramp.to - ramp.from), 0, 1);
}

export const isStair = (room) => Boolean(room.ramp);
