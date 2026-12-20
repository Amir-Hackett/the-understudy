// Small sums on numbers, angles and distances. A yaw of 0 looks along +x; PI/2 looks along +z.

export const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const yawTo = (from, to) => Math.atan2(to.z - from.z, to.x - from.x);

/** Seconds as a stage manager writes them: 2:07. */
export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export function turnGap(from, to) {
  let gap = (to - from) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return gap;
}

export function turnToward(from, to, most) {
  return from + clamp(turnGap(from, to), -most, most);
}
