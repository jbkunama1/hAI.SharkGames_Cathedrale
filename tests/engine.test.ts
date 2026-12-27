import { describe, it, expect } from 'vitest';
import {
  createInitialState, reduce, getLegalActions, isLegalAction, getScores, getTerritory,
  isGameOver, hasAnyLegalAction, canPlaceShape, opponent, shapeFor,
} from '../src/engine/game';
import { createPlayerPieces, CATHEDRAL_SHAPE, PIECE_KINDS } from '../src/engine/pieces';
import { rotateShape, uniqueOrientations, coordLabel, createEmptyBoard } from '../src/engine/board';
import { createRng, hashSeed, randomSeed } from '../src/engine/rng';
import { replay, undoLast, canUndo } from '../src/engine/undo';
import { GameState } from '../src/engine/types';
import { act, placeAt, withCentralCathedral } from './helpers';

describe('Material', () => {
  it('14 Gebäude mit 47 Feldern pro Spieler, Kathedrale mit 6 Feldern', () => {
    for (const p of ['light', 'dark'] as const) {
      const pieces = Object.values(createPlayerPieces(p));
      expect(pieces).toHaveLength(14);
      expect(pieces.reduce((a, x) => a + x.shape.length, 0)).toBe(47);
    }
    expect(CATHEDRAL_SHAPE).toHaveLength(6);
    expect(PIECE_KINDS.reduce((a, k) => a + k.count, 0)).toBe(14);
  });

  it('Abtei und Akademie sind bei Dunkel gespiegelt', () => {
    const l = createPlayerPieces('light');
    const d = createPlayerPieces('dark');
    for (const k of ['abbey', 'academy']) {
      const rotsL = uniqueOrientations(l[k].shape).map(o => JSON.stringify(o.shape));
      const rotsD = uniqueOrientations(d[k].shape).map(o => JSON.stringify(o.shape));
      expect(rotsL.some(s => rotsD.includes(s))).toBe(false);
    }
  });

  it('Drehung normalisiert und erkennt Symmetrien', () => {
    expect(uniqueOrientations([[0, 0], [1, 0], [0, 1], [1, 1]])).toHaveLength(1);
    expect(uniqueOrientations([[0, 0], [0, 1]])).toHaveLength(2);
    expect(uniqueOrientations(CATHEDRAL_SHAPE)).toHaveLength(4);
    expect(rotateShape([[0, 0], [1, 0]], 90)).toEqual([[0, 0], [0, 1]]);
    expect(coordLabel(2, 3)).toBe('C4');
    expect(opponent('light')).toBe('dark');
  });
});

