// What the Understudy has learned. The first time you do a thing is free; the doing teaches it. Once, and it knows;
// twice, and it is sure. Being wrong makes it doubt, so a thing done on purpose is a lie it can be told.

export const KNOWS = 1;
export const SURE = 2;
const SAME_DEED = 1.5;

export function belief(state, habit) {
  return state.memory[habit]?.belief ?? 0;
}

/** You did this. Returns how well it knew the habit before. */
export function learn(state, habit) {
  const known = state.memory[habit] ?? { belief: 0, times: 0, at: -99, first: null, fooled: 0 };
  const before = known.belief;
  if (state.t - known.at < SAME_DEED) return before;
  known.times += 1;
  known.at = state.t;
  known.first ??= state.t;
  known.belief = Math.min(SURE, known.belief + 1);
  state.memory[habit] = known;
  if (known.belief > before) state.cues.push({ type: 'learned', habit, belief: known.belief });
  return before;
}

/** It acted on a habit and you were not there. */
export function doubt(state, habit) {
  const known = state.memory[habit];
  if (!known || known.belief === 0) return;
  known.belief -= 1;
  known.fooled += 1;
  state.tally.fooled += 1;
  state.cues.push({ type: 'fooled', habit });
}

export function teach(state, habits) {
  for (const habit of habits) state.memory[habit] = { belief: KNOWS, times: 1, at: -99, first: 0, fooled: 0 };
}

/** Everything it believes of one sort ("hide", "door", "stair", "fight"), the surest first. */
export function believed(state, sort, least = KNOWS) {
  return Object.entries(state.memory)
    .filter(([habit, known]) => habit.startsWith(`${sort}:`) && known.belief >= least)
    .sort((a, b) => b[1].belief - a[1].belief || b[1].at - a[1].at)
    .map(([habit]) => habit.slice(sort.length + 1));
}

export const knownCount = (state) => Object.values(state.memory).filter((known) => known.belief > 0).length;
