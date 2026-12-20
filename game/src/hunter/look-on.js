// While a costume stands in your way it comes to a doorway beyond, puts a hand on the frame, and watches how you get
// past. What it sees you do there it learns at once, with no hunt. Hold the light on it and it comes for you.
import { far, turnGap, yawTo } from '../base/measure.js';
import { ROOM } from '../data/rooms.js';
import { COSTUMES } from '../data/costumes.js';
import { inBeam } from '../light/torch-cone.js';
import { inYourWay } from '../player/ways-past.js';
import { walkingDistance } from '../rooms/door-graph.js';
import { canPass } from '../rooms/door-state.js';
import { doorsOf } from '../rooms/walls.js';

const BETWEEN = 50;
const WALK_AT_MOST = 26;
const AHEAD = 0.75;
const NEAREST = 4.2;
const FURTHEST = 11;
const OUT_OF_THE_DOOR = 0.34;

/** A spot half out of a doorway, past the costume, where a shoulder and a hand on the frame would show. */
function boxSeat(state) {
  const { hunter, player } = state;
  const blocking = inYourWay(state);
  if (!blocking || COSTUMES[blocking.extra.kind].slow === 0) return null;
  let best = null;
  for (const d of doorsOf(player.room)) {
    if (!d.b || d.arch || !canPass(state, d, 'hunter')) continue;
    const [x, z] = d.wall === 'x' ? [d.at, d.mid] : [d.mid, d.at];
    const gap = Math.hypot(x - player.x, z - player.z);
    if (gap < Math.max(NEAREST, blocking.gap) || gap > FURTHEST || Math.abs(turnGap(player.yaw, yawTo(player, { x, z }))) > AHEAD) continue;
    const room = ROOM[player.room];
    const into = OUT_OF_THE_DOOR * (d.at - (d.wall === 'x' ? room.x0 : room.z0) < 0.01 ? 1 : -1);
    const seat = { room: player.room, door: d.id, x: d.wall === 'x' ? x + into : x, z: d.wall === 'z' ? z + into : z };
    const walk = walkingDistance(state, hunter, seat);
    if (hunter.room !== player.room && walk < WALK_AT_MOST && (!best || walk < best.walk)) best = { ...seat, walk };
  }
  return best;
}

export function wantsToLookOn(state) {
  const { hunter } = state;
  if (state.act < 2 || hunter.stageBound || state.t < (hunter.lookedOn ?? -BETWEEN) + BETWEEN || state.player.hiding) return null;
  return boxSeat(state);
}

/** True while it stays: until you light it up, come close, or have gone. */
export function keepsLookingOn(state, dt) {
  const { hunter, player } = state;
  hunter.lookedOn = state.t;
  hunter.lit = inBeam(state, hunter, 1.6) && far(hunter, player) < 9 ? (hunter.lit ?? 0) + dt : 0;
  if (hunter.lit > 1.6 || (hunter.waited > 0 && far(hunter, player) < 2.6)) return 'come';
  return hunter.waited > 9 || state.t - hunter.since > 24 ? 'go' : 'stay';
}
