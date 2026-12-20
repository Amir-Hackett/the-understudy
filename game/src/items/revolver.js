// The prop master's revolver. A live round stops a costume a little; a blank only makes it step back. Both are heard
// all over the house.
import { COSTUMES } from '../data/costumes.js';
import { far, turnGap, yawTo } from '../base/measure.js';
import { canSee } from '../rooms/line-of-sight.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { takeShot } from '../extras/fall-and-rise.js';
import { trickWorks, breastplateTakesIt, stagger } from '../hunter/shrug-off.js';
import { takeOut, countOf } from './bag.js';

const RECOCK = 0.75;
const RANGE = 16;
const EYE = 1.5;
const LEG = 0.75;
const TOP = 2;

/** The nearest body under the muzzle, and how high the shot strikes it. */
export function aimedAt(state) {
  const { player, hunter } = state;
  const bodies = state.extras.filter((e) => !['down', 'gone', 'bow'].includes(e.mood)).map((e) => ({ body: e, half: COSTUMES[e.kind].half, extra: true }));
  if (hunter.on) bodies.push({ body: hunter, half: 0.34, extra: false });
  let best = null;
  for (const { body, half, extra } of bodies) {
    const gap = far(player, body);
    if (gap > RANGE || (best && gap > best.gap)) continue;
    if (Math.abs(Math.sin(turnGap(player.yaw, yawTo(player, body)))) * gap > half || Math.abs(turnGap(player.yaw, yawTo(player, body))) > 1.2) continue;
    const height = player.y + EYE + Math.tan(player.pitch) * gap - body.y;
    if (height < 0 || height > TOP + 0.2 || !canSee(state, player, body, RANGE)) continue;
    best = { body, extra, gap, low: height < LEG };
  }
  return best;
}

export function swapRounds(state) {
  state.gun.load = state.gun.load === 'live' ? 'blank' : 'live';
  state.cues.push({ type: 'cock', load: state.gun.load });
}

export function fire(state) {
  const { gun, player } = state;
  if (!state.hasGun || state.t < gun.ready || !player.aiming) return false;
  if (countOf(state, gun.load) === 0) {
    gun.ready = state.t + 0.4;
    state.cues.push({ type: 'empty' });
    return false;
  }
  takeOut(state, gun.load);
  gun.ready = state.t + RECOCK;
  gun.kick = 1;
  state.tally.shots += 1;
  makeNoise(state, 'shot', LOUD[gun.load === 'live' ? 'shot' : 'blank'], player);
  state.cues.push({ type: 'shot', load: gun.load });
  const mark = aimedAt(state);
  if (!mark) return true;
  if (mark.extra) {
    if (gun.load === 'live') takeShot(state, mark.body, mark.low);
    else if (mark.gap < 6 && mark.body.mood !== 'hold') Object.assign(mark.body, { mood: 'stagger', since: state.t });
  } else hitHunter(state, mark);
  return true;
}

function hitHunter(state, mark) {
  if (state.gun.load === 'blank') {
    if (mark.gap < 8) stagger(state, 2 * trickWorks(state, 'blank'));
    return;
  }
  if (breastplateTakesIt(state)) return;
  if (mark.low) state.hunter.limp = state.t + 16 * trickWorks(state, 'leg');
  else stagger(state, 4.5 * trickWorks(state, 'shot'));
}
