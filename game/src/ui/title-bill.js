// The bill outside the theatre: the name of the piece, which performance tonight, and what it already knows.
import { BILLINGS, MEMORIES } from '../data/billings.js';
import { INK, write } from './ink.js';

export function drawTitle(pen, choice, hasSave, wide, high) {
  pen.fillStyle = 'rgba(7,6,6,0.35)';
  pen.fillRect(0, 0, wide, high);
  const x = 64;
  pen.fillStyle = INK.black;
  pen.fillRect(0, 0, 660, high);
  pen.fillStyle = INK.red;
  pen.fillRect(660, 0, 10, high);
  write(pen, 'THE MARROWBY OPERA HOUSE. LAST NIGHT BEFORE IT COMES DOWN', x, 84, { size: 22, color: INK.ash, fit: 560 });
  write(pen, 'THE', x, 176, { size: 80, color: INK.bone });
  write(pen, 'UNDERSTUDY', x, 290, { size: 132, color: INK.red, fit: 560 });
  write(pen, 'IT LEARNS EVERYTHING YOU DO.', x, 344, { size: 36, color: INK.bone });
  write(pen, "DON'T DO IT TWICE.", x, 386, { size: 36, color: INK.bone });
  const pickRow = (y, label, list, index) => {
    write(pen, label, x, y, { size: 22, color: INK.ash });
    write(pen, `<  ${list[index].name}  >`, x, y + 40, { size: 36, color: INK.bone, fit: 560 });
  };
  pickRow(456, 'TONIGHT: LEFT AND RIGHT', BILLINGS, choice.billing);
  write(pen, BILLINGS[choice.billing].line, x, 526, { size: 22, color: INK.ash });
  pickRow(574, 'BEFORE YOU ARRIVE: UP AND DOWN', MEMORIES, choice.memory);
  const taught = new Set([...BILLINGS[choice.billing].taught, ...MEMORIES[choice.memory].taught]);
  write(pen, taught.size ? `${taught.size} habits are in its prompt book already.` : 'Its prompt book is empty.', x, 644, { size: 22, color: INK.ash });
  write(pen, 'ENTER OR CLICK: THE DOORS LOCK BEHIND YOU', x, high - 104, { size: 30, color: INK.red, fit: 560 });
  if (hasSave) write(pen, 'L: GO ON FROM THE LAST KETTLE', x, high - 70, { size: 26, color: INK.bone });
  write(pen, 'WASD WALK   MOUSE LOOK   E USE   F TORCH   TAB BOOK   N HOUSE', x, high - 40, { size: 20, color: INK.ash, fit: 560 });
  write(pen, 'HOLD RIGHT MOUSE OR X TO AIM. CLICK TO FIRE   P PAUSE: EVERY KEY', x, high - 14, { size: 20, color: INK.ash, fit: 560 });
}
