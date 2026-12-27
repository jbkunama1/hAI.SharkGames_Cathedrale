import { describe, it, expect } from 'vitest';
import { createInitialState, reduce, isGameOver, isLegalAction, getLegalActions, getScores } from '../src/engine/game';
import { getBotAction, evaluate, BotLevel } from '../src/bots/bot';
import { createRng } from '../src/engine/rng';
import { GameState, Player } from '../src/engine/types';

function playGame(seed: string, levels: Record<Player, BotLevel>, timeLimitMs = 1200): GameState {
  let state = createInitialState(seed);
  const rng = createRng(seed);
  for (let ply = 0; ply < 200 && !isGameOver(state); ply++) {
    const player = state.currentTurn;
    const action = getBotAction(state, player, levels[player], { rng, timeLimitMs });
    expect(action).not.toBeNull();
    expect(isLegalAction(state, action!)).toBe(true);
    const next = reduce(state, action!);
    expect(next).not.toBe(state);
    state = next;
  }
  return state;
}

function boardConsistent(s: GameState): boolean {
  const placed = (['light', 'dark'] as const).every(p => {
    const pieces = p === 'light' ? s.lightPieces : s.darkPieces;
    const expected = Object.values(pieces).filter(x => x.placed).reduce((a, x) => a + x.shape.length, 0);
    const actual = s.board.flat().filter(c => c.owner === p).length;
    return expected === actual;
  });
  const cath = s.board.flat().filter(c => c.owner === 'neutral').length;
  return placed && cath === (s.cathedralRemoved ? 0 : 6);
}

describe('Bot-Simulation', () => {
  it('1000 Partien Einfach gegen Einfach ohne illegalen Zug', () => {
    let finished = 0;
    for (let i = 0; i < 1000; i++) {
      const s = playGame(`sim-${i}`, { light: 'easy', dark: 'easy' });
      expect(isGameOver(s)).toBe(true);
      expect(boardConsistent(s)).toBe(true);
      const sc = getScores(s);
      expect(s.winner).toBe(sc.light < sc.dark ? 'light' : sc.dark < sc.light ? 'dark' : 'draw');
      finished++;
    }
    expect(finished).toBe(1000);
  }, 120_000);

  it('Mittel und Schwer spielen vollständige, legale Partien', () => {
    for (let i = 0; i < 3; i++) {
      const s = playGame(`mh-${i}`, { light: 'medium', dark: 'hard' }, 30);
      expect(isGameOver(s)).toBe(true);
      expect(boardConsistent(s)).toBe(true);
    }
  }, 120_000);

  it('Mittel schlägt Einfach deutlich häufiger', () => {
    let wins = 0;
    for (let i = 0; i < 10; i++) if (playGame(`me-${i}`, { light: 'easy', dark: 'medium' }).winner === 'dark') wins++;
    expect(wins).toBeGreaterThanOrEqual(7);
  }, 120_000);

  it('Bots sind mit gleichem Seed reproduzierbar', () => {
    const a = playGame('repro', { light: 'medium', dark: 'easy' });
    const b = playGame('repro', { light: 'medium', dark: 'easy' });
    expect(a.history).toEqual(b.history);
  }, 60_000);

  it('Schwer hält das Zeitlimit ein und kein Zug ohne legale Aktionen', () => {
    let s = createInitialState('t');
    const rng = createRng('t');
    s = reduce(s, getBotAction(s, 'light', 'hard', { rng })!);
    const start = Date.now();
    const a = getBotAction(s, 'dark', 'hard', { rng, timeLimitMs: 300 });
    expect(Date.now() - start).toBeLessThan(1500);
    expect(isLegalAction(s, a!)).toBe(true);
    expect(getBotAction(s, 'light', 'easy', { rng })).toBeNull();
    expect(getLegalActions(s, 'light')).toHaveLength(0);
  });

  it('Bewertung ist nullsummig und erkennt Spielende', () => {
    const s = createInitialState('e');
    expect(evaluate(s, 'light')).toBe(-evaluate(s, 'dark') || 0);
    expect(evaluate({ ...s, phase: 'GAME_OVER', winner: 'light' }, 'light')).toBeGreaterThan(0);
    expect(evaluate({ ...s, phase: 'GAME_OVER', winner: 'light' }, 'dark')).toBeLessThan(0);
    expect(evaluate({ ...s, phase: 'GAME_OVER', winner: 'draw' }, 'dark')).toBe(0);
  });
});
