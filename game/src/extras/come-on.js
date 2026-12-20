// Brings the costumes on for an act, each at its mark, and sends more on when the house needs a crowd.
import { CAST } from '../data/cast.js';
import { COSTUMES } from '../data/costumes.js';
import { ROOM } from '../data/rooms.js';
import { floorAt } from '../rooms/floor-height.js';
import { between } from '../base/random.js';

export function castOne(state, { kind, room, x, z }) {
  const extra = {
    id: `x${state.extras.length}`, kind, room, x, z, y: floorAt(ROOM[room], x, z), yaw: between(state, -3, 3), home: { room, x, z },
    mood: 'perform', since: state.t, shots: COSTUMES[kind].shots, limp: false, aware: 0, stride: 0, touch: 0, rest: 0, falls: 0,
  };
  state.extras.push(extra);
  return extra;
}

export function bringOn(state, act) {
  for (const part of CAST) if (part.act === act && (!part.extra || state.fullHouse)) castOne(state, part);
}

const WINGS = [{ x: 30.6, z: 3 }, { x: 30.6, z: 15.6 }, { x: 13.2, z: 8 }, { x: 13.2, z: 16.8 }];

/** Makes sure enough costumes are up in the auditorium to bring the chandelier down on. */
export function fillTheHouse(state, wanted) {
  for (const extra of state.extras) if (extra.home.room === 'auditorium' && extra.mood === 'down') extra.riseAt = state.t;
  let up = state.extras.filter((e) => e.home.room === 'auditorium' && e.mood !== 'gone').length;
  for (let n = 0; up < wanted; n += 1, up += 1) castOne(state, { kind: ['gown', 'soldier', 'dancer'][n % 3], room: 'auditorium', ...WINGS[n % WINGS.length] });
}
