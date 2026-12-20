// Every way between two rooms. `wall` is the axis the wall stands across, `at` where it stands, `mid` the middle of
// the opening along it. A bolt is drawn from one room only; a key opens its lock for good.

const door = (id, a, b, wall, at, mid, width, more = {}) => ({ id, a, b, wall, at, mid, width, height: 2.3, ...more });

export const DOORS = [
  door('cloak', 'foyer', 'cloakroom', 'z', 4, 3, 1.4, { name: 'THE CLOAKROOM DOOR' }),
  door('office', 'foyer', 'boxoffice', 'z', 4, 9, 1.2, { name: 'THE BOX OFFICE DOOR' }),
  door('stairfoot', 'foyer', 'grandstair', 'z', 18, 1.6, 2.4, { name: 'THE FOOT OF THE GRAND STAIR', height: 3 }),
  door('house', 'foyer', 'auditorium', 'x', 12, 11, 2.4, { name: 'THE DOORS OF THE HOUSE', key: 'house', height: 2.8 }),
  door('gallery', 'grandstair', 'boxcorridor', 'x', 12, 20, 1.8, { name: 'THE GALLERY GATE', key: 'gallery', y: 4 }),
  door('proscenium', 'auditorium', 'stage', 'x', 32, 9, 11, { name: 'THE FRONT OF THE STAGE', arch: true, height: 6 }),
  door('dock', 'stage', 'scenedock', 'z', 18, 42, 2.4, { name: 'THE DOCK DOORS', height: 3 }),
  door('dockside', 'scenedock', 'corridor', 'x', 46, 22, 1.6, { name: 'THE DOCK SIDE DOOR' }),
  door('props', 'proproom', 'scenedock', 'x', 32, 22, 1.6, { name: 'THE PROP ROOM DOOR' }),
  door('passdoor', 'auditorium', 'proproom', 'z', 18, 27, 1.2, { name: 'THE PASS DOOR', bolt: 'proproom' }),
  door('one', 'corridor', 'dressing1', 'x', 49, -3, 1.2, { name: 'THE DOOR OF DRESSING ROOM ONE' }),
  door('two', 'corridor', 'dressing2', 'x', 49, 3, 1.2, { name: 'THE DOOR OF DRESSING ROOM TWO' }),
  door('store', 'corridor', 'wardrobe', 'x', 49, 10, 1.4, { name: 'THE WARDROBE STORE DOOR' }),
  door('green', 'corridor', 'greenroom', 'x', 49, 17, 1.2, { name: 'THE GREEN ROOM DOOR' }),
  door('three', 'corridor', 'dressing3', 'x', 49, 22, 1.2, { name: 'THE CHORUS ROOM DOOR' }),
  door('wing', 'stage', 'corridor', 'x', 46, 6, 1.8, { name: 'THE STAGE DOOR IN THE WING' }),
  door('stairhead', 'corridor', 'backstair', 'x', 46, -2, 1.6, { name: 'THE HEAD OF THE BACK STAIR' }),
  door('under', 'backstair', 'traproom', 'z', 0, 37.5, 1.6, { name: 'THE TRAP ROOM DOOR', y: -4 }),
  door('engine', 'traproom', 'machinery', 'x', 30, 8, 1.8, { name: 'THE MACHINE ROOM DOOR', y: -4 }),
  door('pipe', 'machinery', 'underpass', 'z', 0, 27, 1.4, { name: 'THE UNDERPASS DOOR', y: -4 }),
  door('hatch', 'underpass', 'boxoffice', 'x', 12, -2, 1.2, { name: 'THE BOX OFFICE HATCH', bolt: 'underpass' }),
  door('shutter', 'boxcorridor', 'flystair', 'x', 32, 20, 1.6, { name: 'THE FLY STAIR SHUTTER', key: 'fly', y: 4 }),
  door('grid', 'flystair', 'flyloft', 'z', 18, 44.4, 1.6, { name: 'THE LOFT DOOR', y: 8 }),
  door('paint', 'flyloft', 'paintroom', 'x', 46, 13, 1.6, { name: 'THE PAINT ROOM DOOR', y: 8 }),
  door('ironhead', 'paintroom', 'ironstair', 'x', 56, 16, 1.4, { name: 'THE HEAD OF THE IRON STAIR', y: 8 }),
  door('ironfoot', 'ironstair', 'dressing1', 'x', 56, -4, 1.2, { name: 'THE FOOT OF THE IRON STAIR', bolt: 'ironstair' }),
  door('street', 'foyer', null, 'x', 0, 11, 2.6, { name: 'THE STREET DOORS', height: 3 }),
];

/** Openings that light and sight cross and feet do not: the boxes look down on the house. */
export const WINDOWS = [
  { id: 'boxes', a: 'auditorium', b: 'boxcorridor', wall: 'z', at: 18, mid: 22, width: 9, y: 5, height: 1.5 },
];

export const DOOR = Object.fromEntries(DOORS.map((d) => [d.id, d]));
export const otherSide = (d, room) => (d.a === room ? d.b : d.a);
