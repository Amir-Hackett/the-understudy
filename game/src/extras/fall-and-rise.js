// A costume that is shot enough falls empty on the floor. If the Understudy does not take it, it stands up again.
import { between } from '../base/random.js';
import { COSTUMES } from '../data/costumes.js';

const SOONEST = 75;
const LATEST = 120;

export function takeShot(state, extra, low) {
  if (low) {
    extra.limp = true;
    state.cues.push({ type: 'hitleg', kind: extra.kind });
  } else {
    extra.shots -= 1;
    state.cues.push({ type: 'hit', kind: extra.kind });
  }
  if (extra.shots <= 0) fall(state, extra);
  else if (extra.mood === 'perform') Object.assign(extra, { mood: 'come', since: state.t, target: { room: state.player.room, x: state.player.x, z: state.player.z, t: state.t } });
}

export function fall(state, extra) {
  if (state.player.heldBy === extra.id) state.player.heldBy = null;
  Object.assign(extra, { mood: 'down', since: state.t, riseAt: state.t + between(state, SOONEST, LATEST), falls: extra.falls + 1 });
  state.costumes.push({ id: `${extra.id}-${extra.falls}`, extra: extra.id, kind: extra.kind, room: extra.room, x: extra.x, z: extra.z, y: extra.y, at: state.t, taken: false });
  state.tally.felled += 1;
  state.cues.push({ type: 'fall', kind: extra.kind });
}

export function maybeRise(state, extra) {
  if (state.t < extra.riseAt) return;
  const costume = state.costumes.find((c) => c.extra === extra.id && !c.taken);
  if (costume) costume.taken = true;
  Object.assign(extra, { mood: 'perform', since: state.t, shots: COSTUMES[extra.kind].shots, limp: false, aware: 0, passed: false });
  state.cues.push({ type: 'rise', kind: extra.kind });
}
