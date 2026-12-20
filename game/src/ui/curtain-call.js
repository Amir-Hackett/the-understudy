// Out in the street: the last page of the programme, with the night added up.
import { BILLINGS, MEMORIES } from '../data/billings.js';
import { ACT_NAMES } from '../data/totals.js';
import { clock } from '../base/measure.js';
import { knownCount } from '../hunter/memory.js';
import { INK, write } from './ink.js';

export function drawCurtainCall(pen, state, wide, high) {
  pen.fillStyle = INK.bone;
  pen.fillRect(0, 0, wide, high);
  pen.fillStyle = INK.black;
  pen.fillRect(0, 0, wide, 190);
  write(pen, 'YOU WALKED OUT', wide / 2, 130, { size: 130, align: 'center', color: INK.bone, fit: wide - 80 });
  write(pen, 'IT IS STILL ON THE STAGE, PLAYING YOU', wide / 2, 174, { size: 30, align: 'center', color: INK.red });
  const x = wide / 2 - 520;
  ACT_NAMES.forEach((name, i) => {
    const done = state.actsDone.find((a) => a.act === i + 1);
    write(pen, `${i + 1}. ${name}`, x, 270 + i * 54, { size: 40, color: INK.black });
    if (done) write(pen, clock(done.t), x + 480, 270 + i * 54, { size: 40, align: 'right', color: INK.black });
  });
  const { tally } = state;
  const sums = [['HABITS IT LEARNED', Object.values(state.memory).filter((m) => m.first).length], ['LIES IT BELIEVED', tally.fooled + state.caught], ['OF THOSE, CUES IT MISSED', state.caught], ['COSTUMES FELLED', tally.felled], ['COSTUMES IT WORE', tally.worn], ['SHOTS FIRED', tally.shots], ['IT STILL KNOWS', knownCount(state)]];
  sums.forEach(([label, value], i) => {
    write(pen, label, x + 560, 270 + i * 46, { size: 30, color: INK.black });
    write(pen, `${value}`, x + 1040, 270 + i * 46, { size: 40, align: 'right', color: i === 1 ? INK.red : INK.black });
  });
  const billing = BILLINGS.find((b) => b.id === state.billing).name;
  const memory = MEMORIES.find((m) => m.id === state.memoryId).name;
  write(pen, `${billing}. ${memory}. ${clock(state.t)}`, wide / 2, high - 150, { size: 34, align: 'center', color: INK.black });
  write(pen, 'ENTER OR CLICK: ANOTHER NIGHT', wide / 2, high - 76, { size: 50, align: 'center', color: INK.red });
}