describe('Spielablauf', () => {
  it('Licht setzt zuerst die Kathedrale, danach beginnt Dunkel', () => {
    const s0 = createInitialState('a');
    expect(s0.phase).toBe('INIT_CATHEDRAL');
    expect(getLegalActions(s0, 'dark')).toHaveLength(0);
    expect(getLegalActions(s0, 'light').every(a => a.pieceId === 'cathedral')).toBe(true);
    expect(isLegalAction(s0, act('light', 'tavern-1', 0, 0))).toBe(false);
    const s1 = withCentralCathedral();
    expect(s1.phase).toBe('PLAYING');
    expect(s1.currentTurn).toBe('dark');
    expect(s1.board[4][5].owner).toBe('neutral');
    expect(s1.movesMade).toEqual({ light: 0, dark: 0 });
    expect(shapeFor(s1, 'light', 'cathedral')).toBeNull();
  });

  it('lehnt illegale Züge ab und gibt denselben Zustand zurück', () => {
    const s = withCentralCathedral();
    expect(reduce(s, act('light', 'tavern-1', 0, 0))).toBe(s); // nicht am Zug
    expect(reduce(s, act('dark', 'tavern-1', 5, 4))).toBe(s); // belegt
    expect(reduce(s, act('dark', 'bridge', 0, 8, 0))).toBe(s); // außerhalb
    expect(reduce(s, act('dark', 'nope', 0, 0))).toBe(s);
    expect(reduce(s, { ...act('dark', 'tavern-1', 0, 0), rotation: 45 as never })).toBe(s);
    const s2 = reduce(s, act('dark', 'tavern-1', 0, 0));
    expect(reduce(s2, act('light', 'tavern-1', 0, 0))).toBe(s2);
    expect(isLegalAction(s2, act('dark', 'tavern-1', 1, 1))).toBe(false); // schon gesetzt/nicht dran
  });

  it('getLegalActions liefert nur legale, eindeutige Züge', () => {
    const s = withCentralCathedral();
    const actions = getLegalActions(s, 'dark');
    const keys = new Set(actions.map(a => `${a.pieceId}|${a.x}|${a.y}|${a.rotation}`));
    expect(keys.size).toBe(actions.length);
    expect(actions.every(a => isLegalAction(s, a))).toBe(true);
    // Gleiche Gebäudetypen werden nur einmal angeboten.
    expect(actions.some(a => a.pieceId === 'tavern-2')).toBe(false);
  });

  it('erster Zug beansprucht kein Gebiet, spätere schon', () => {
    let s = withCentralCathedral();
    s = placeAt(s, 'inn-1', [[1, 0], [0, 1], [1, 1]]); // Dunkel, Ecke (0,0) wäre umschlossen
    expect(s.board[0][0].territoryOwner).toBeNull();
    s = placeAt(s, 'tavern-1', [[9, 9]]); // Licht, erster Zug
    s = placeAt(s, 'inn-2', [[8, 0], [9, 1], [8, 1]]); // Dunkel, zweiter Zug: Ecke (9,0)
    expect(s.board[0][9].territoryOwner).toBe('dark');
    expect(s.log.at(-1)!.claimed).toBe(1);
    expect(getTerritory(s).dark).toBe(1);
    // Licht darf nicht in dunkles Gebiet, Dunkel schon.
    expect(isLegalAction(s, act('light', 'tavern-2', 9, 0))).toBe(false);
    expect(canPlaceShape(s.board, [[0, 0]], 9, 0, 'dark')).toBe(true);
  });

  it('Diagonaler Eckkontakt schließt kein Gebiet ab', () => {
    let s = withCentralCathedral();
    s = placeAt(s, 'tavern-1', [[9, 9]]);
    s = placeAt(s, 'tavern-1', [[1, 0]]);
    s = placeAt(s, 'tavern-2', [[9, 7]]);
    s = placeAt(s, 'tavern-2', [[0, 1]]); // (1,0) und (0,1) berühren sich nur an der Ecke
    expect(s.board[0][0].territoryOwner).toBeNull();
  });

  it('fängt genau ein gegnerisches Gebäude und gibt es zurück', () => {
    let s = withCentralCathedral();
    s = placeAt(s, 'tavern-1', [[0, 0]]); // Dunkel
    s = placeAt(s, 'tavern-1', [[9, 9]]); // Licht
    s = placeAt(s, 'tavern-2', [[9, 0]]); // Dunkel
    s = placeAt(s, 'inn-1', [[1, 0], [0, 1], [1, 1]]); // Licht umschließt (0,0)
    expect(s.board[0][0]).toEqual({ owner: null, pieceId: null, territoryOwner: 'light' });
    expect(s.darkPieces['tavern-1'].placed).toBe(false);
    expect(s.log.at(-1)!.captured).toEqual(['tavern']);
    expect(getScores(s).dark).toBe(46);
  });

  it('zwei eingeschlossene Gebäude werden nicht gefangen', () => {
    let s = withCentralCathedral();
    s = placeAt(s, 'tavern-1', [[0, 0]]);
    s = placeAt(s, 'tavern-1', [[9, 9]]);
    s = placeAt(s, 'tavern-2', [[1, 0]]);
    s = placeAt(s, 'tavern-2', [[2, 0]]);
    s = placeAt(s, 'stable-1', [[9, 0], [9, 1]]);
    s = placeAt(s, 'bridge', [[0, 1], [1, 1], [2, 1]]);
    expect(s.board[0][0].owner).toBe('dark');
    expect(s.board[0][1].owner).toBe('dark');
    expect(s.board[0][0].territoryOwner).toBeNull();
    expect(s.log.at(-1)!.captured).toEqual([]);
  });

  it('Kathedrale zählt nicht als Wand und wird beim Fangen dauerhaft entfernt', () => {
    let s = reduce(createInitialState('c'), act('light', 'cathedral', 0, 0, 0)); // (1,0),(0,1),(1,1),(2,1),(1,2),(1,3)
    s = placeAt(s, 'tavern-1', [[9, 9]]); // Dunkel
    // Licht baut eine Mauer x=3 (y=0..4) und y=4 (x=0..2) um die Kathedrale.
    s = placeAt(s, 'tower', [[9, 0], [9, 1], [8, 1], [8, 2], [7, 2]]); // erster Zug weit weg
    s = placeAt(s, 'tavern-2', [[9, 7]]);
    s = placeAt(s, 'bridge', [[3, 0], [3, 1], [3, 2]]);
    s = placeAt(s, 'stable-1', [[9, 5], [9, 4]]);
    expect(s.cathedralRemoved).toBe(false); // noch offen
    s = placeAt(s, 'stable-1', [[3, 3], [3, 4]]);
    s = placeAt(s, 'stable-2', [[7, 9], [6, 9]]);
    s = placeAt(s, 'stable-2', [[0, 4], [1, 4]]);
    s = placeAt(s, 'inn-1', [[7, 7], [6, 7], [6, 6]]);
    s = placeAt(s, 'tavern-1', [[2, 4]]);
    expect(s.cathedralRemoved).toBe(true);
    expect(s.log.at(-1)!.captured).toEqual(['cathedral']);
    expect(s.board[1][1]).toEqual({ owner: null, pieceId: null, territoryOwner: 'light' });
    expect(isLegalAction(s, act('dark', 'tavern-2', 0, 0))).toBe(false);
  });
});

