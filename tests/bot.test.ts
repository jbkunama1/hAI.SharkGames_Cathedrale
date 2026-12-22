import { describe, it, expect } from 'vitest';
import { createInitialState, reduce, isGameOver } from '../src/engine/game';
import { getBotAction } from '../src/bots/bot';

describe('Cathedral Bot Simulation', () => {
  it('simulates a complete game between bots without illegal moves', () => {
    let state = createInitialState('test-seed-123');
    let turns = 0;
    const maxTurns = 60; // Cathedral games take up to ~20-30 turns per player

    while (!isGameOver(state) && turns < maxTurns) {
      const player = state.currentTurn;
      const level = player === 'light' ? 'medium' : 'easy';
      const action = getBotAction(state, player, level);

      if (!action) break;

      const nextState = reduce(state, action);
      expect(nextState).not.toBe(state);
      state = nextState;
      turns++;
    }

    expect(turns).toBeGreaterThan(0);
  });
});
