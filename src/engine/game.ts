import { Action, BOARD_SIZE, BoardState, Coord, GameState, LogEntry, Player, PlayerPieces } from './types';
import { cloneBoard, createEmptyBoard, rotateShape, uniqueOrientations } from './board';
import { CATHEDRAL_SHAPE, createPlayerPieces } from './pieces';

export const CATHEDRAL_ID = 'cathedral';

export function opponent(p: Player): Player {
  return p === 'light' ? 'dark' : 'light';
}

export function createInitialState(seed = 'default-seed'): GameState {
  return {
    board: createEmptyBoard(),
    currentTurn: 'light',
    phase: 'INIT_CATHEDRAL',
    lightPieces: createPlayerPieces('light'),
    darkPieces: createPlayerPieces('dark'),
    cathedralPlaced: false,
    cathedralRemoved: false,
    movesMade: { light: 0, dark: 0 },
    winner: null,
    history: [],
    log: [],
    seed,
  };
}

export function piecesOf(state: GameState, p: Player): PlayerPieces {
  return p === 'light' ? state.lightPieces : state.darkPieces;
}

/** Form, die der Spieler in dieser Phase für pieceId setzen würde (oder null). */
export function shapeFor(state: GameState, player: Player, pieceId: string): Coord[] | null {
  if (state.phase === 'INIT_CATHEDRAL') return pieceId === CATHEDRAL_ID && player === 'light' ? CATHEDRAL_SHAPE : null;
  const piece = piecesOf(state, player)[pieceId];
  return piece && !piece.placed ? piece.shape : null;
}

/** Passt die (bereits gedrehte) Form an Position x,y? Eigenes Gebiet ist bebaubar, fremdes nicht. */
export function canPlaceShape(board: BoardState, shape: Coord[], x: number, y: number, builder: Player | 'neutral'): boolean {
  for (const [dx, dy] of shape) {
    const cx = x + dx;
    const cy = y + dy;
    if (cx < 0 || cy < 0 || cx >= BOARD_SIZE || cy >= BOARD_SIZE) return false;
    const cell = board[cy][cx];
    if (cell.owner !== null) return false;
    if (cell.territoryOwner !== null && cell.territoryOwner !== builder) return false;
  }
  return true;
}

function candidates(state: GameState, player: Player): { pieceId: string; shape: Coord[] }[] {
  if (state.phase === 'GAME_OVER') return [];
  if (state.phase === 'INIT_CATHEDRAL') return player === 'light' ? [{ pieceId: CATHEDRAL_ID, shape: CATHEDRAL_SHAPE }] : [];
  // Gleiche Gebäudetypen nur einmal prüfen (z. B. zwei Tavernen).
  const seen = new Set<string>();
  const out: { pieceId: string; shape: Coord[] }[] = [];
  for (const p of Object.values(piecesOf(state, player))) {
    if (p.placed || seen.has(p.kind)) continue;
    seen.add(p.kind);
    out.push({ pieceId: p.id, shape: p.shape });
  }
  return out;
}

function builderOf(state: GameState, player: Player): Player | 'neutral' {
  return state.phase === 'INIT_CATHEDRAL' ? 'neutral' : player;
}

/** Alle legalen Züge des Spielers, der am Zug ist (ohne symmetrische Duplikate). */
export function getLegalActions(state: GameState, player: Player): Action[] {
  if (state.currentTurn !== player) return [];
  const actions: Action[] = [];
  const builder = builderOf(state, player);
  for (const { pieceId, shape } of candidates(state, player)) {
    for (const o of uniqueOrientations(shape)) {
      for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
          if (canPlaceShape(state.board, o.shape, x, y, builder)) {
            actions.push({ type: 'PLACE_PIECE', player, pieceId, x, y, rotation: o.rotation });
          }
        }
      }
    }
  }
  return actions;
}

/** Hat der Spieler (unabhängig davon, wer am Zug ist) noch einen legalen Zug? */
export function hasAnyLegalAction(state: GameState, player: Player): boolean {
  const builder = builderOf(state, player);
  for (const { shape } of candidates(state, player)) {
    for (const o of uniqueOrientations(shape)) {
      for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
          if (canPlaceShape(state.board, o.shape, x, y, builder)) return true;
        }
      }
    }
  }
  return false;
}

export function isLegalAction(state: GameState, action: Action): boolean {
  if (action.type !== 'PLACE_PIECE' || state.phase === 'GAME_OVER') return false;
  if (action.player !== state.currentTurn) return false;
  if (![0, 90, 180, 270].includes(action.rotation)) return false;
  const shape = shapeFor(state, action.player, action.pieceId);
  if (!shape) return false;
  return canPlaceShape(state.board, rotateShape(shape, action.rotation), action.x, action.y, builderOf(state, action.player));
}

const NEIGHBORS_8: Coord[] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

interface Region {
  cells: Coord[];
  foreign: Set<string>;
  key: string;
}

/** Bereiche, die durch Gebäude von `player` (und die Stadtmauer) getrennt sind. Diagonale Lücken verbinden. */
function regions(board: BoardState, player: Player): Region[] {
  const seen: boolean[][] = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(false));
  const out: Region[] = [];
  for (let sy = 0; sy < BOARD_SIZE; sy++) {
    for (let sx = 0; sx < BOARD_SIZE; sx++) {
      if (seen[sy][sx] || board[sy][sx].owner === player) continue;
      const cells: Coord[] = [];
      const foreign = new Set<string>();
      const stack: Coord[] = [[sx, sy]];
      seen[sy][sx] = true;
      while (stack.length) {
        const [cx, cy] = stack.pop()!;
        cells.push([cx, cy]);
        const cell = board[cy][cx];
        if (cell.owner !== null && cell.pieceId) foreign.add(cell.pieceId);
        for (const [dx, dy] of NEIGHBORS_8) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= BOARD_SIZE || ny >= BOARD_SIZE || seen[ny][nx]) continue;
          if (board[ny][nx].owner === player) continue;
          seen[ny][nx] = true;
          stack.push([nx, ny]);
        }
      }
      const key = cells.map(([x, y]) => y * BOARD_SIZE + x).sort((a, b) => a - b).join(',');
      out.push({ cells, foreign, key });
    }
  }
  return out;
}

