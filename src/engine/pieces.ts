import { Coord, Player, PlayerPieces } from './types';

export interface PieceKind {
  kind: string;
  shape: Coord[];
  count: number;
  /** Bei Dunkel gespiegelt (Abtei, Akademie). */
  mirroredForDark?: boolean;
}

/** Kathedrale: 6 Felder, neutral. */
export const CATHEDRAL_SHAPE: Coord[] = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]];

/** 14 Gebäude pro Spieler, zusammen 47 Felder. */
export const PIECE_KINDS: PieceKind[] = [
  { kind: 'tavern', shape: [[0, 0]], count: 2 },
  { kind: 'stable', shape: [[0, 0], [0, 1]], count: 2 },
  { kind: 'inn', shape: [[0, 0], [0, 1], [1, 1]], count: 2 },
  { kind: 'bridge', shape: [[0, 0], [0, 1], [0, 2]], count: 1 },
  { kind: 'square', shape: [[0, 0], [1, 0], [0, 1], [1, 1]], count: 1 },
  { kind: 'manor', shape: [[0, 0], [1, 0], [2, 0], [1, 1]], count: 1 },
  { kind: 'abbey', shape: [[0, 0], [0, 1], [1, 1], [1, 2]], count: 1, mirroredForDark: true },
  { kind: 'academy', shape: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], count: 1, mirroredForDark: true },
  { kind: 'infirmary', shape: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], count: 1 },
  { kind: 'castle', shape: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], count: 1 },
  { kind: 'tower', shape: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]], count: 1 },
];

function mirror(shape: Coord[]): Coord[] {
  const maxX = Math.max(...shape.map(([x]) => x));
  return shape.map(([x, y]) => [maxX - x, y] as Coord);
}

export function createPlayerPieces(player: Player): PlayerPieces {
  const pieces: PlayerPieces = {};
  for (const k of PIECE_KINDS) {
    const shape = player === 'dark' && k.mirroredForDark ? mirror(k.shape) : k.shape;
    for (let i = 1; i <= k.count; i++) {
      const id = k.count > 1 ? `${k.kind}-${i}` : k.kind;
      pieces[id] = { id, kind: k.kind, placed: false, shape };
    }
  }
  return pieces;
}
