// The house cut open: every room you have stood in printed pale, the rest still dark, your way through as a line, and in
// red each place the Understudy has learned.
import { CUTAWAY, CUT_HIGH, CUT_WIDE } from '../data/cutaway.js';
import { DOORS } from '../data/doors.js';
import { HIDEOUTS } from '../data/hideouts.js';
import { ROOM } from '../data/rooms.js';
import { ACT_NAMES } from '../data/totals.js';
import { belief, knownCount } from '../hunter/memory.js';
import { drawInside } from './cut-drawings.js';
import { drawBag } from './prompt-book.js';
import { INK, paper, write } from './ink.js';

const SIDE = 300;

function square(id, frame) {
  const [c, r, w, h] = CUTAWAY[id];
  return { x: frame.x + c * frame.kx, y: frame.y + r * frame.ky, w: w * frame.kx, h: h * frame.ky };
}

/** From a spot in one room to a spot in another: along the floor, up or down where the rooms meet, and along again. */
function through(a, b, p, q, frame) {
  const [from, to] = [square(a, frame), square(b, frame)];
  const low = Math.max(from.x, to.x);
  const high = Math.min(from.x + from.w, to.x + to.w);
  const x = high - low > 30 ? Math.max(low + 15, Math.min(high - 15, (p.x + q.x) / 2)) : (low + high) / 2;
  return [{ x, y: p.y }, { x, y: q.y }];
}

/** A spot in a room as a spot in its drawing: across by whichever way the room is longer, near the floor. */
function spot(id, x, z, frame) {
  const room = ROOM[id];
  const s = square(id, frame);
  const long = room.x1 - room.x0 >= room.z1 - room.z0;
  const part = long ? (x - room.x0) / (room.x1 - room.x0) : (z - room.z0) / (room.z1 - room.z0);
  return { x: s.x + s.w * (0.1 + part * 0.8), y: s.y + s.h * 0.82 };
}

function drawRoute(pen, state, frame) {
  const points = [];
  let last = null;
  for (const step of state.trail) {
    const p = spot(step.room, step.x, step.z, frame);
    if (last && last.room !== step.room) points.push(...through(last.room, step.room, last, p, frame));
    else if (last && Math.abs(p.x - last.x) < 9) continue;
    points.push((last = { ...p, room: step.room }));
  }
  for (const [color, width] of [[INK.black, 9], [INK.bone, 4.5]]) {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.lineJoin = 'round';
    pen.beginPath();
    points.forEach((p, i) => (i ? pen.lineTo(p.x, p.y) : pen.moveTo(p.x, p.y)));
    pen.stroke();
  }
}

function eye(pen, x, y, size, sure) {
  pen.fillStyle = INK.red;
  pen.strokeStyle = INK.bone;
  pen.lineWidth = 3;
  pen.beginPath();
  pen.arc(x, y, size, 0, 7);
  pen.fill();
  pen.stroke();
  pen.fillStyle = INK.bone;
  pen.beginPath();
  pen.arc(x, y, size * (sure ? 0.5 : 0.28), 0, 7);
  pen.fill();
}

function drawRooms(pen, state, frame) {
  for (const id of Object.keys(CUTAWAY)) {
    const s = square(id, frame);
    const seen = state.seenRooms.includes(id);
    const places = HIDEOUTS.filter((h) => h.room === id);
    const known = places.some((h) => belief(state, `hide:${h.id}`)) || belief(state, `stair:${id}`);
    pen.fillStyle = seen ? (known ? INK.wine : INK.bone) : '#171412';
    pen.fillRect(s.x, s.y, s.w, s.h);
    drawInside(pen, id, s.x, s.y, s.w, s.h, seen ? (known ? INK.red : '#a59a86') : INK.soot);
    pen.strokeStyle = INK.black;
    pen.lineWidth = 7;
    pen.strokeRect(s.x, s.y, s.w, s.h);
  }
}

/** The front of the house is lower than the stage tower: a pale roof line over the boxes, with a pediment. */
function drawRoof(pen, frame) {
  const right = frame.x + 6.5 * frame.kx;
  const eaves = frame.y + 2.4 * frame.ky;
  pen.fillStyle = INK.bone;
  pen.fillRect(frame.x - 5, frame.y - 5 + 2.4 * frame.ky, CUT_WIDE * frame.kx + 10, (CUT_HIGH - 2.4) * frame.ky + 10);
  pen.fillRect(right - 5, frame.y - 5, (CUT_WIDE - 6.5) * frame.kx + 10, 2.4 * frame.ky + 5);
  pen.beginPath();
  pen.moveTo(frame.x - 5, eaves - 12);
  pen.lineTo(frame.x + (right - frame.x) * 0.5, frame.y + 0.5 * frame.ky);
  pen.lineTo(right - 12, eaves - 12);
  pen.closePath();
  pen.fill();
}

