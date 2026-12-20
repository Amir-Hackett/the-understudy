// The line across the top of the bill, and the count of what is inside, shown as each act opens and at each first meeting.
import { TOTALS } from '../data/totals.js';
import { INK, write } from './ink.js';

export function drawHook(pen, wide, strength = 1) {
  pen.save();
  pen.globalAlpha = strength;
  pen.fillStyle = INK.black;
  pen.fillRect(0, 0, wide, 124);
  pen.fillStyle = INK.red;
  pen.fillRect(0, 124, wide, 36);
  const first = 'IT LEARNS EVERYTHING YOU DO.';
  const second = "DON'T DO IT TWICE.";
  pen.font = `80px ${'Impact'}`;
  let size = 84;
  const room = wide - 56;
  const measure = () => {
    pen.font = `${size}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`;
    return [pen.measureText(`${first} `).width, pen.measureText(second).width];
  };
  let [a, b] = measure();
  while (a + b > room) {
    size -= 1;
    [a, b] = measure();
  }
  const x = (wide - a - b) / 2;
  write(pen, first, x, 62 + size * 0.38, { size, color: INK.bone });
  write(pen, second, x + a, 62 + size * 0.38, { size, color: INK.red });
  const { acts, billings, memories, shows, rooms, hideouts, habits } = TOTALS;
  write(pen, `${acts} ACTS X ${billings} BILLINGS X ${memories} MEMORIES = ${shows} WAYS TO PLAY IT   /   ${rooms} ROOMS   /   ${hideouts} HIDING PLACES   /   ${habits} HABITS IT CAN LEARN`, wide / 2, 151, { size: 26, align: 'center', color: INK.bone, fit: wide - 50 });
  pen.restore();
}
