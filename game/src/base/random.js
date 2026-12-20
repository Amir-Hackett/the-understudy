// Every chance in the show is drawn from one number kept in the state, so a show can be replayed exactly.

export function chance(state) {
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(state.rng ^ (state.rng >>> 15), 1 | state.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function between(state, low, high) {
  return low + (high - low) * chance(state);
}

export function pick(state, list) {
  return list[Math.floor(chance(state) * list.length)];
}
