// The playbill pasted up when the Understudy takes your part: the cause in one line, your last steps through the room,
// the place where another choice would have saved you, and RETRY.
import { HIDEOUT } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { ACT_NAMES } from '../data/totals.js';
import { planFrame, drawPlan } from './room-plan.js';
import { INK, write, wrap } from './ink.js';

const LAST_SECONDS = 24;

/** The tall shape bowing in your place, cut from one piece of black paper with red gloves. */
function silhouette(pen, x, y, k) {
  const shape = (points, color) => {
    pen.fillStyle = color;
    pen.beginPath();
    points.forEach(([px, py], i) => (i ? pen.lineTo(x + px * k, y + py * k) : pen.moveTo(x + px * k, y + py * k)));
    pen.closePath();
    pen.fill();
  };
  shape([[-7, 0], [-9, -40], [-13, -62], [-15, -78], [-6, -86], [-3, -93], [4, -93], [6, -86], [15, -79], [12, -62], [8, -42], [9, 0], [3, 0], [1, -36], [-2, 0]], INK.black);
  shape([[-4, -93], [-6, -102], [-2, -110], [4, -109], [7, -101], [4, -93]], INK.black);
  shape([[-15, -78], [-27, -58], [-30, -44], [-26, -43], [-12, -66]], INK.black);
  shape([[15, -79], [30, -92], [38, -104], [35, -108], [12, -86]], INK.black);
  shape([[-31, -46], [-34, -26], [-32, -14], [-30, -22], [-29, -10], [-27, -22], [-25, -13], [-25, -44]], INK.red);
  shape([[34, -103], [44, -120], [46, -134], [42, -126], [42, -138], [39, -126], [37, -136], [36, -122], [32, -107]], INK.red);
  shape([[-4, -88], [4, -88], [2, -82], [-2, -82]], INK.red);
}

function path(pen, points, color, width, dash = []) {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.lineJoin = 'round';
  pen.lineCap = 'round';
  pen.setLineDash(dash);
  pen.beginPath();
  points.forEach((p, i) => (i ? pen.lineTo(p.x, p.y) : pen.moveTo(p.x, p.y)));
  pen.stroke();
  pen.setLineDash([]);
}

function cross(pen, p, size) {
  path(pen, [{ x: p.x - size, y: p.y - size }, { x: p.x + size, y: p.y + size }], INK.red, 11);
  path(pen, [{ x: p.x + size, y: p.y - size }, { x: p.x - size, y: p.y + size }], INK.red, 11);
}

function drawLastSteps(pen, state, account, x, y, w, h) {
  const steps = state.trail.filter((s) => s.t > state.t - LAST_SECONDS);
  const { better } = account;
  if (better && better.t < (steps[0]?.t ?? 0)) steps.unshift(...state.trail.filter((s) => s.t >= better.t - 1 && s.t < steps[0].t));
  const floor = ROOM[state.player.room].y;
  const last = [...new Set(steps.map((s) => s.room).reverse())].slice(0, 3);
  const level = [...new Set([...last, ...(better ? [better.room, ...better.steps.map((s) => s.room)] : [])])].filter((id) => Math.abs(ROOM[id].y - floor) < 2);
  const frame = planFrame(level, x, y, w, h);
  drawPlan(pen, frame, (id) => id === state.ending.hideout || Boolean(state.memory[`hide:${id}`]?.belief));
  const line = steps.filter((s) => level.includes(s.room)).map((s) => frame.at(s.x, s.z));
  path(pen, line, INK.bone, 13);
  path(pen, line, INK.black, 7);
  const end = line[line.length - 1];
  if (better) {
    const turn = frame.at(better.x, better.z);
    const there = frame.at(better.plan.look?.x ?? better.plan.x, better.plan.look?.z ?? better.plan.z);
    const other = [turn, ...better.steps.filter((s) => frame.ids.includes(s.room)).map((s) => frame.at(s.x, s.z)), there];
    path(pen, other, INK.bone, 12);
    path(pen, other, INK.black, 6, [4, 14]);
    pen.fillStyle = INK.bone;
    pen.strokeStyle = INK.black;
    pen.lineWidth = 6;
    pen.beginPath();
    pen.arc(turn.x, turn.y, 17, 0, 7);
    pen.fill();
    pen.stroke();
    write(pen, '?', turn.x, turn.y + 11, { size: 30, color: INK.black, align: 'center' });
    pen.beginPath();
    pen.arc(there.x, there.y, 13, 0, 7);
    pen.fill();
    pen.stroke();
  }
  if (end) cross(pen, end, 17);
}

export function drawPlaybill(pen, state, account, wide, high) {
  pen.fillStyle = INK.black;
  pen.fillRect(0, 0, wide, high);
  const w = Math.min(wide - 48, 1232);
  const x = (wide - w) / 2;
  pen.fillStyle = INK.bone;
  pen.fillRect(x, 20, w, high - 40);
  pen.fillStyle = INK.red;
  pen.fillRect(x + 12, 32, w - 24, 118);
  write(pen, 'THE UNDERSTUDY TAKES YOUR PART', wide / 2, 126, { size: 104, align: 'center', color: INK.bone, fit: w - 70 });
  const left = x + 34;
  const half = w * 0.46;
  wrap(pen, account.headline, half, 54).forEach((text, i) => write(pen, text, left, 216 + i * 58, { size: 54, color: INK.black, fit: half }));
  const below = 216 + wrap(pen, account.headline, half, 54).length * 58;
  account.lines.forEach((text, i) => write(pen, text, left, below + i * 34, { size: 26, color: i === account.lines.length - 1 ? INK.red : INK.black, fit: half }));
  silhouette(pen, left + half - 92, high - 44, 2.15);
  if (account.better) {
    write(pen, `${account.better.plan.name}, ${Math.round(account.better.plan.metres)} M OFF:`, left, high - 226, { size: 28, color: INK.black, fit: half - 190 });
    write(pen, `${account.better.plan.why}.`, left, high - 194, { size: 28, color: INK.black, fit: half - 190 });
    write(pen, 'GO THERE AND YOU LIVE.', left, high - 162, { size: 28, color: INK.red, fit: half - 190 });
  }
  pen.fillStyle = INK.black;
  pen.fillRect(left, high - 140, 300, 92);
  write(pen, 'RETRY', left + 150, high - 64, { size: 84, align: 'center', color: INK.bone });
  const px = x + w * 0.53;
  const pw = w * 0.47 - 34;
  write(pen, 'YOUR LAST STEPS', px, 204, { size: 38, color: INK.black });
  write(pen, `ACT ${state.act}. ${ACT_NAMES[state.act - 1]}`, px + pw, 204, { size: 28, color: INK.black, align: 'right' });
  drawLastSteps(pen, state, account, px, 226, pw, high - 330);
  const key = high - 62;
  cross(pen, { x: px + 14, y: key - 8 }, 10);
  write(pen, state.ending.hideout ? HIDEOUT[state.ending.hideout].short : 'THE END', px + 38, key + 2, { size: 26, color: INK.red });
  if (account.better) write(pen, '?  THE STEP THAT WAS THE MISTAKE', px + pw, key + 2, { size: 26, color: INK.black, align: 'right', fit: pw - 170 });
}
