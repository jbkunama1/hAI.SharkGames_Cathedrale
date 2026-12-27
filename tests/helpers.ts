import { Action, Coord, GameState, Player, Rotation } from '../src/engine/types';
import { createInitialState, isLegalAction, reduce, shapeFor } from '../src/engine/game';
import { rotateShape, ROTATIONS } from '../src/engine/board';

/** Findet die Drehung, mit der die Form exakt den Zielzellen (relativ) entspricht. */
export function rotationFor(shape: Coord[], target: Coord[]): Rotation {
  const norm = (s: Coord[]) => JSON.stringify([...s].sort((a, b) => a[1] - b[1] || a[0] - b[0]));
  for (const r of ROTATIONS) if (norm(rotateShape(shape, r)) === norm(target)) return r;
  throw new Error('keine passende Drehung');
}

export function act(player: Player, pieceId: string, x: number, y: number, rotation: Rotation = 0): Action {
  return { type: 'PLACE_PIECE', player, pieceId, x, y, rotation };
}

/** Setzt ein Gebäude so, dass es genau die absoluten Zellen belegt. */
export function placeAt(state: GameState, pieceId: string, cells: Coord[]): GameState {
  const player = state.currentTurn;
  const shape = shapeFor(state, player, pieceId);
  if (!shape) throw new Error(`Stein ${pieceId} nicht verfügbar`);
  const minX = Math.min(...cells.map(c => c[0]));
  const minY = Math.min(...cells.map(c => c[1]));
  const rel = cells.map(([x, y]) => [x - minX, y - minY] as Coord);
  const action = act(player, pieceId, minX, minY, rotationFor(shape, rel));
  if (!isLegalAction(state, action)) throw new Error(`illegal: ${JSON.stringify(action)}`);
  return reduce(state, action);
}

/** Startzustand mit Kathedrale in der Mitte (Felder (5,3),(4,4),(5,4),(6,4),(5,5),(5,6)). */
export function withCentralCathedral(seed = 't'): GameState {
  return reduce(createInitialState(seed), act('light', 'cathedral', 4, 3, 0));
}
