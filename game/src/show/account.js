// The account on the playbill: what ended it, what the Understudy knew and since when, and the step that was the mistake.
import { clock } from '../base/measure.js';
import { COSTUMES } from '../data/costumes.js';
import { HIDEOUT } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { isStair } from '../rooms/floor-height.js';
import { findBetterChoice } from '../rehearsal/try-again.js';

const BACK_FROM_THE_END = [4, 7, 10, 14, 19, 25];
const BEFORE_HIDING = [2.5, 5, 8, 12, 0.5];

const HEADLINES = {
  hidtwice: (end) => (end.known?.first === 0 ? `IT KNEW THIS ${HIDEOUT[end.hideout].short} BEFORE YOU CAME` : `YOU HID IN THE SAME ${HIDEOUT[end.hideout].short} TWICE`),
  seenhiding: () => 'IT SAW YOU CLIMB IN',
  caught: () => 'IT CAUGHT YOU IN THE OPEN',
  crowd: (end) => `${COSTUMES[end.kind]?.name ?? 'THE CROWD'} HELD ON TOO LONG`,
};

export function accountOf(state, moments) {
  const end = { ...state.ending, known: state.memory[`hide:${state.ending.hideout}`] };
  const times = end.hideout ? BEFORE_HIDING.map((s) => state.player.hidAt - s) : BACK_FROM_THE_END.map((s) => state.t - s);
  const better = findBetterChoice(moments, times);
  const room = ROOM[state.player.room];
  const told = [[state.t, `IT TOOK YOUR PART ${room.id === 'stage' || isStair(room) ? 'ON' : 'IN'} ${room.name}`]];
  if (end.hideout) told.push([state.player.hidAt, `YOU HID IN ${HIDEOUT[end.hideout].name}`]);
  if (end.hideout && end.known?.first) told.push([end.known.first, 'IT LEARNED YOU HIDE THERE']);
  if (better) told.push([better.t, `YOU PASSED UP ${better.plan.name}`]);
  const lines = told.sort((a, b) => a[0] - b[0]).map(([t, text]) => `${clock(t)}  ${text}`);
  if (!end.hideout) lines.unshift(`IT HAD LEARNED ${Object.values(state.memory).filter((m) => m.first).length} OF YOUR HABITS`);
  return { cause: end.cause, headline: HEADLINES[end.cause](end), lines, better };
}
