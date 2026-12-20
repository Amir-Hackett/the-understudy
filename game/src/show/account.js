// The account on the playbill: what ended it, what the Understudy knew and since when, and the step that was the mistake.
import { COSTUMES } from '../data/costumes.js';
import { HIDEOUT } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { findBetterChoice } from '../rehearsal/try-again.js';

const BACK_FROM_THE_END = [4, 7, 10, 14, 19, 25];

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const HEADLINES = {
  hidtwice: (end) => `YOU HID IN ${end.known?.first === 0 ? 'A PLACE IT ALREADY KNEW' : 'THE SAME PLACE TWICE'}`,
  seenhiding: () => 'IT SAW YOU CLIMB IN',
  caught: () => 'IT CAUGHT YOU IN THE OPEN',
  crowd: (end) => `${COSTUMES[end.kind]?.name ?? 'THE CROWD'} HELD ON TOO LONG`,
};

export function accountOf(state, moments) {
  const end = { ...state.ending, known: state.memory[`hide:${state.ending.hideout}`] };
  const times = end.hideout ? [state.player.hidAt - 0.5, state.player.hidAt - 3, state.player.hidAt - 6, state.player.hidAt - 10] : BACK_FROM_THE_END.map((s) => state.t - s);
  const better = findBetterChoice(moments, times);
  const lines = [];
  if (end.hideout) {
    lines.push(`${clock(state.player.hidAt)}  YOU HID IN ${HIDEOUT[end.hideout].name}`);
    if (end.known?.first) lines.unshift(`${clock(end.known.first)}  IT LEARNED YOU HIDE THERE`);
  } else {
    const last = Object.values(state.memory).filter((m) => m.first).length;
    lines.push(`IT HAD LEARNED ${last} OF YOUR HABITS`);
  }
  if (better) lines.push(`${clock(better.t)}  YOU PASSED UP ${better.plan.name}`);
  lines.push(`${clock(state.t)}  IT TOOK YOUR PART IN ${ROOM[state.player.room].name}`);
  return { cause: end.cause, headline: HEADLINES[end.cause](end), lines, better };
}
