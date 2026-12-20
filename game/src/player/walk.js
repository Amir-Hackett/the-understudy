// Feet: creeping, walking, running out of breath, and the noise each one makes. Doors and stairs used are noted here.
import { clamp } from '../base/measure.js';
import { ROOM } from '../data/rooms.js';
import { isStair } from '../rooms/floor-height.js';
import { moveBody } from '../rooms/walls.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { isHunting } from '../hunter/hunt.js';
import { learn } from '../hunter/memory.js';

export const SPEED = { creep: 1.05, walk: 1.95, run: 3.5, aim: 0.9 };
const BREATH_SECONDS = 8;
const FOOTFALL = { creep: 0.7, walk: 0.8, run: 1.15 };
const GIRTH = 0.3;

function crossDoor(state, door, from) {
  const { player } = state;
  state.doorUse[door] = (state.doorUse[door] ?? 0) + 1;
  if (isHunting(state)) learn(state, `door:${door}`);
  if (isStair(ROOM[from]) && player.stairFrom && player.stairFrom !== door && state.hunter.on) learn(state, `stair:${from}`);
  player.stairFrom = isStair(ROOM[player.room]) ? door : null;
  state.cues.push({ type: 'room', room: player.room });
  if (!state.seenRooms.includes(player.room)) state.seenRooms.push(player.room);
}

export function walk(state, controls, dt) {
  const { player } = state;
  player.crouch = clamp(player.crouch + (controls.crouch ? dt : -dt) * 6, 0, 1);
  const push = Math.hypot(controls.forward, controls.side);
  const runs = controls.run && push > 0.1 && player.breath > 0 && !player.winded && player.crouch < 0.3 && !player.aiming;
  player.breath = clamp(player.breath + (runs ? -dt : dt * 0.7) / BREATH_SECONDS, 0, 1);
  if (player.breath === 0) player.winded = true;
  if (player.breath > 0.35) player.winded = false;
  player.running = runs;
  if (push < 0.1) {
    player.pace = 0;
    return;
  }
  const gait = runs ? 'run' : player.crouch > 0.5 ? 'creep' : player.aiming ? 'aim' : 'walk';
  const speed = SPEED[gait] * Math.min(1, push);
  const c = Math.cos(player.yaw);
  const s = Math.sin(player.yaw);
  const dx = ((c * controls.forward - s * controls.side) / push) * speed * dt;
  const dz = ((s * controls.forward + c * controls.side) / push) * speed * dt;
  const from = player.room;
  const door = moveBody(state, player, dx, dz, GIRTH, 'player');
  player.pace = speed;
  player.stride += speed * dt;
  player.heading = Math.atan2(dz, dx);
  if (door) crossDoor(state, door.id, from);
  const fall = FOOTFALL[gait === 'aim' ? 'creep' : gait];
  if (Math.floor(player.stride / fall) !== Math.floor((player.stride - speed * dt) / fall)) {
    makeNoise(state, 'step', gait === 'run' ? LOUD.run : gait === 'walk' ? LOUD.step : LOUD.creep, player);
    state.cues.push({ type: 'step', gait, floor: ROOM[player.room].floor });
  }
}
