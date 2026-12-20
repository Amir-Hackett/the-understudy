// What there is in the house tonight, counted from the lists themselves and never typed in.
import { ROOMS } from './rooms.js';
import { HIDEOUTS } from './hideouts.js';
import { COSTUME_KINDS } from './costumes.js';
import { BILLINGS, MEMORIES } from './billings.js';
import { DOORS } from './doors.js';
import { isStair } from '../rooms/floor-height.js';

export const ACT_NAMES = ['OVERTURE', 'THE LIGHTS', 'THE CHANDELIER', 'THE FLIES', 'THE LAST SCENE'];

const FIGHTS = 6;
const LIGHT_HABITS = 2;
const SUPPLY_HABITS = 4;

export const TOTALS = {
  rooms: ROOMS.length,
  hideouts: HIDEOUTS.length,
  costumes: COSTUME_KINDS.length,
  acts: ACT_NAMES.length,
  billings: BILLINGS.length,
  memories: MEMORIES.length,
  shows: ACT_NAMES.length * BILLINGS.length * MEMORIES.length,
  habits: HIDEOUTS.length + DOORS.filter((d) => d.b).length + ROOMS.filter(isStair).length + FIGHTS + LIGHT_HABITS + SUPPLY_HABITS,
};
