// What the hand would do now: the nearest thing in front of you, the words for it, and the doing.
import { HIDEOUTS, frontOf } from '../data/hideouts.js';
import { FURNISHINGS } from '../data/furnishings.js';
import { MACHINES } from '../data/machines.js';
import { WORDS } from '../data/pickups.js';
import { turnGap, yawTo, far } from '../base/measure.js';
import { doorsOf } from '../rooms/walls.js';
import { canPass, doorPoint, drawBolt, nearDoor, whyShut } from '../rooms/door-state.js';
import { pickUp } from '../items/pick-up.js';
import { belief } from '../hunter/memory.js';
import { machineWords, workMachine } from '../machines/work.js';
import { climbIn } from './hide.js';
import { restAtStove } from './rest.js';

const ARM = 1.75;

function scored(player, thing, more) {
  const gap = Math.hypot(thing.x - player.x, thing.z - player.z);
  const aside = Math.abs(turnGap(player.yaw, yawTo(player, thing)));
  return gap > ARM || (gap > 0.6 && aside > 1.25) ? null : { ...more, score: gap + aside * 0.5 };
}

export function atHand(state) {
  const { player } = state;
  if (player.hiding) return { kind: 'out', words: 'CLIMB OUT', act: 'out' };
  const found = [];
  for (const item of state.items) {
    if (item.taken || item.room !== player.room) continue;
    found.push(scored(player, item, { kind: 'item', item, words: `TAKE ${WORDS[item.kind]}${item.count > 1 ? ` X${item.count}` : ''}` }));
  }
  for (const place of HIDEOUTS) {
    if (place.room !== player.room) continue;
    const known = belief(state, `hide:${place.id}`);
    const near = scored(player, { ...place, ...frontOf(place, 0.4) }, { kind: 'hide', id: place.id, words: `HIDE: ${known ? `IT KNOWS ${place.name}` : place.name}`, known });
    if (near && far(player, place) < 1.6) found.push(near);
  }
  for (const machine of MACHINES) {
    if (machine.room !== player.room) continue;
    const words = machineWords(state, machine);
    if (words) found.push(scored(player, machine, { kind: 'machine', machine, words }));
  }
  for (const piece of FURNISHINGS[player.room]) if (piece.kind === 'stove') found.push(scored(player, piece, { kind: 'stove', words: state.rested === state.act ? 'THE KETTLE IS EMPTY UNTIL THE NEXT ACT' : 'SIT BY THE KETTLE: REST AND SAVE' }));
  for (const d of doorsOf(player.room)) {
    if (canPass(state, d, 'player') || nearDoor(d, player) > 1.1) continue;
    const mine = state.doors[d.id].bolted && d.bolt === player.room;
    found.push(scored(player, doorPoint(d), { kind: 'door', door: d, words: mine ? `DRAW THE BOLT OF ${d.name}` : whyShut(state, d), mine }));
  }
  return found.filter(Boolean).sort((a, b) => a.score - b.score)[0] ?? null;
}

export function reachFor(state) {
  const thing = atHand(state);
  if (!thing) return;
  if (thing.kind === 'item') pickUp(state, thing.item);
  else if (thing.kind === 'hide') climbIn(state, thing.id);
  else if (thing.kind === 'machine') workMachine(state, thing.machine);
  else if (thing.kind === 'stove') restAtStove(state);
  else if (thing.kind === 'door' && thing.mine) {
    drawBolt(state, thing.door.id);
    state.cues.push({ type: 'bolt', door: thing.door.id });
  } else if (thing.kind === 'door') state.cues.push({ type: 'rattle' });
}
