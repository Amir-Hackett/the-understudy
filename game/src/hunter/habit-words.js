// The prompt book's words for each habit: what you do, and what it will do about it.
import { HIDEOUT } from '../data/hideouts.js';
import { DOOR } from '../data/doors.js';
import { ROOM } from '../data/rooms.js';

const FIGHTS = {
  shot: ['A SHOT AT THE BODY', 'IT TURNS ITS SHOULDER', 'IT DOES NOT SLOW'],
  leg: ['A SHOT AT THE LEG', 'IT GUARDS THE LEG', 'IT DOES NOT LIMP'],
  blank: ['A BLANK', 'IT KNOWS THE SOUND', 'IT WALKS TO THE NOISE'],
  flash: ['THE FLASH PAN', 'IT LIFTS A HAND', 'IT SHUTS ITS EYES'],
  hook: ['THE STAGE HOOK', 'IT HOLDS TIGHTER', 'IT WILL NOT LET GO'],
  sandbag: ['THE SANDBAG', 'IT LOOKS UP', 'IT STEPS ASIDE'],
};
const LIGHTS = {
  beam: ['YOUR TORCH BEAM', 'IT FOLLOWS THE LIGHT', 'IT SEES THE BEAM FROM FAR OFF'],
  dark: ['PUTTING OUT THE TORCH', 'IT LISTENS IN THE DARK', 'IT HEARS EVERY STEP'],
};
const SUPPLIES = { live: 'LIVE ROUNDS', battery: 'BATTERIES', bandage: 'BANDAGES', blank: 'BLANKS' };

/** How many habits there are that belong to no room and no door. */
export const HANDS_ON_HABITS = [FIGHTS, LIGHTS, SUPPLIES].reduce((sum, list) => sum + Object.keys(list).length, 0);

const entry = ([name, knows, sure]) => ({ name, knows, sure });

export function wordsFor(habit) {
  const [sort, id] = habit.split(':');
  if (sort === 'hide') return entry([HIDEOUT[id].name, 'IT LOOKS HERE FIRST', 'IT IS SURE YOU ARE HERE']);
  if (sort === 'door') return entry([DOOR[id].name, 'IT GOES ROUND TO MEET YOU', 'IT WAITS BEHIND IT']);
  if (sort === 'stair') return entry([ROOM[id].name, 'IT LISTENS ON THIS STAIR', 'IT WAITS ON THIS STAIR']);
  if (sort === 'fight') return entry(FIGHTS[id]);
  if (sort === 'light') return entry(LIGHTS[id]);
  return entry([`LOOKING FOR ${SUPPLIES[id]}`, 'IT HAS MOVED ONE', 'IT HAS MOVED MORE']);
}

export function saidAloud(habit, belief) {
  const words = wordsFor(habit);
  return `${words.name}: ${belief > 1 ? words.sure : words.knows}`;
}
