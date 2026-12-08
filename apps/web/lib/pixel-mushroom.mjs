// Hongo pixel-art propio (no es el sprite de Nintendo). o=contorno r=sombrero w=lunar s=tallo
export const MUSHROOM_ROWS = [
  '....ooooo....',
  '..oorrrrroo..',
  '.orwwrrrwwro.',
  'orrwwrrrrwwro',
  'orrrrrwwrrrro',
  'orrrrrwwrrrro',
  'ooooooooooooo',
  '...ossssso...',
  '...osososo...',
  '...ossssso...',
  '....ooooo....',
];

export const mushroomRects = (rows = MUSHROOM_ROWS) =>
  rows.flatMap((row, y) =>
    [...row].flatMap((kind, x) => (kind === '.' ? [] : [{ x, y, kind }]))
  );
