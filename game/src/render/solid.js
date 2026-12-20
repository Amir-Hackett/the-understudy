// Flat-faced solids, built by hand: boxes, quads and lofts (a stack of rings). Every face carries its own normal, how
// pale it prints (0 to 1) and how much of it is red.

export class Solid {
  constructor() {
    this.data = [];
  }

  triangle(a, b, c, tone, red = 0) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const size = Math.hypot(...n);
    if (size < 1e-9) return this;
    for (const p of [a, b, c]) this.data.push(p[0], p[1], p[2], n[0] / size, n[1] / size, n[2] / size, tone, red);
    return this;
  }

  /** Corners in order round the face, anticlockwise seen from its front. */
  quad(a, b, c, d, tone, red = 0) {
    return this.triangle(a, b, c, tone, red).triangle(a, c, d, tone, red);
  }

  box(x0, y0, z0, x1, y1, z1, tone, red = 0) {
    const p = (i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0];
    for (const [a, b, c, d] of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 4, 6, 2], [1, 3, 7, 5], [2, 6, 7, 3], [0, 1, 5, 4]]) this.quad(p(a), p(b), p(c), p(d), tone, red);
    return this;
  }

  /** A box by its middle on the floor plan, its foot and its size. */
  block(x, y, z, w, h, d, tone, red = 0) {
    return this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, tone, red);
  }

  /**
   * Rings from bottom to top: { y, rx, rz, x, z }. `folds` pleats the outline, as cloth hangs; `tones` may shade the
   * sides one by one.
   */
  loft(rings, { sides = 8, tone = 0.6, red = 0, folds = 0, depth = 0, closed = true, turn = 0, pale = null } = {}) {
    const point = (ring, i) => {
      const a = (i / sides) * Math.PI * 2 + turn;
      const pleat = folds ? 1 + depth * Math.cos(a * folds) * (ring.fold ?? 1) : 1;
      return [(ring.x ?? 0) + Math.cos(a) * ring.rx * pleat, ring.y, (ring.z ?? 0) + Math.sin(a) * ring.rz * pleat];
    };
    for (let r = 0; r + 1 < rings.length; r += 1) {
      for (let i = 0; i < sides; i += 1) {
        const t = pale ? pale(i, r) : tone;
        this.quad(point(rings[r], i), point(rings[r + 1], i), point(rings[r + 1], i + 1), point(rings[r], i + 1), t, red);
      }
    }
    if (closed) {
      for (const [ring, up] of [[rings[0], false], [rings[rings.length - 1], true]]) {
        const middle = [ring.x ?? 0, ring.y, ring.z ?? 0];
        for (let i = 0; i < sides; i += 1) {
          if (up) this.triangle(middle, point(ring, i + 1), point(ring, i), tone, red);
          else this.triangle(middle, point(ring, i), point(ring, i + 1), tone, red);
        }
      }
    }
    return this;
  }

  /** Copies another solid in, turned by quarter turns and moved. */
  add(other, x, y, z, turn = 0) {
    const c = [1, 0, -1, 0][turn % 4];
    const s = [0, 1, 0, -1][turn % 4];
    const d = other.data;
    for (let i = 0; i < d.length; i += 8) {
      this.data.push(d[i] * c + d[i + 2] * s + x, d[i + 1] + y, -d[i] * s + d[i + 2] * c + z, d[i + 3] * c + d[i + 5] * s, d[i + 4], -d[i + 3] * s + d[i + 5] * c, d[i + 6], d[i + 7]);
    }
    return this;
  }
}
