import { BOARD_SIZE, BoardState, Coord, Rotation } from './types';

export const ROTATIONS: Rotation[] = [0, 90, 180, 270];

export function createEmptyBoard(): BoardState {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ owner: null, territoryOwner: null, pieceId: null })),
  );
}

/** Dreht eine Form (im Uhrzeigersinn) und normalisiert sie auf (0,0). Spiegeln ist nicht erlaubt. */
export function rotateShape(shape: Coord[], rotation: Rotation): Coord[] {
  let pts = shape.map(([x, y]) => [x, y] as Coord);
  for (let r = 0; r < rotation; r += 90) pts = pts.map(([x, y]) => [-y, x] as Coord);
  const minX = Math.min(...pts.map(([x]) => x));
  const minY = Math.min(...pts.map(([, y]) => y));
  return pts.map(([x, y]) => [x - minX, y - minY] as Coord).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

const orientationCache = new Map<string, { rotation: Rotation; shape: Coord[] }[]>();

/** Alle unterschiedlichen Ausrichtungen einer Form (Duplikate durch Symmetrie entfernt). */
export function uniqueOrientations(shape: Coord[]): { rotation: Rotation; shape: Coord[] }[] {
  const key = JSON.stringify(shape);
  const cached = orientationCache.get(key);
  if (cached) return cached;
  const seen = new Set<string>();
  const result: { rotation: Rotation; shape: Coord[] }[] = [];
  for (const rotation of ROTATIONS) {
    const s = rotateShape(shape, rotation);
    const k = JSON.stringify(s);
    if (!seen.has(k)) {
      seen.add(k);
      result.push({ rotation, shape: s });
    }
  }
  orientationCache.set(key, result);
  return result;
}

export function cloneBoard(board: BoardState): BoardState {
  return board.map(row => row.map(cell => ({ ...cell })));
}

/** Spaltenbuchstabe + Zeilennummer, z. B. "C4". */
export function coordLabel(x: number, y: number): string {
  return `${String.fromCharCode(65 + x)}${y + 1}`;
}
