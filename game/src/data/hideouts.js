// Every place a person can hide, the piece of furniture it is, and the words the prompt book uses for it.

const hide = (id, room, kind, x, z, turn, name, short) => ({ id, room, kind, x, z, turn, name, short });

export const HIDEOUTS = [
  hide('coats', 'cloakroom', 'coats', 0.45, 1.5, 1,'THE FORGOTTEN COATS', 'COATS'),
  hide('booth', 'foyer', 'drape', 11.5, 7, 3, 'THE FOYER DRAPE', 'DRAPE'),
  hide('pitrail', 'auditorium', 'drape', 31.4, 1.2, 3, 'THE HOUSE CURTAIN', 'CURTAIN'),
  hide('linen', 'corridor', 'wardrobe', 48.5, 6.6, 3, 'THE CORRIDOR WARDROBE', 'WARDROBE'),
  hide('flats', 'scenedock', 'flat', 37, 25.4, 2, 'THE PAINTED FOREST', 'FOREST'),
  hide('chest', 'proproom', 'trunk', 30.6, 24.4, 2, 'THE PROP CHEST', 'CHEST'),
  hide('robe1', 'dressing1', 'wardrobe', 50.6, -0.5, 2, 'THE WARDROBE IN ROOM ONE', 'WARDROBE'),
  hide('trunk2', 'dressing2', 'trunk', 52.6, 0.6, 0, 'THE TRUNK IN ROOM TWO', 'TRUNK'),
  hide('basket', 'wardrobe', 'basket', 55.3, 7.2, 3, 'THE LAUNDRY BASKET', 'BASKET'),
  hide('screen', 'dressing3', 'drape', 55.6, 23, 3, 'THE CHORUS CURTAIN', 'CURTAIN'),
  hide('crates', 'traproom', 'basket', 31, 16.8, 0, 'THE TRAP ROOM BASKET', 'BASKET'),
  hide('locker', 'machinery', 'wardrobe', 18.6, 12.4, 1, 'THE ENGINEER\'S LOCKER', 'LOCKER'),
  hide('boxdrape', 'boxcorridor', 'drape', 26, 21.6, 2, 'THE CURTAIN OF BOX FIVE', 'CURTAIN'),
  hide('sacks', 'flyloft', 'basket', 33, 16.4, 1, 'THE SANDBAG BIN', 'BIN'),
  hide('canvas', 'paintroom', 'flat', 49.6, 17.5, 2, 'THE ROLLED SKY', 'SKY'),
  hide('markleft', 'stage', 'wardrobe', 36, 0.6, 0, 'THE WARDROBE ON THE STAGE', 'WARDROBE'),
  hide('marktrap', 'stage', 'trunk', 40, 9, 3, 'THE TRUNK ON THE TRAP', 'TRUNK'),
  hide('markright', 'stage', 'drape', 35.2, 17.5, 2, 'THE THRONE CURTAIN', 'THRONE'),
];

export const HIDEOUT = Object.fromEntries(HIDEOUTS.map((h) => [h.id, h]));

const FACING = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** Where a body stands to open it. */
export function frontOf(place, gap = 0.95) {
  const [x, z] = FACING[place.turn];
  return { x: place.x + x * gap, z: place.z + z * gap, yaw: Math.atan2(-z, -x) };
}
