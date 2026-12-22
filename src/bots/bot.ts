import { GameState, Player, Action } from '../engine/types';
import { getLegalActions, getScores } from '../engine/game';

export type BotLevel = 'easy' | 'medium' | 'hard';

export function getBotAction(state: GameState, player: Player, level: BotLevel): Action | null {
  const legalActions = getLegalActions(state, player);
  if (legalActions.length === 0) return null;

  if (level === 'easy') {
    // Random legal action
    const randomIndex = Math.floor(Math.random() * legalActions.length);
    return legalActions[randomIndex];
  }

  if (level === 'medium') {
    // Heuristic: prefer larger pieces first
    // Sort actions by the size of the piece being placed (larger first)
    // We can infer piece size from state or shape
    const scored = legalActions.map(action => {
      let score = Math.random(); // tie breaker
      const pieces = action.player === 'light' ? state.lightPieces : state.darkPieces;
      const piece = pieces[action.pieceId];
      if (piece && piece.shape) {
        score += piece.shape.length * 10;
      }
      return { action, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0].action;
  }

  // Hard level: look ahead 1 step or choose move that minimizes remaining score / maximizes opponent restriction
  const scored = legalActions.map(action => {
    let score = Math.random();
    const pieces = action.player === 'light' ? state.lightPieces : state.darkPieces;
    const piece = pieces[action.pieceId];
    if (piece && piece.shape) {
      score += piece.shape.length * 20;
    }
    // Prefer moves closer to center or with higher territory impact
    const distFromCenter = Math.abs(action.x - 4.5) + Math.abs(action.y - 4.5);
    score -= distFromCenter;

    return { action, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].action;
}