/**
 * Nach einem Zug von `player`: Jeder durch diesen Zug neu abgetrennte Bereich mit höchstens einem
 * fremden Gebäude (Gegner oder Kathedrale) wird sein Gebiet; dieses eine Gebäude wird entfernt.
 * Bereiche, die schon vor dem Zug genauso abgetrennt waren, zählen nicht (z. B. nach dem Erstzug).
 */
function processEnclosures(
  before: BoardState,
  board: BoardState,
  player: Player,
  opp: PlayerPieces,
): { captured: string[]; claimed: number; cathedralRemoved: boolean } {
  const existing = new Set(regions(before, player).map(r => r.key));
  const captured: string[] = [];
  let claimed = 0;
  let cathedralRemoved = false;
  for (const region of regions(board, player)) {
    if (existing.has(region.key) || region.foreign.size > 1) continue;
    const victim = region.foreign.size === 1 ? [...region.foreign][0] : null;
    for (const [cx, cy] of region.cells) {
      const cell = board[cy][cx];
      if (cell.territoryOwner !== player) claimed++;
      cell.owner = null;
      cell.pieceId = null;
      cell.territoryOwner = player;
    }
    if (victim === CATHEDRAL_ID) {
      cathedralRemoved = true;
      captured.push(CATHEDRAL_ID);
    } else if (victim && opp[victim]) {
      opp[victim] = { ...opp[victim], placed: false };
      captured.push(opp[victim].kind);
    }
  }
  return { captured, claimed, cathedralRemoved };
}

/** Reiner Reducer: liefert bei illegalen Aktionen den unveränderten Zustand zurück. */
export function reduce(state: GameState, action: Action): GameState {
  if (!isLegalAction(state, action)) return state;
  const board = cloneBoard(state.board);
  const player = action.player;
  const shape = rotateShape(shapeFor(state, player, action.pieceId)!, action.rotation);
  const lightPieces = { ...state.lightPieces };
  const darkPieces = { ...state.darkPieces };
  const own = player === 'light' ? lightPieces : darkPieces;
  const opp = player === 'light' ? darkPieces : lightPieces;
  const isCathedral = state.phase === 'INIT_CATHEDRAL';

  for (const [dx, dy] of shape) {
    board[action.y + dy][action.x + dx] = {
      owner: isCathedral ? 'neutral' : player,
      territoryOwner: null,
      pieceId: action.pieceId,
    };
  }

  const movesMade = { ...state.movesMade };
  let captured: string[] = [];
  let claimed = 0;
  let cathedralRemoved = state.cathedralRemoved;

  if (!isCathedral) {
    own[action.pieceId] = { ...own[action.pieceId], placed: true };
    // Mit dem jeweils ersten eigenen Zug darf kein Gebiet beansprucht werden.
    if (movesMade[player] > 0) {
      const r = processEnclosures(state.board, board, player, opp);
      captured = r.captured;
      claimed = r.claimed;
      cathedralRemoved = cathedralRemoved || r.cathedralRemoved;
    }
    movesMade[player]++;
  }

  const next: GameState = {
    ...state,
    board,
    lightPieces,
    darkPieces,
    phase: 'PLAYING',
    cathedralPlaced: true,
    cathedralRemoved,
    movesMade,
    history: [...state.history, action],
  };

  // Nach der Kathedrale beginnt Dunkel. Kann ein Spieler nicht legen, setzt er aus.
  const other: Player = isCathedral ? 'dark' : opponent(player);
  let passed: Player | null = null;
  if (hasAnyLegalAction(next, other)) {
    next.currentTurn = other;
  } else if (!isCathedral && hasAnyLegalAction(next, player)) {
    next.currentTurn = player;
    passed = other;
  } else {
    next.phase = 'GAME_OVER';
    next.currentTurn = other;
    next.winner = evaluateWinner(next);
  }

  const entry: LogEntry = {
    ply: state.history.length + 1,
    player,
    pieceId: action.pieceId,
    kind: isCathedral ? CATHEDRAL_ID : own[action.pieceId].kind,
    x: action.x,
    y: action.y,
    rotation: action.rotation,
    captured,
    claimed,
    passed,
  };
  next.log = [...state.log, entry];
  return next;
}

/** Restliche (nicht gesetzte) Felder pro Spieler – weniger ist besser. */
export function getScores(state: GameState): { light: number; dark: number } {
  const sum = (pieces: PlayerPieces) =>
    Object.values(pieces).reduce((acc, p) => acc + (p.placed ? 0 : p.shape.length), 0);
  return { light: sum(state.lightPieces), dark: sum(state.darkPieces) };
}

/** Gebietsfelder pro Spieler. */
export function getTerritory(state: GameState): { light: number; dark: number } {
  const t = { light: 0, dark: 0 };
  for (const row of state.board) for (const c of row) if (c.territoryOwner) t[c.territoryOwner]++;
  return t;
}

export function isGameOver(state: GameState): boolean {
  return state.phase === 'GAME_OVER';
}

function evaluateWinner(state: GameState): Player | 'draw' {
  const s = getScores(state);
  if (s.light < s.dark) return 'light';
  if (s.dark < s.light) return 'dark';
  return 'draw';
}
