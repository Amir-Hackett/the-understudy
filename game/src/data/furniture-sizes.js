// How much floor each piece of furniture takes: width, depth and height in metres, before it is turned.
// Anything over 1.2 m hides what stands behind it.

export const SIZES = {
  wardrobe: [1.3, 0.75, 2.15],
  trunk: [1.3, 0.8, 0.95],
  basket: [1.3, 0.9, 1],
  coats: [2.4, 0.7, 1.75],
  drape: [1.3, 0.6, 2.4],
  flat: [2.6, 0.5, 2.6],
  crate: [1.1, 1.1, 1.1],
  table: [1.5, 0.7, 0.78],
  mirror: [1.8, 0.6, 1.75],
  chair: [0.5, 0.5, 0.95],
  sofa: [2.1, 0.9, 0.95],
  desk: [1.8, 0.9, 1.1],
  counter: [4, 0.7, 1.15],
  sheeted: [1, 1, 1.45],
  seats: [6.2, 0.75, 0.95],
  pit: [1.4, 9, 1],
  board: [1.5, 0.4, 2.1],
  lever: [0.4, 0.4, 1.2],
  winch: [1.2, 0.8, 1.2],
  gramophone: [0.7, 0.7, 1.35],
  arbor: [0.7, 0.7, 2.3],
  engine: [3.4, 2.2, 2.4],
  pillar: [0.7, 0.7, 5.5],
  statue: [0.8, 0.8, 2.5],
  post: [0.35, 0.35, 3.5],
  shelf: [2.2, 0.5, 2],
  stove: [0.8, 0.6, 1],
  easel: [1.6, 0.6, 2],
  piano: [1.6, 0.8, 1.3],
  rope: [0.6, 0.6, 1],
};

/** The floor box a placed piece covers, turned by quarter turns. */
export function footprint(piece) {
  const [w, d, h] = SIZES[piece.kind];
  const across = piece.turn % 2 === 0;
  const hw = (across ? w : d) / 2;
  const hd = (across ? d : w) / 2;
  return { x0: piece.x - hw, x1: piece.x + hw, z0: piece.z - hd, z1: piece.z + hd, h };
}
