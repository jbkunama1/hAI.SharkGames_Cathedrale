import { GameState } from './types';
import { createInitialState, reduce } from './game';

/** Spielt eine Zugfolge deterministisch vom Startzustand ab. */
export function replay(seed: string, history: GameState['history']): GameState {
  let state = createInitialState(seed);
  for (const action of history) state = reduce(state, action);
  return state;
}

export function canUndo(state: GameState, plies = 1): boolean {
  return state.history.length >= plies;
}

/** Nimmt die letzten `plies` Züge zurück (Rekonstruktion per Replay, daher immer regelkonform). */
export function undoLast(state: GameState, plies = 1): GameState | null {
  if (!canUndo(state, plies)) return null;
  return replay(state.seed, state.history.slice(0, state.history.length - plies));
}
