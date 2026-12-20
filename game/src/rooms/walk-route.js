// Takes a body along its way: through the doors, then across the room, one step at a time.
import { turnToward } from '../base/measure.js';
import { ROOM } from '../data/rooms.js';
import { route } from './door-graph.js';
import { pathInRoom } from './floor-grid.js';
import { moveBody } from './walls.js';

const RETHINK = 0.45;

/** A point just past a door, so a body walks through it and not up to it. */
function beyond(d, room) {
  const here = ROOM[room];
  const out = d.wall === 'x' ? (Math.abs(here.x1 - d.at) < 0.01 ? 1 : -1) : Math.abs(here.z1 - d.at) < 0.01 ? 1 : -1;
  return d.wall === 'x' ? { x: d.at + out * 0.5, z: d.mid } : { x: d.mid, z: d.at + out * 0.5 };
}

export function planWay(state, body, goal, who, cost = null) {
  const way = route(state, body, goal, who);
  if (!way) return null;
  const points = [];
  if (way.doors.length === 0) return pathInRoom(body.room, body.x, body.z, goal.x, goal.z, cost);
  const d = way.doors[0];
  const gate = beyond(d, body.room);
  const inside = d.wall === 'x' ? { x: d.at + (d.at - gate.x) * 1.1, z: d.mid } : { x: d.mid, z: d.at + (d.at - gate.z) * 1.1 };
  if (d.arch) inside.z = gate.z = Math.max(d.mid - d.width / 2 + 1, Math.min(d.mid + d.width / 2 - 1, body.z));
  const across = Math.abs(d.wall === 'x' ? body.x - d.at : body.z - d.at);
  const aside = Math.abs(d.wall === 'x' ? body.z - inside.z : body.x - d.mid);
  if (across > 0.75 || aside > 0.35) points.push(...pathInRoom(body.room, body.x, body.z, inside.x, inside.z, cost));
  points.push(gate);
  return points;
}

/** Walks toward the goal; returns the metres still to go in this leg, or Infinity when there is no way. */
export function walkToward(state, body, goal, speed, dt, radius, who) {
  const way = body.way;
  if (!way || state.t - way.at > RETHINK || way.room !== body.room || Math.hypot(way.gx - goal.x, way.gz - goal.z) > 0.6) {
    body.way = { at: state.t, room: body.room, gx: goal.x, gz: goal.z, points: planWay(state, body, goal, who) };
  }
  const points = body.way.points;
  if (!points) return Infinity;
  while (points.length > 1 && Math.hypot(points[0].x - body.x, points[0].z - body.z) < 0.3) points.shift();
  const next = points[0];
  const gap = Math.hypot(next.x - body.x, next.z - body.z);
  if (gap > 0.02) {
    const yaw = Math.atan2(next.z - body.z, next.x - body.x);
    body.yaw = turnToward(body.yaw, yaw, 5 * dt);
    const step = Math.min(gap, speed * dt);
    const crossed = moveBody(state, body, ((next.x - body.x) / gap) * step, ((next.z - body.z) / gap) * step, radius, who);
    body.stride = (body.stride ?? 0) + step;
    if (crossed) body.crossed = crossed.id;
  }
  return body.room === goal.room ? Math.hypot(goal.x - body.x, goal.z - body.z) : 99;
}
