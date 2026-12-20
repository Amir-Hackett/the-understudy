// Keeps a copy of the show once a second for the last half minute, so the end can be looked at again.

const EVERY = 1;
const KEPT = 32;

export function makeMoments() {
  let moments = [];
  return {
    keep(state, dt) {
      if (Math.floor(state.t / EVERY) === Math.floor((state.t - dt) / EVERY)) return;
      const { trail, ...rest } = state; // the trail is long and the end screen has it already
      moments.push({ t: state.t, text: JSON.stringify(rest) });
      if (moments.length > KEPT) moments.shift();
    },
    /** The show as it stood at or just before a time. */
    at(time) {
      const found = moments.filter((m) => m.t <= time).pop();
      return found ? { t: found.t, state: { ...JSON.parse(found.text), trail: [] } } : null;
    },
    clear: () => { moments = []; },
  };
}
