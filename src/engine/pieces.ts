import { PieceDefinition } from './types';

export const CATHEDRAL_DEFINITION: PieceDefinition = {
  id: 'cathedral',
  name: 'Kathedrale',
  shape: [[0,0], [1,0], [0,1], [1,1]], // 2x2 square (or cross)
  size: 4,
};

export const BASE_PIECES: Omit<PieceDefinition, 'id'>[] = [
  { name: 'Hütte 1', shape: [[0,0]], size: 1 },
  { name: 'Hütte 2', shape: [[0,0], [1,0]], size: 2 },
  { name: 'Laube', shape: [[0,0], [1,0], [2,0]], size: 3 },
  { name: 'Winkel 3', shape: [[0,0], [0,1], [1,0]], size: 3 },
  { name: 'Quadrat', shape: [[0,0], [1,0], [0,1], [1,1]], size: 4 },
  { name: 'Turm', shape: [[0,0], [1,0], [2,0], [3,0]], size: 4 },
  { name: 'Winkel 4', shape: [[0,0], [0,1], [0,2], [1,2]], size: 4 },
  { name: 'Treppe 4', shape: [[0,0], [1,0], [1,1], [2,1]], size: 4 },
  { name: 'T-Stück', shape: [[0,0], [1,0], [2,0], [1,1]], size: 4 },
  { name: 'Langturm', shape: [[0,0], [1,0], [2,0], [3,0], [4,0]], size: 5 },
  { name: 'L-Stück 5', shape: [[0,0], [0,1], [0,2], [0,3], [1,3]], size: 5 },
  { name: 'U-Stück', shape: [[0,0], [2,0], [0,1], [1,1], [2,1]], size: 5 },
  { name: 'Z-Stück 5', shape: [[0,0], [1,0], [1,1], [2,1], [2,2]], size: 5 },
  { name: 'Kreuz 5', shape: [[1,0], [0,1], [1,1], [2,1], [1,2]], size: 5 },
];

export function createPlayerPieces() {
  const pieces: Record<string, { id: string; placed: boolean; shape: [number, number][] }> = {};
  BASE_PIECES.forEach((bp, index) => {
    const id = `piece-${index + 1}`;
    pieces[id] = {
      id,
      placed: false,
      shape: bp.shape,
    };
  });
  return pieces;
}
