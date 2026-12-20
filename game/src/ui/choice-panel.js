// Three ways past the costume in front of you, each with the figure the house works out for it.
import { INK, paper, write } from './ink.js';

const WIDE = 452;
const ROW = 74;

/** Never more than three rows: a lie on offer takes the place of the weakest, a red one first, shooting before the rest. */
function rowsFor(ways) {
  const rows = [
    ['SHOOT', ways.shoot.text, !ways.shoot.enough ? `IT TAKES ${ways.shoot.rounds}. YOU HAVE TOO FEW` : null, !ways.shoot.enough],
    ['SLIP PAST', ways.slip.text, null, !ways.slip.clear],
    ...(ways.hide ? [['HIDE', ways.hide.text, null, ways.hide.known > 0]] : []),
  ];
  if (!ways.lie) return rows;
  if (rows.length === 3) rows.splice(Math.max(0, rows.findIndex((row) => row[3])), 1);
  return [...rows, ['LIE. WHISTLE: V', ways.lie.text, null, false, true]];
}

export function drawWaysPast(pen, ways, wide, high) {
  const rows = rowsFor(ways);
  const x = wide - WIDE - 28;
  const tall = 58 + rows.length * ROW;
  const y = high - tall - 30;
  paper(pen, x, y, WIDE, tall);
  pen.fillStyle = INK.black;
  pen.fillRect(x, y, WIDE, 48);
  write(pen, ways.title, x + 20, y + 37, { size: 32, color: INK.bone });
  rows.forEach(([name, text, warning, red, lie], i) => {
    const top = y + 52 + i * ROW;
    if (i) {
      pen.fillStyle = INK.black;
      pen.fillRect(x + 20, top, WIDE - 40, 2);
    }
    const ink = red ? INK.red : INK.black;
    if (lie) {
      pen.fillStyle = INK.red;
      pen.fillRect(x + 14, top + 4, WIDE - 28, ROW - 6);
    }
    write(pen, name, x + 20, top + 33, { size: 32, color: lie ? INK.bone : ink });
    if (lie) {
      write(pen, text, x + 20, top + 63, { size: 25, color: INK.bone, fit: WIDE - 40 });
      return;
    }
    write(pen, warning ?? text, x + 20, top + 63, { size: 25, color: ink, fit: WIDE - 40 });
  });
}
