// Everything to be drawn this instant, room by room: the shells, what stands in them, who walks in them, and what is
// printed red because the Understudy knows it.
import { CHANDELIER } from '../data/machines.js';
import { DOORS } from '../data/doors.js';
import { ROOM } from '../data/rooms.js';
import { floorAt } from '../rooms/floor-height.js';
import { doorsOf } from '../rooms/walls.js';
import { belief } from '../hunter/memory.js';
import { frontOf } from '../data/hideouts.js';
import { LAMPS, burning } from '../light/room-lamps.js';
import { poseStagehand } from '../figures/stagehand.js';
import { poseCostume } from '../figures/costumes.js';
import { poseUnderstudy } from '../figures/understudy.js';
import { multiply, place } from './matrix.js';
import { shapeFor } from './furniture/pickups.js';

const KNOWN_TINT = [0, 0.6, 1];

/** Doors swing away from you, so that you always see who is standing in one. */
function awayFromYou(state, d) {
  const { player } = state;
  return (d.wall === 'x' ? player.x < d.at : player.z < d.at) ? 1 : -1;
}

function doorLeaves(state, house, d, list, room) {
  const now = state.doors[d.id];
  const y = d.y ?? 0;
  const red = now.barred ? 1 : KNOWN_TINT[belief(state, `door:${d.id}`)];
  const pair = d.width > 1.7;
  const wide = pair ? d.width / 2 : d.width;
  const open = now.swing * 1.45 * awayFromYou(state, d);
  const start = d.wall === 'x' ? Math.PI / 2 : 0;
  for (const hinge of pair ? [-1, 1] : [-1]) {
    const along = d.mid + (hinge * d.width) / 2;
    const yaw = hinge < 0 ? start + (d.wall === 'x' ? -open : open) : start + Math.PI + (d.wall === 'x' ? open : -open);
    const [x, z] = d.wall === 'x' ? [d.at, along] : [along, d.at];
    list.push({ room, mesh: house.leaf, m: place(x, y, z, yaw, wide, d.height, 1), red });
  }
}

/** An open door beside the eye would hide the room behind its edge, so that one is left out. */
function inTheWay(state, d, camera) {
  const [x, z] = d.wall === 'x' ? [d.at, d.mid] : [d.mid, d.at];
  return state.doors[d.id].swing > 0.3 && Math.hypot(camera.eye[0] - x, camera.eye[2] - z) < 2;
}

function hungThings(state, house, rooms, camera, list) {
  for (const id of rooms) {
    for (const d of doorsOf(id)) if (!d.arch && (d.a === id || !rooms.has(d.a)) && !inTheWay(state, d, camera)) doorLeaves(state, house, d, list, id);
  }
  if (state.doors.proscenium.shut) for (const id of ['auditorium', 'stage']) if (rooms.has(id)) list.push({ room: id, mesh: house.iron, m: place(32 + (id === 'stage' ? 0.07 : -0.07), 0, 9) });
  if (rooms.has('auditorium')) {
    const fell = state.chandelier ? state.t - state.chandelier.fell : 0;
    const y = state.chandelier ? Math.max(0.75, 6.6 - 4.9 * fell * fell) : 6.6;
    list.push({ room: 'auditorium', mesh: house.chandelier, m: place(CHANDELIER.x, y, CHANDELIER.z, state.chandelier ? 0.4 : 0) });
  }
  LAMPS.forEach((light) => {
    if (rooms.has(light.room) && light.y > ROOM[light.room].y + 1.9) list.push({ room: light.room, mesh: house.bulb, m: place(light.x, light.y, light.z), glow: burning(state, light) ? 0.9 : 0, red: light.red });
  });
}

/** It is opening this place now, or stands puzzled in front of it after finding it empty. */
export function beingSearched(state, h) {
  const { hunter } = state;
  if (!hunter.on || hunter.stun > 0 || hunter.room !== h.room) return false;
  if (hunter.mood === 'search' && hunter.opening > 0) return hunter.spots[0] === h.id;
  const front = frontOf(h);
  return hunter.mood === 'puzzled' && Math.hypot(hunter.x - front.x, hunter.z - front.z) < 0.7;
}

