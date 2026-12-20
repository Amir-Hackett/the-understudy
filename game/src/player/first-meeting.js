// The first time in an act that a kind of costume stands in your way, time drags, long enough to read your choices. It
// drags once more the first time the Understudy stands in a doorway behind one and watches what you will do.

const DRAG_SECONDS = 4;
const DRAG = 0.22;
/** In act one the first Gown stands in sight of the door you come in by: the drag waits until it is close. */
const FIRST_ACT_NEAR = 4.2;

export const newMeetings = () => ({ met: {}, until: 0 });

export function meet(meetings, state, ways, now) {
  if (!ways || (state.act === 1 && ways.gap > FIRST_ACT_NEAR)) return;
  const extra = state.extras.find((e) => e.id === ways.extra);
  const watched = state.hunter.mood === 'lookon' && state.hunter.waited > 0.2;
  const key = `${state.act}:${watched ? 'watched' : extra.kind}`;
  if (meetings.met[key]) return;
  meetings.met[key] = true;
  meetings.until = now + DRAG_SECONDS;
}

export const pace = (meetings, now) => (now < meetings.until ? DRAG : 1);
export const meeting = (meetings, now) => now < meetings.until;
