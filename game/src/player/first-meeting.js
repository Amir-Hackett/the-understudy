// The first time in an act that a kind of costume stands in your way, time drags, long enough to read your choices.

const DRAG_SECONDS = 2.6;
const DRAG = 0.22;

export const newMeetings = () => ({ met: {}, until: 0 });

export function meet(meetings, state, ways, now) {
  if (!ways || state.act < 2) return;
  const extra = state.extras.find((e) => e.id === ways.extra);
  const key = `${state.act}:${extra.kind}`;
  if (meetings.met[key]) return;
  meetings.met[key] = true;
  meetings.until = now + DRAG_SECONDS;
}

export const pace = (meetings, now) => (now < meetings.until ? DRAG : 1);
export const meeting = (meetings, now) => now < meetings.until;
