// The eye behind your right shoulder. It never stands in a wall: it looks back from the shoulder and comes in close when
// there is something behind you, at once, and lets itself out slowly.
import { mix } from '../base/measure.js';
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { floorAt } from '../rooms/floor-height.js';
import { look } from '../rooms/line-of-sight.js';

const BACK = 1.75;
const ASIDE = 0.62;
const AIMED = { back: 1.2, aside: 0.5 };
const ROOM_TO_SPARE = 0.22;
const TIGHT = 0.42;
export const FIELD_OF_VIEW = 0.9;
/** Hidden, you put one eye to the gap: the view narrows, and what is across the room comes nearer. */
const PEEK = 0.42;

export const newCamera = () => ({ back: BACK, aside: ASIDE, side: 1, lift: 1.58, eye: [0, 1.6, 0], forward: [1, 0, 0], room: 'foyer' });

/** The right shoulder, unless a wall is close on that side and not on the other. */
function chooseShoulder(camera, right, left) {
  if (camera.side > 0 && right < TIGHT && left > ASIDE) camera.side = -1;
  else if (camera.side < 0 && right > ASIDE - 0.02) camera.side = 1;
}

const SQUARE = 0.86;

/** How far back the eye may go. It backs through a doorway only when it faces it squarely, or it would see mostly wall. */
function roomBehind(state, from, c, s, most) {
  const behind = look(state, from.room, from.x, from.z, -c, -s, most);
  if (behind.room === from.room) return behind;
  const room = ROOM[from.room];
  const alongX = Math.abs(((c > 0 ? room.x0 : room.x1) - from.x) / (c || 1e-9));
  const alongZ = Math.abs(((s > 0 ? room.z0 : room.z1) - from.z) / (s || 1e-9));
  const facing = alongX < alongZ ? Math.abs(c) : Math.abs(s);
  return facing > SQUARE ? behind : { far: Math.min(alongX, alongZ), room: from.room };
}

export function followShoulder(camera, state, dt) {
  const { player } = state;
  const c = Math.cos(player.yaw);
  const s = Math.sin(player.yaw);
  const p = player.pitch;
  const forward = [c * Math.cos(p), Math.sin(p), s * Math.cos(p)];
  if (player.hiding) {
    const place = HIDEOUT[player.hiding];
    const front = frontOf(place, 0.42);
    const eye = [front.x, ROOM[place.room].y + 1.15, front.z];
    return Object.assign(camera, { eye, forward, room: place.room, fov: PEEK });
  }
  camera.fov = FIELD_OF_VIEW;
  const want = player.aiming ? AIMED : { back: BACK, aside: ASIDE };
  const ease = Math.min(1, dt * 9);
  const toSide = (n) => look(state, player.room, player.x, player.z, -s * n, c * n, want.aside + ROOM_TO_SPARE);
  const [right, left] = [toSide(1), toSide(-1)];
  chooseShoulder(camera, right.far - ROOM_TO_SPARE, left.far - ROOM_TO_SPARE);
  const side = camera.side > 0 ? right : left;
  camera.aside = mix(camera.aside, camera.side * Math.max(0.05, side.far - ROOM_TO_SPARE), ease);
  const px = player.x - s * camera.aside;
  const pz = player.z + c * camera.aside;
  const behind = roomBehind(state, { room: side.room, x: px, z: pz }, c, s, want.back + ROOM_TO_SPARE);
  const free = Math.max(0.35, behind.far - ROOM_TO_SPARE);
  camera.back = free < camera.back ? free : mix(camera.back, free, Math.min(1, dt * 4));
  camera.lift = mix(camera.lift, 1.6 - player.crouch * 0.5 + Math.max(0, 1.5 - camera.back) * 0.28, ease);
  const flat = camera.back * Math.cos(p);
  const eye = [px - c * flat, player.y + camera.lift - Math.sin(p) * camera.back, pz - s * flat];
  const room = ROOM[behind.room];
  const floor = floorAt(room, eye[0], eye[2]);
  eye[1] = Math.max(floor + 0.25, Math.min(floor + room.h - 0.2, eye[1]));
  return Object.assign(camera, { eye, forward, room: behind.room });
}
