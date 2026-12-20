// What stands in each room, as it was left. `turn` counts quarter turns; 0 faces +z, 1 faces +x, 2 faces -z, 3 faces -x.

const put = (kind, x, z, turn = 0, more = {}) => ({ kind, x, z, turn, ...more });
const HALF_TURN = 2;

function stalls() {
  const rows = [];
  for (let row = 0; row < 6; row += 1) {
    rows.push(put('seats', 15.4 + row * 1.9, 4.6, 1), put('seats', 15.4 + row * 1.9, 13.4, 1));
  }
  return rows;
}

export const FURNISHINGS = {
  foyer: [
    put('pillar', 4, 8), put('pillar', 4, 14), put('pillar', 8.6, 8), put('pillar', 8.6, 14),
    put('sofa', 6.2, 17.3, HALF_TURN), put('sheeted', 10.9, 16.6), put('sheeted', 1.2, 6),
  ],
  cloakroom: [put('counter', 3.9, 0.4), put('chair', 5.3, -3.3)],
  boxoffice: [put('desk', 7.4, -3.2), put('chair', 7.4, -2), put('stove', 11.3, 2.9, 3), put('sofa', 6.7, 1.6, 1), put('shelf', 9.8, -3.6)],
  grandstair: [],
  auditorium: [...stalls()],
  stage: [put('flat', 40, 4.4, 1), put('flat', 41.4, 13.6, 1)],
  corridor: [put('chair', 46.5, 12.6, 1), put('trunk', 48.4, 13.6, 3), put('chair', 48.6, -0.4, 3)],
  scenedock: [put('crate', 33, 25.1), put('crate', 34.3, 25.2), put('flat', 41, 24), put('sheeted', 44.8, 25)],
  proproom: [put('shelf', 24, 24.6, HALF_TURN), put('shelf', 27.6, 24.6, HALF_TURN), put('table', 26.4, 21.2), put('statue', 31.3, 18.8), put('sheeted', 23, 20.6)],
  dressing1: [put('mirror', 52, -5.6), put('chair', 52, -4.7, HALF_TURN), put('mirror', 54.4, -5.6), put('chair', 54.4, -4.8, 1)],
  dressing2: [put('mirror', 51.4, 5.6, HALF_TURN), put('chair', 51.4, 4.8), put('mirror', 53.6, 5.6, HALF_TURN), put('table', 55.2, 2, 1)],
  wardrobe: [put('coats', 52, 8), put('coats', 52, 10.2), put('coats', 52, 12.2), put('sheeted', 55.2, 13.3)],
  greenroom: [put('sofa', 52.4, 19.3, HALF_TURN), put('stove', 55.4, 15, 3), put('table', 52.4, 17.4), put('piano', 55.4, 18, 3)],
  dressing3: [put('mirror', 51, 25.6, HALF_TURN), put('mirror', 53.2, 25.6, HALF_TURN), put('chair', 51, 24.7), put('chair', 53.2, 24.7), put('coats', 53, 20.6)],
  backstair: [],
  traproom: [put('post', 34, 5), put('post', 34, 13), put('post', 42, 5), put('post', 42, 13), put('engine', 38, 9, 1), put('crate', 45, 1)],
  machinery: [put('engine', 24, 5), put('engine', 24, 10), put('post', 19, 7), put('sheeted', 28.9, 12.9)],
  underpass: [],
  boxcorridor: [put('sofa', 17, 21.4, HALF_TURN), put('sheeted', 30.9, 18.8), put('chair', 13, 18.7)],
  flystair: [],
  flyloft: [put('rope', 33.2, 4), put('rope', 33.2, 12), put('rope', 40, 16.8), put('crate', 45, 2)],
  paintroom: [put('easel', 50, 9), put('easel', 53, 9), put('table', 54.6, 12, 1), put('sheeted', 47, 8.9)],
  ironstair: [],
};
