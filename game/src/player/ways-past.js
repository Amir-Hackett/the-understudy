// A costume is in your way. Works out what each way past it would cost tonight: the rounds, the gap, the hiding place.
import { COSTUMES } from '../data/costumes.js';
import { HIDEOUT, HIDEOUTS, frontOf } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { far, turnGap, yawTo } from '../base/measure.js';
import { canSee } from '../rooms/line-of-sight.js';
import { SOLIDS } from '../rooms/standing-things.js';
import { walkingDistance } from '../rooms/door-graph.js';
import { countOf } from '../items/bag.js';
import { gripOf } from '../extras/grab.js';
import { belief, SURE } from '../hunter/memory.js';
import { spotsToSearch } from '../hunter/choose-search-spot.js';
import { wouldHeedWhistle } from '../hunter/hunt.js';

const IN_THE_WAY = 6.5;
const SHOULDERS = 0.35;
const RUN_FOR_IT = 14;
/** A lie about a place at your elbow only brings it to you; one across the house it will not walk for. */
const LIE_AT_LEAST = 5;
const LIE_AT_MOST = 30;

/** The costume that stands before you, if one does. */
export function inYourWay(state) {
  const { player } = state;
  let best = null;
  for (const extra of state.extras) {
    if (['down', 'gone', 'bow', 'hold'].includes(extra.mood) || extra.room !== player.room || (extra.kind === 'sheet' && extra.mood === 'perform')) continue;
    const gap = far(player, extra);
    if (gap > IN_THE_WAY || Math.abs(turnGap(player.yaw, yawTo(player, extra))) > 0.6 || (best && gap > best.gap)) continue;
    if (canSee(state, player, extra, IN_THE_WAY)) best = { extra, gap };
  }
  return best;
}

/** The widest clear floor beside it, between its cloth and the nearest wall or furniture, across your line. */
export function gapBeside(state, extra) {
  const { player } = state;
  const room = ROOM[extra.room];
  const alongX = Math.abs(extra.x - player.x) > Math.abs(extra.z - player.z);
  const at = alongX ? extra.z : extra.x;
  let low = alongX ? room.z0 : room.x0;
  let high = alongX ? room.z1 : room.x1;
  for (const box of SOLIDS[extra.room]) {
    const [n0, n1, s0, s1] = alongX ? [box.x0, box.x1, box.z0, box.z1] : [box.z0, box.z1, box.x0, box.x1];
    const level = alongX ? extra.x : extra.z;
    if (level < n0 - 0.5 || level > n1 + 0.5) continue;
    if (s1 < at) low = Math.max(low, s1);
    else if (s0 > at) high = Math.min(high, s0);
  }
  const half = COSTUMES[extra.kind].half;
  const below = at - half - low;
  const above = high - at - half;
  return { wide: Math.max(below, above), side: above >= below ? 1 : -1, alongX, edge: above >= below ? high : low };
}

export const gapNeeded = (kind) => gripOf(kind) - COSTUMES[kind].half + SHOULDERS;

export function nearestHideout(state) {
  const { player } = state;
  let best = null;
  for (const place of HIDEOUTS) {
    const gap = walkingDistance(state, player, { room: place.room, ...frontOf(place) }, 'player');
    if (gap < RUN_FOR_IT && (!best || gap < best.gap)) best = { place, gap };
  }
  return best;
}

function gapWords(wide, needed) {
  if (wide >= needed) return `A GAP OF ${wide.toFixed(1)} M`;
  return wide < 0.1 ? 'THERE IS NO GAP' : `${wide.toFixed(1)} M IS TOO NARROW`;
}

/** A lie it would swallow now: a place it is sure of, far enough from you to matter, and a whistle it would follow. */
export function lieToTell(state) {
  const { player } = state;
  if (!wouldHeedWhistle(state)) return null;
  const id = spotsToSearch(state, player).find((spot) => belief(state, `hide:${spot}`) >= SURE);
  if (!id) return null;
  const place = HIDEOUT[id];
  const metres = walkingDistance(state, player, { room: place.room, ...frontOf(place) }, 'player');
  if (metres < LIE_AT_LEAST || metres > LIE_AT_MOST) return null;
  return { id, metres, text: `IT IS SURE OF THE ${place.short}, ${Math.round(metres)} M OFF` };
}

export function waysPast(state) {
  const blocking = inYourWay(state);
  if (!blocking) return null;
  const { extra, gap } = blocking;
  const name = COSTUMES[extra.kind].name;
  const beside = gapBeside(state, extra);
  const hide = nearestHideout(state);
  const known = hide ? belief(state, `hide:${hide.place.id}`) : 0;
  return {
    extra: extra.id,
    gap,
    title: `${name}, ${gap.toFixed(1)} M`,
    shoot: { rounds: extra.shots, enough: state.hasGun && countOf(state, 'live') >= extra.shots, text: `${extra.shots} ROUND${extra.shots > 1 ? 'S' : ''}, AND IT WEARS ${name}` },
    slip: { wide: beside.wide, clear: beside.wide >= gapNeeded(extra.kind), beside, text: gapWords(beside.wide, gapNeeded(extra.kind)) },
    hide: hide && { id: hide.place.id, known, text: known ? `IT KNOWS THIS ${hide.place.short}` : `THE ${hide.place.short} IS NEW TO IT` },
    lie: lieToTell(state),
  };
}
