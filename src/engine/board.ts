import { BoardState, Player } from './types';

export function createEmptyBoard(): BoardState {
  const board: BoardState = [];
  for (let y = 0; y < 10; y++) {
    const row = [];
    for (let x = 0; x < 10; x++) {
      row.push({
        owner: null,
        territoryOwner: null,
        pieceId: null,
      });
    }
    board.push(row);
  }
  return board;
}

export function transformShape(shape: [number, number][], rotation: 0 | 90 | 180 | 270, flip: boolean): [number, number][] {
  let transformed = shape.map(([x, y]) => [x, y] as [number, number]);

  if (flip) {
    transformed = transformed.map(([x, y]) => [-x, y]);
  }

  const rad = (rotation * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));

  transformed = transformed.map(([x, y]) => {
    const rx = x * cos - y * sin;
    const ry = x * sin + y * cos;
    return [rx, ry];
  });

  // Normalize coordinates so min x and min y are 0
  let minX = Infinity;
  let minY = Infinity;
  transformed.forEach(([x, y]) => {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
  });

  return transformed.map(([x, y]) => [x - minX, y - minY]);
}

export function getAbsoluteCoordinates(shape: [number, number][], startX: number, startY: number): [number, number][] {
  return shape.map(([x, y]) => [startX + x, startY + y]);
}
