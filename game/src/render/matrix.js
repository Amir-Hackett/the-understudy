// 4x4 matrices, column by column, for placing things and looking at them. A figure's own space has x forward, y up
// and z to its right hand.

export function multiply(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return out;
}

/** `slide` moves the whole picture sideways, as a view camera does, without turning it. */
export function perspective(fov, aspect, near, distant, slide = 0) {
  const f = 1 / Math.tan(fov / 2);
  const k = 1 / (near - distant);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, -slide, 0,(distant + near) * k, -1, 0, 0, 2 * distant * near * k, 0]);
}

const unit = (v) => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function lookAlong(eye, forward) {
  const f = unit(forward);
  const s = unit(cross(f, [0, 1, 0]));
  const u = cross(s, f);
  return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]);
}

export function place(x, y, z, yaw = 0, sx = 1, sy = sx, sz = sx) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return new Float32Array([c * sx, 0, s * sx, 0, 0, sy, 0, 0, -s * sz, 0, c * sz, 0, x, y, z, 1]);
}

/** Stretches a one-metre upright part between two joints; `front` is the way its face looks. */
export function between(a, b, thick = 1, front = [1, 0, 0]) {
  const along = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const y = unit(along);
  let z = cross(front, y);
  if (Math.hypot(...z) < 1e-4) z = cross([0, 0, 1], y);
  z = unit(z);
  const x = cross(y, z);
  return new Float32Array([x[0] * thick, x[1] * thick, x[2] * thick, 0, along[0], along[1], along[2], 0, z[0] * thick, z[1] * thick, z[2] * thick, 0, a[0], a[1], a[2], 1]);
}

/** A part at a joint, tipped forward and sideways. */
export function tipped(at, pitch = 0, roll = 0, yaw = 0, scale = 1) {
  const [cp, sp, cr, sr] = [Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  const lean = new Float32Array([cp, -sp, 0, 0, sp * cr, cp * cr, sr, 0, -sp * sr, -cp * sr, cr, 0, 0, 0, 0, 1]);
  return multiply(place(at[0], at[1], at[2], yaw, scale), lean);
}

export const pointOf = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
