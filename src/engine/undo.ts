import { GameState, Player, Action } from './types';
import { createInitialState } from './game';
import { reduce } from './game';

// Undo history tracking
// Stores enough information to reverse a move

export type UndoEntry = {
  action: Action;
  // Which piece was affected and its previous state
  pieceId: string;
  wasPlaced: boolean; // Was the piece already placed before this action?
};

// Add an undo entry to state (called after a move)
export function pushUndoEntry(state: GameState, action: Action): GameState {
  const pieceId = action.pieceId || 'cathedral';
  const pieces = action.player === 'light' ? state.lightPieces : state.darkPieces;
  const piece = pieces[pieceId];
  const wasPlaced = piece?.placed || false;

  // Create new state with updated history
  const newHistory = [...state.history, action];

  // Return new state - we store the undo info implicitly through the history
  // The actual undo logic will re-compute or use the history
  return {
    ...state,
    history: newHistory,
  };
}

// Undo the last move
export function undoLast(state: GameState): GameState | null {
  if (state.history.length === 0) return null;

  const lastAction = state.history[state.history.length - 1];
  if (!lastAction) return null;

  // Create new history without the last action
  const newHistory = state.history.slice(0, -1);

  // Reconstruct state by reversing the last move
  // 1. Unplace the piece that was just placed
  // 2. Flip the turn back
  // 3. Reset game-over state if needed

  // The last action's player is the one who just moved
  const playerWhoMoved = lastAction.player;
  const targetPieces = playerWhoMoved === 'light' ? state.lightPieces : state.darkPieces;
  
  // Get the piece that was placed in this action
  const pieces = playerWhoMoved === 'light' 
    ? { ...state.lightPieces } 
    : { ...state.darkPieces };
  
  // The piece that was placed
  if (lastAction.pieceId && pieces[lastAction.pieceId]) {
    // Set it back to unplaced, but preserve its shape info
    pieces[lastAction.pieceId] = {
      ...pieces[lastAction.pieceId],
      placed: false,
    };
  }

  // Flip the turn back to the other player
  const newTurn: Player = playerWhoMoved === 'light' ? 'dark' : 'light';

  // Get the other pieces (unchanged)
  const otherPieces = playerWhoMoved === 'light' ? state.darkPieces : state.lightPieces;

  // Rebuild the full pieces object
  const newLightPieces = playerWhoMoved === 'light' ? pieces : { ...state.lightPieces, ...otherPieces };
  const newDarkPieces = playerWhoMoved === 'dark' ? pieces : { ...state.darkPieces, ...otherPieces };

  // Reset winner and phase - these need re-evaluation
  // We'll just reset them and let the UI recompute
  
  return {
    ...state,
    history: newHistory,
    currentTurn: newTurn,
    lightPieces: newLightPieces,
    darkPieces: newDarkPieces,
    winner: null, // Will be re-evaluated if game is over
    phase: 'PLAYING', // Reset to playing - recheck if game over
  };
}

// Can we undo?
export function canUndo(state: GameState): boolean {
  return state.history.length > 0;
}

// Reduce with undo support
// This is the main reducer that also maintains undo history
export function reduceWithHistory(state: GameState, action: Action): GameState {
  // Apply the normal reduce
  const newState = reduce(state, action);
  
  // Push the undo entry
  const updatedState = pushUndoEntry(newState, action);
  
  return updatedState;
}
