import { describe, it, expect } from 'vitest';
import { createInitialState, getLegalActions, reduce, getScores, isGameOver } from '../src/engine/game';

describe('Cathedral Engine', () => {
  it('initializes game state correctly', () => {
    const state = createInitialState();
    expect(state.phase).toBe('INIT_CATHEDRAL');
    expect(state.currentTurn).toBe('light');
    expect(state.cathedralPlaced).toBe(false);
  });

  it('allows light player to place cathedral first', () => {
    const state = createInitialState();
    const actions = getLegalActions(state, 'light');
    expect(actions.length).toBeGreaterThan(0);

    const firstAction = actions[0];
    const nextState = reduce(state, firstAction);

    expect(nextState.cathedralPlaced).toBe(true);
    expect(nextState.currentTurn).toBe('dark');
    expect(nextState.phase).toBe('PLAYING');
  });

  it('allows dark player to place a piece after cathedral', () => {
    let state = createInitialState();
    const lightActions = getLegalActions(state, 'light');
    state = reduce(state, lightActions[0]);

    const darkActions = getLegalActions(state, 'dark');
    expect(darkActions.length).toBeGreaterThan(0);

    const nextState = reduce(state, darkActions[0]);
    expect(nextState.currentTurn).toBe('light');
    expect(nextState.phase).toBe('PLAYING');
  });

  it('calculates scores correctly', () => {
    const state = createInitialState();
    const scores = getScores(state);
    expect(scores.light).toBeGreaterThan(0);
    expect(scores.dark).toBeGreaterThan(0);
  });
});