function standingThings(state, house, rooms, list) {
  for (const h of house.hideouts) if (rooms.has(h.room)) list.push({ room: h.room, mesh: (beingSearched(state, h) && h.opened) || h.mesh, m: h.at, red: KNOWN_TINT[belief(state, `hide:${h.id}`)] });
  for (const m of house.machines) if (rooms.has(m.room) && !(m.kind === 'rope' && !state.corridorBag)) list.push({ room: m.room, mesh: m.mesh, m: m.at });
  for (const item of state.items) {
    if (item.taken || !rooms.has(item.room)) continue;
    const y = floorAt(ROOM[item.room], item.x, item.z);
    const size = item.kind === 'fuse' || item.kind === 'torch' ? 1.3 : 1.15;
    list.push({ room: item.room, mesh: house.pickups[shapeFor(item.kind)], m: place(item.x, y + 0.06 + Math.sin(state.t * 1.6 + item.x) * 0.02, item.z, state.t * 0.5, size), glow: 0.28, rim: 0.5, red: item.moved ? 1 : 0 });
  }
}

/** The nearest door post, as a point in the Understudy's own space, for a hand to rest on. */
function postToHold(hunter) {
  if (['chase', 'search'].includes(hunter.mood)) return null;
  for (const d of DOORS) {
    if (d.a !== hunter.room && d.b !== hunter.room) continue;
    const [px, side] = d.wall === 'x' ? [d.at, hunter.z - d.mid] : [d.at, hunter.x - d.mid];
    const across = d.wall === 'x' ? hunter.x - px : hunter.z - px;
    if (Math.abs(across) > 1 || Math.abs(side) > d.width / 2 + 0.35) continue;
    for (const s of [-1, 1]) {
      const along = d.mid + (s * d.width) / 2;
      const [dx, dz] = d.wall === 'x' ? [px - hunter.x, along - hunter.z] : [along - hunter.x, px - hunter.z];
      const c = Math.cos(hunter.yaw);
      const q = Math.sin(hunter.yaw);
      const local = [c * dx + q * dz, 1.72, -q * dx + c * dz];
      if (Math.hypot(local[0], local[2]) < 1 && Math.abs(local[2]) > 0.2) return local;
    }
  }
  return null;
}

const IN_THE_LENS = 0.95;

function cast(state, figures, rooms, camera, list) {
  const clear = (body) => rooms.has(body.room) && Math.hypot(body.x - camera.eye[0], body.z - camera.eye[2]) > IN_THE_LENS;
  const stand = (body, parts, look) => {
    const base = place(body.x, body.y, body.z, body.yaw);
    for (const part of parts) list.push({ room: body.room, mesh: part.mesh, m: multiply(base, part.m), tone: part.tone, glow: part.glow, rim: part.rim ?? look.rim, figure: look.figure });
  };
  for (const extra of state.extras) if (extra.mood !== 'gone' && clear(extra)) stand(extra, poseCostume(figures.costumes, extra, state.t), { rim: 0.34 });
  for (const c of state.costumes) if (!c.taken && rooms.has(c.room) && state.extras.find((e) => e.id === c.extra)?.mood === 'gone') stand({ ...c, yaw: 0 }, [{ mesh: figures.costumes.heap, m: place(0, 0, 0) }], { rim: 0.3 });
  const { hunter, player } = state;
  if (hunter.mood !== 'away' && clear(hunter)) stand(hunter, poseUnderstudy(figures.understudy, figures.costumes, hunter, state.t, postToHold(hunter)), { rim: 0.8 });
  if (!player.hiding && camera.back > 0.45) stand(player, poseStagehand(figures.stagehand, player, state.gun.kick, state.hasTorch, state.hasGun), { rim: 0.3, figure: 'player' });
}

export function drawList(state, house, figures, rooms, camera) {
  const list = [];
  for (const id of rooms) list.push({ room: id, mesh: house.rooms[id], m: place(0, 0, 0) });
  hungThings(state, house, rooms, camera, list);
  standingThings(state, house, rooms, list);
  cast(state, figures, rooms, camera, list);
  return list;
}
