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
const LEFT_OF_MIDDLE = 0.36;
const MOST_SLIDE = 0.4;
export const FIELD_OF_VIEW = 0.98;

export const newCamera = () => ({ back: BACK, aside: ASIDE, lift: 1.58, slide: 0, eye: [0, 1.6, 0], forward: [1, 0, 0], room: 'foyer' });

/** Where there is no room to stand aside, the picture slides instead, so you are never in front of what you look at. */
function slideFor(camera) {
  const shown = camera.aside / (Math.max(0.5, camera.back) * Math.tan(FIELD_OF_VIEW / 2) * 1.6);
  return Math.max(0, Math.min(MOST_SLIDE, LEFT_OF_MIDDLE - shown));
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
    return Object.assign(camera, { eye, forward, room: place.room, slide: 0 });
  }
  const want = player.aiming ? AIMED : { back: BACK, aside: ASIDE };
  const ease = Math.min(1, dt * 9);
  const side = look(state, player.room, player.x, player.z, -s, c, want.aside + ROOM_TO_SPARE);
  camera.aside = mix(camera.aside, Math.max(0.05, side.far - ROOM_TO_SPARE), ease);
  const px = player.x - s * camera.aside;
  const pz = player.z + c * camera.aside;
  const behind = look(state, side.room, px, pz, -c, -s, want.back + ROOM_TO_SPARE);
  const free = Math.max(0.35, behind.far - ROOM_TO_SPARE);
  camera.back = free < camera.back ? free : mix(camera.back, free, Math.min(1, dt * 4));
  camera.slide = mix(camera.slide, slideFor(camera), ease);
  camera.lift = mix(camera.lift, 1.6 - player.crouch * 0.5 + Math.max(0, 1.5 - camera.back) * 0.28, ease);
  const flat = camera.back * Math.cos(p);
  const eye = [px - c * flat, player.y + camera.lift - Math.sin(p) * camera.back, pz - s * flat];
  const room = ROOM[behind.room];
  const floor = floorAt(room, eye[0], eye[2]);
  eye[1] = Math.max(floor + 0.25, Math.min(floor + room.h - 0.2, eye[1]));
  return Object.assign(camera, { eye, forward, room: behind.room });
}
