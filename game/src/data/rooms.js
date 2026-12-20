// The house: every room as a box in metres. x runs from the street doors to the back of the stage, z across the
// house, y is the floor. A ramp is a stair: its floor climbs along one axis between two points.

const room = (id, name, x0, z0, x1, z1, y, h, floor, more = {}) => ({ id, name, x0, z0, x1, z1, y, h, floor, ...more });

export const ROOMS = [
  room('foyer', 'THE FOYER', 0, 4, 12, 18, 0, 5.6, 'stone'),
  room('cloakroom', 'THE CLOAKROOM', 0, -4, 6, 4, 0, 3.2, 'wood'),
  room('boxoffice', 'THE BOX OFFICE', 6, -4, 12, 4, 0, 3.2, 'wood', { safe: true }),
  room('grandstair', 'THE GRAND STAIR', 0, 18, 12, 22, 0, 8, 'carpet', { ramp: { axis: 'x', from: 3, to: 11, y0: 0, y1: 4 } }),
  room('auditorium', 'THE AUDITORIUM', 12, 0, 32, 18, 0, 11, 'carpet'),
  room('stage', 'THE STAGE', 32, 0, 46, 18, 0, 7.6, 'wood'),
  room('corridor', 'THE DRESSING-ROOM CORRIDOR', 46, -6, 49, 24, 0, 3.4, 'wood'),
  room('scenedock', 'THE SCENE DOCK', 32, 18, 46, 26, 0, 3.8, 'stone'),
  room('proproom', 'THE PROP ROOM', 22, 18, 32, 25, 0, 3.6, 'wood'),
  room('dressing1', 'DRESSING ROOM ONE', 49, -6, 56, 0, 0, 3.2, 'wood'),
  room('dressing2', 'DRESSING ROOM TWO', 49, 0, 56, 6, 0, 3.2, 'wood'),
  room('wardrobe', 'THE WARDROBE STORE', 49, 6, 56, 14, 0, 3.2, 'wood'),
  room('greenroom', 'THE GREEN ROOM', 49, 14, 56, 20, 0, 3.2, 'carpet', { safe: true }),
  room('dressing3', 'THE CHORUS ROOM', 49, 20, 56, 26, 0, 3.2, 'wood'),
  room('backstair', 'THE BACK STAIR', 36, -4, 46, 0, 0, 3.4, 'iron', { ramp: { axis: 'x', from: 45, to: 39, y0: 0, y1: -4 } }),
  room('traproom', 'THE TRAP ROOM', 30, 0, 46, 18, -4, 3.6, 'stone'),
  room('machinery', 'THE MACHINE ROOM', 18, 0, 30, 14, -4, 3.6, 'iron'),
  room('underpass', 'THE UNDERPASS', 12, -4, 30, 0, 0, 3, 'stone', { ramp: { axis: 'x', from: 14, to: 24, y0: 0, y1: -4 } }),
  room('boxcorridor', 'THE CORRIDOR BEHIND THE BOXES', 12, 18, 32, 22, 4, 3, 'carpet'),
  room('flystair', 'THE FLY STAIR', 32, 18, 46, 22, 4, 3.4, 'iron', { ramp: { axis: 'x', from: 33, to: 43, y0: 4, y1: 8 } }),
  room('flyloft', 'THE FLY LOFT', 32, 0, 46, 18, 8, 4.5, 'iron'),
  room('paintroom', 'THE PAINT ROOM', 46, 8, 56, 18, 8, 3.6, 'wood'),
  room('ironstair', 'THE IRON STAIR', 56, -6, 59, 18, 0, 3.4, 'iron', { ramp: { axis: 'z', from: -2, to: 14, y0: 0, y1: 8 } }),
];

export const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
