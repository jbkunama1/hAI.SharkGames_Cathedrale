import { Coord, Rotation } from '../engine/types';
import { rotateShape } from '../engine/board';

/** Zelle der Form, die unter dem Finger/Cursor liegt (nächste zur Mitte). */
export function pivotOf(shape: Coord[]): Coord {
  const w = Math.max(...shape.map(c => c[0]));
  const h = Math.max(...shape.map(c => c[1]));
  let best = shape[0];
  let bestD = Infinity;
  for (const c of shape) {
    const d = (c[0] - w / 2) ** 2 + (c[1] - h / 2) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

/** Ankerposition und belegte Zellen, wenn die Form mit ihrem Pivot auf (cx, cy) liegt. */
export function placementAt(shape: Coord[], rotation: Rotation, cx: number, cy: number) {
  const rotated = rotateShape(shape, rotation);
  const [px, py] = pivotOf(rotated);
  const x = cx - px;
  const y = cy - py;
  return { x, y, rotated, cells: rotated.map(([dx, dy]) => [x + dx, y + dy] as Coord) };
}

export const KIND_EMOJI: Record<string, string> = {
  cathedral: '⛪', tavern: '🍺', stable: '🐴', inn: '🛏️', bridge: '🌉', square: '⛲',
  manor: '🏠', abbey: '🔔', academy: '🎓', infirmary: '⚕️', castle: '🏰', tower: '🗼',
};