function drawMarks(pen, state, frame) {
  for (const d of DOORS) {
    if (!d.b) continue;
    const now = state.doors[d.id];
    if (!now.locked && !now.bolted && !now.barred && !now.shut && !belief(state, `door:${d.id}`)) continue;
    const [a, b] = [spot(d.a, d.wall === 'x' ? d.at : d.mid, d.wall === 'x' ? d.mid : d.at, frame), square(d.b, frame)];
    const x = Math.max(b.x, Math.min(b.x + b.w, a.x));
    const y = Math.max(b.y + 12, Math.min(b.y + b.h - 12, a.y));
    const shut = now.locked || now.bolted || now.barred || now.shut;
    pen.fillStyle = belief(state, `door:${d.id}`) || now.barred ? INK.red : INK.black;
    pen.fillRect(x - 9, y - 15, 18, 30);
    if (!shut) continue;
    pen.fillStyle = INK.bone;
    pen.fillRect(x - 6, y - 3, 12, 6);
  }
  const eyes = [];
  for (const h of HIDEOUTS) {
    const known = belief(state, `hide:${h.id}`);
    if (!known) continue;
    const p = spot(h.room, h.x, h.z, frame);
    eye(pen, p.x, p.y - 18, known > 1 ? 19 : 15, known > 1);
    eyes.push({ x: p.x, y: p.y - 18 });
  }
  return eyes;
}

function drawSide(pen, state, x, high) {
  paper(pen, x, 24, SIDE, high - 48);
  write(pen, 'TONIGHT', x + 24, 84, { size: 46, color: INK.black });
  ACT_NAMES.forEach((name, i) => {
    const y = 110 + i * 46;
    const done = state.actsDone.some((a) => a.act === i + 1);
    const now = state.act === i + 1 && state.phase === 'play';
    pen.fillStyle = now ? INK.red : done ? INK.black : 'rgba(7,6,6,0.14)';
    pen.fillRect(x + 22, y, SIDE - 44, 40);
    write(pen, `${i + 1}  ${name}`, x + 34, y + 30, { size: 27, color: now || done ? INK.bone : INK.black, fit: SIDE - 110 });
    if (done) write(pen, 'DONE', x + SIDE - 32, y + 29, { size: 20, color: INK.bone, align: 'right' });
  });
  write(pen, 'IT KNOWS', x + 24, 396, { size: 32, color: INK.red });
  write(pen, `${knownCount(state)}`, x + SIDE - 26, 412, { size: 78, color: INK.red, align: 'right' });
  write(pen, `ROOMS SEEN ${state.seenRooms.length} OF ${Object.keys(CUTAWAY).length}`, x + 24, 446, { size: 24, color: INK.black });
  write(pen, `COSTUMES IT WEARS: ${state.hunter.wears.length}`, x + 24, 476, { size: 24, color: INK.black });
  write(pen, 'THE BAG', x + 24, 530, { size: 32, color: INK.black });
  drawBag(pen, state, x + 24, 544, 58);
  write(pen, 'RED: IT KNOWS THIS PLACE', x + 24, high - 48, { size: 22, color: INK.red });
}

export function drawHouseMap(pen, state, wide, high) {
  pen.fillStyle = INK.black;
  pen.fillRect(0, 0, wide, high);
  const frame = { kx: (wide - SIDE - 72) / CUT_WIDE, ky: (high - 138) / CUT_HIGH, x: 24, y: 106 };
  write(pen, 'THE HOUSE, AND WHAT IT KNOWS', 26, 76, { size: 66, color: INK.bone, fit: wide - SIDE - 80 });
  drawRoof(pen, frame);
  drawRooms(pen, state, frame);
  drawRoute(pen, state, frame);
  drawYou(pen, spot(state.player.room, state.player.x, state.player.z, frame), drawMarks(pen, state, frame));
  drawSide(pen, state, wide - SIDE - 24, high);
}

const ASIDE = [0, -64, 64, -110, 110];

/** The first place beside you where the disc covers no eye. */
function clearOf(at, eyes) {
  const x = ASIDE.map((d) => at.x + d).find((x) => eyes.every((e) => Math.hypot(e.x - x, e.y - (at.y - 30)) > 56));
  return x ?? at.x;
}

/** You, in a black disc ringed in bone with YOU on a tag: no shape or colour of it is shared with the red eyes. */
function drawYou(pen, at, eyes) {
  const x = clearOf(at, eyes);
  const y = at.y - 30;
  const r = 30;
  pen.strokeStyle = INK.black;
  pen.lineWidth = 9;
  pen.beginPath();
  pen.moveTo(x, y);
  pen.lineTo(at.x, at.y);
  pen.stroke();
  pen.strokeStyle = INK.bone;
  pen.lineWidth = 4;
  pen.stroke();
  pen.fillStyle = INK.black;
  pen.strokeStyle = INK.bone;
  pen.lineWidth = 5;
  pen.beginPath();
  pen.arc(x, y, r, 0, 7);
  pen.fill();
  pen.stroke();
  pen.fillStyle = INK.bone;
  pen.beginPath();
  pen.arc(x, y - 13, 6.5, 0, 7);
  pen.fill();
  pen.beginPath();
  pen.moveTo(x - 9, y - 5);
  pen.lineTo(x + 9, y - 5);
  pen.lineTo(x + 6, y + 8);
  pen.lineTo(x + 8, y + 22);
  pen.lineTo(x + 3, y + 22);
  pen.lineTo(x, y + 11);
  pen.lineTo(x - 3, y + 22);
  pen.lineTo(x - 8, y + 22);
  pen.lineTo(x - 6, y + 8);
  pen.closePath();
  pen.fill();
  const tag = { w: 66, h: 34 };
  pen.fillStyle = INK.bone;
  pen.fillRect(x - tag.w / 2, y - r - tag.h - 4, tag.w, tag.h);
  pen.strokeStyle = INK.black;
  pen.lineWidth = 3;
  pen.strokeRect(x - tag.w / 2, y - r - tag.h - 4, tag.w, tag.h);
  write(pen, 'YOU', x, y - r - 11, { size: 28, color: INK.black, align: 'center' });
}