function crafted(fill: (x: number, y: number) => GameState['board'][0][0]): GameState {
  const s = withCentralCathedral();
  const board = createEmptyBoard().map((row, y) => row.map((_, x) => fill(x, y)));
  return { ...s, board, currentTurn: 'light', movesMade: { light: 3, dark: 3 } };
}

describe('Aussetzen und Spielende', () => {
  it('wer nicht legen kann, setzt aus', () => {
    const s = crafted(() => ({ owner: null, pieceId: null, territoryOwner: 'light' }));
    expect(hasAnyLegalAction(s, 'dark')).toBe(false);
    const n = reduce(s, act('light', 'tavern-1', 0, 0));
    expect(n.currentTurn).toBe('light');
    expect(n.log.at(-1)!.passed).toBe('dark');
  });

  it('endet, wenn niemand mehr legen kann; weniger Restfelder gewinnen', () => {
    const s = crafted((x, y) => (x === 0 && y === 0
      ? { owner: null, pieceId: null, territoryOwner: null }
      : { owner: 'dark', pieceId: `f${x}-${y}`, territoryOwner: null }));
    const n = reduce(s, act('light', 'tavern-1', 0, 0));
    expect(isGameOver(n)).toBe(true);
    expect(n.winner).toBe('light');
    expect(getLegalActions(n, n.currentTurn)).toHaveLength(0);
    expect(reduce(n, act('dark', 'tavern-1', 0, 0))).toBe(n);
  });

  it('Gleichstand ergibt Unentschieden', () => {
    const s = crafted((x, y) => (x === 0 && y === 0
      ? { owner: null, pieceId: null, territoryOwner: null }
      : { owner: 'dark', pieceId: `f${x}-${y}`, territoryOwner: null }));
    const dark = { ...s.darkPieces };
    dark['tavern-1'] = { ...dark['tavern-1'], placed: true };
    const n = reduce({ ...s, darkPieces: dark }, act('light', 'tavern-1', 0, 0));
    expect(n.winner).toBe('draw');
  });
});

describe('Determinismus, Undo, RNG', () => {
  it('Replay ergibt identischen Zustand', () => {
    let s = withCentralCathedral('r');
    s = placeAt(s, 'tavern-1', [[0, 0]]);
    s = placeAt(s, 'tavern-1', [[9, 9]]);
    expect(replay('r', s.history)).toEqual(s);
  });

  it('Undo nimmt Züge regelkonform zurück', () => {
    let s = withCentralCathedral('u');
    const before = s;
    s = placeAt(s, 'tavern-1', [[0, 0]]);
    expect(canUndo(s)).toBe(true);
    expect(undoLast(s)).toEqual(before);
    expect(undoLast(createInitialState('u'))).toBeNull();
    expect(undoLast(s, 2)!.phase).toBe('INIT_CATHEDRAL');
  });

  it('RNG ist seedbar und reproduzierbar', () => {
    const a = createRng('x');
    const b = createRng('x');
    const seqA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(seqA);
    expect(seqA.every(v => v >= 0 && v < 1)).toBe(true);
    expect(hashSeed('x')).not.toBe(hashSeed('y'));
    expect(randomSeed()).toMatch(/^[a-z0-9]+$/);
  });
});
