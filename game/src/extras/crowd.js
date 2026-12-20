// Every costume's turn, each step: perform, come, hold, stagger, sing, lie down.
import { COSTUMES } from '../data/costumes.js';
import { far } from '../base/measure.js';
import { walkToward } from '../rooms/walk-route.js';
import { noticed, turnCollar, canSeeYou } from './notice.js';
import { sing } from './chorus-call.js';
import { youWalkedPast } from './dust-sheet.js';
import { dancerSpeed } from './dancer-burst.js';
import { tryGrab, staggerOver } from './grab.js';
import { maybeRise } from './fall-and-rise.js';

const GIVE_UP = 6;
const TIRES = 14;
const LIMPING = 0.35;

function perform(state, extra, dt) {
  turnCollar(state, extra, dt);
  if (extra.rest > 0) extra.rest -= dt;
  const comes = extra.kind === 'sheet' ? youWalkedPast(state, extra) : noticed(state, extra, dt);
  if (comes) {
    const sings = extra.kind === 'chorus' && canSeeYou(state, extra) && extra.rest <= 0;
    Object.assign(extra, { mood: sings ? 'sing' : 'come', since: state.t });
    if (extra.kind === 'sheet') extra.target = { room: state.player.room, x: state.player.x, z: state.player.z, t: state.t };
    state.cues.push({ type: 'noticed', kind: extra.kind, x: extra.x, z: extra.z });
    return;
  }
  if (extra.kind === 'gown' || extra.kind === 'soldier') {
    const turn = state.t * 0.16 + extra.home.x;
    walkToward(state, extra, { room: extra.home.room, x: extra.home.x + Math.cos(turn) * 0.3, z: extra.home.z + Math.sin(turn) * 0.3 }, 0.12, dt, 0.28, 'extra');
  }
}

/** While the gramophone plays they have ears for nothing else, unless you brush against them. */
const spellbound = (state, extra) => extra.called && state.gramophone > state.t && far(extra, state.player) > 2.2;

function come(state, extra, dt) {
  if (spellbound(state, extra)) noticed(state, { ...extra, kind: 'sheet' }, 0);
  else if (canSeeYou(state, extra) || (extra.kind === 'sheet' && far(extra, state.player) < 5 && !state.player.hiding && extra.room === state.player.room)) {
    extra.target = { room: state.player.room, x: state.player.x, z: state.player.z, t: state.t };
  } else noticed(state, extra, dt);
  const base = extra.kind === 'dancer' ? dancerSpeed(state, extra) : COSTUMES[extra.kind].speed;
  const left = walkToward(state, extra, extra.target, base * state.pace * (extra.limp ? LIMPING : 1), dt, 0.28, 'extra');
  const lost = (left < 0.8 || left === Infinity) && state.t - extra.target.t > GIVE_UP;
  const strayed = !extra.called && state.t - extra.since > TIRES && extra.room !== extra.home.room;
  if (lost || strayed) Object.assign(extra, { mood: 'return', since: state.t, aware: 0, called: false, passed: false });
}

/** Back to its mark, to go on performing to nobody. */
function goHome(state, extra, dt) {
  const left = walkToward(state, extra, extra.home, COSTUMES[extra.kind].speed * (extra.limp ? LIMPING : 1), dt, 0.28, 'extra');
  if (left < 0.6 || left === Infinity) Object.assign(extra, { mood: 'perform', since: state.t });
  else if (state.t - extra.since > 4 && extra.kind !== 'sheet' && noticed(state, extra, dt)) Object.assign(extra, { mood: 'come', since: state.t });
}

function keepApart(extras) {
  for (let i = 0; i < extras.length; i += 1) {
    for (let j = i + 1; j < extras.length; j += 1) {
      const a = extras[i];
      const b = extras[j];
      if (a.room !== b.room || a.mood === 'down' || b.mood === 'down' || a.mood === 'gone' || b.mood === 'gone') continue;
      const gap = Math.hypot(a.x - b.x, a.z - b.z);
      if (gap > 0.9 || gap < 0.001) continue;
      const push = (0.9 - gap) * 0.04;
      if (a.mood !== 'hold') [a.x, a.z] = [a.x + ((a.x - b.x) / gap) * push, a.z + ((a.z - b.z) / gap) * push];
      if (b.mood !== 'hold') [b.x, b.z] = [b.x - ((a.x - b.x) / gap) * push, b.z - ((a.z - b.z) / gap) * push];
    }
  }
}

export function stepExtras(state, dt) {
  for (const extra of state.extras) {
    if (extra.mood === 'gone' || extra.mood === 'bow') continue;
    if (extra.mood === 'down') maybeRise(state, extra);
    else if (extra.mood === 'sing') sing(state, extra, dt);
    else if (extra.mood === 'stagger' || extra.mood === 'dazzled') {
      if (staggerOver(state, extra) && !(extra.dazzledUntil > state.t)) Object.assign(extra, { mood: 'come', since: state.t, target: extra.target ?? { room: extra.room, x: extra.x, z: extra.z, t: state.t } });
    } else if (extra.mood === 'perform') perform(state, extra, dt);
    else if (extra.mood === 'come') come(state, extra, dt);
    else if (extra.mood === 'return') goHome(state, extra, dt);
    if (['perform', 'come', 'return'].includes(extra.mood)) tryGrab(state, extra, dt);
  }
  keepApart(state.extras);
}
