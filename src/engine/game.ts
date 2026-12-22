import { GameState, Player, Action, BoardState } from './types';
import { createEmptyBoard, transformShape, getAbsoluteCoordinates } from './board';
import { createPlayerPieces, CATHEDRAL_DEFINITION } from './pieces';

export function createInitialState(seed: string = 'default-seed'): GameState {
  return {
    board: createEmptyBoard(),
    currentTurn: 'light',
    phase: 'INIT_CATHEDRAL',
    lightPieces: createPlayerPieces(),
    darkPieces: createPlayerPieces(),
    cathedralPlaced: false,
    cathedralPosition: null,
    winner: null,
    history: [],
    seed,
  };
}

export function getLegalActions(state: GameState, player: Player): Action[] {
  if (state.phase === 'GAME_OVER') return [];
  if (state.currentTurn !== player) return [];

  const actions: Action[] = [];

  if (state.phase === 'INIT_CATHEDRAL') {
    // Light player must place Cathedral
    if (player !== 'light') return [];
    const shape = CATHEDRAL_DEFINITION.shape;
    const rotations: (0 | 90 | 180 | 270)[] = [0, 90, 180, 270];
    const flips = [false, true];

    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 10; x++) {
        for (const rot of rotations) {
          for (const flip of flips) {
            const transformed = transformShape(shape, rot, flip);
            if (canPlace(state.board, transformed, x, y, player, 'INIT_CATHEDRAL')) {
              actions.push({
                type: 'PLACE_PIECE',
                player,
                pieceId: 'cathedral',
                x,
                y,
                rotation: rot,
                flip,
              });
            }
          }
        }
      }
    }
    return actions;
  }

  // PLAYING phase
  const pieces = player === 'light' ? state.lightPieces : state.darkPieces;
  const unplacedPieces = Object.values(pieces).filter(p => !p.placed);

  const rotations: (0 | 90 | 180 | 270)[] = [0, 90, 180, 270];
  const flips = [false, true];

  for (const piece of unplacedPieces) {
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 10; x++) {
        for (const rot of rotations) {
          for (const flip of flips) {
            const transformed = transformShape(piece.shape, rot, flip);
            if (canPlace(state.board, transformed, x, y, player, 'PLAYING')) {
              actions.push({
                type: 'PLACE_PIECE',
                player,
                pieceId: piece.id,
                x,
                y,
                rotation: rot,
                flip,
              });
            }
          }
        }
      }
    }
  }

  return actions;
}

function canPlace(
  board: BoardState,
  shape: [number, number][],
  startX: number,
  startY: number,
  player: Player,
  phase: GamePhase
): boolean {
  const absCoords = getAbsoluteCoordinates(shape, startX, startY);

  for (const [x, y] of absCoords) {
    if (x < 0 || x >= 10 || y < 0 || y >= 10) return false;
    const cell = board[y][x];
    // Cannot place on existing pieces or already claimed territory of opponent or same player
    if (cell.owner !== null) return false;
    if (cell.territoryOwner !== null) return false; // cannot build in territory
  }

  return true;
}

export function reduce(state: GameState, action: Action): GameState {
  if (state.phase === 'GAME_OVER') return state;
  if (action.player !== state.currentTurn) return state;

  const newBoard: BoardState = state.board.map(row => row.map(cell => ({ ...cell })));
  const lightPieces = JSON.parse(JSON.stringify(state.lightPieces));
  const darkPieces = JSON.parse(JSON.stringify(state.darkPieces));
  let cathedralPlaced = state.cathedralPlaced;
  let cathedralPosition = state.cathedralPosition ? { ...state.cathedralPosition } : null;

  if (state.phase === 'INIT_CATHEDRAL') {
    if (action.pieceId !== 'cathedral') return state;
    const shape = CATHEDRAL_DEFINITION.shape;
    const transformed = transformShape(shape, action.rotation, action.flip);
    const absCoords = getAbsoluteCoordinates(transformed, action.x, action.y);

    if (!canPlace(newBoard, transformed, action.x, action.y, action.player, state.phase)) {
      return state;
    }

    absCoords.forEach(([x, y]) => {
      newBoard[y][x] = {
        owner: 'neutral',
        territoryOwner: null,
        pieceId: 'cathedral',
      };
    });
    cathedralPlaced = true;
    cathedralPosition = { x: action.x, y: action.y };

    const nextTurn: Player = 'dark';
    const nextState: GameState = {
      ...state,
      board: newBoard,
      currentTurn: nextTurn,
      phase: 'PLAYING',
      lightPieces,
      darkPieces,
      cathedralPlaced,
      cathedralPosition,
      history: [...state.history, action],
    };

    if (getLegalActions(nextState, nextTurn).length === 0) {
      nextState.phase = 'GAME_OVER';
      nextState.winner = evaluateWinner(nextState);
    }
    return nextState;
  }

  // PLAYING phase
  const pieces = action.player === 'light' ? lightPieces : darkPieces;
  const piece = pieces[action.pieceId];
  if (!piece || piece.placed) return state;

  const transformed = transformShape(piece.shape, action.rotation, action.flip);
  if (!canPlace(newBoard, transformed, action.x, action.y, action.player, state.phase)) {
    return state;
  }

  const absCoords = getAbsoluteCoordinates(transformed, action.x, action.y);
  absCoords.forEach(([x, y]) => {
    newBoard[y][x] = {
      owner: action.player,
      territoryOwner: null,
      pieceId: action.pieceId,
    };
  });
  piece.placed = true;

  // Process enclosures / captures
  processEnclosures(newBoard, action.player, lightPieces, darkPieces);

  const nextTurn: Player = action.player === 'light' ? 'dark' : 'light';
  const nextState: GameState = {
    ...state,
    board: newBoard,
    currentTurn: nextTurn,
    phase: 'PLAYING',
    lightPieces,
    darkPieces,
    cathedralPlaced,
    cathedralPosition,
    history: [...state.history, action],
  };

  // Check if game is over (neither player has legal actions)
  const lightActions = getLegalActions(nextState, 'light');
  const darkActions = getLegalActions(nextState, 'dark');

  if (lightActions.length === 0 && darkActions.length === 0) {
    nextState.phase = 'GAME_OVER';
    nextState.winner = evaluateWinner(nextState);
  }

  return nextState;
}

function processEnclosures(
  board: BoardState,
  player: Player,
  lightPieces: any,
  darkPieces: any
) {
  // Flood fill from outside board to find reachable empty/unclaimed cells
  const visited = Array.from({ length: 10 }, () => Array(10).false ? Array(10).fill(false) : Array(10).fill(false));
  const queue: [number, number][] = [];

  // Add all boundary cells that are not owned/blocked
  for (let x = 0; x < 10; x++) {
    if (board[0][x].owner === null && board[0][x].territoryOwner === null) {
      queue.push([x, 0]);
      visited[0][x] = true;
    }
    if (board[9][x].owner === null && board[9][x].territoryOwner === null) {
      queue.push([x, 9]);
      visited[9][x] = true;
    }
  }
  for (let y = 0; y < 10; y++) {
    if (board[y][0].owner === null && board[y][0].territoryOwner === null) {
      queue.push([0, y]);
      visited[y][0] = true;
    }
    if (board[y][9].owner === null && board[y][9].territoryOwner === null) {
      queue.push([9, y]);
      visited[y][9] = true;
    }
  }

  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    const neighbors = [
      [cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]
    ];
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < 10 && ny >= 0 && ny < 10) {
        if (!visited[ny][nx]) {
          const cell = board[ny][nx];
          if (cell.owner === null && cell.territoryOwner === null) {
            visited[ny][nx] = true;
            queue.push([nx, ny]);
          }
        }
      }
    }
  }

  // Any unvisited cell that is null (or piece/territory not part of wall) could be part of an enclosed region.
  // Actually, enclosed regions are connected components of cells not reached by visited.
  // Let's find connected components of unvisited cells (or cells inside closed loops).
  const componentVisited = Array.from({ length: 10 }, () => Array(10).fill(false));

  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      if (!visited[y][x] && !componentVisited[y][x]) {
        // Found start of an enclosed region / component
        const component: [number, number][] = [];
        const compQueue: [number, number][] = [[x, y]];
        componentVisited[y][x] = true;

        while (compQueue.length > 0) {
          const [ccx, ccy] = compQueue.shift()!;
          component.push([ccx, ccy]);

          const neighbors = [
            [ccx + 1, ccy], [ccx - 1, ccy], [ccx, ccy + 1], [ccx, ccy - 1]
          ];
          for (const [nx, ny] of neighbors) {
            if (nx >= 0 && nx < 10 && ny >= 0 && ny < 10) {
              if (!visited[ny][nx] && !componentVisited[ny][nx]) {
                componentVisited[ny][nx] = true;
                compQueue.push([nx, ny]);
              }
            }
          }
        }

        // Analyze component: does it touch the outer boundary? If any cell is on border, it's not enclosed.
        const touchesBorder = component.some(([bx, by]) => bx === 0 || bx === 9 || by === 0 || by === 9);
        if (!touchesBorder) {
          // Check pieces inside component
          const enclosedPieces = new Set<string>();
          let opponentOrNeutralCount = 0;
          let hasOwnPieces = false;

          for (const [bx, by] of component) {
            const cell = board[by][bx];
            if (cell.owner !== null && cell.owner !== 'neutral') {
              if (cell.owner === player) {
                hasOwnPieces = true;
              } else {
                if (cell.pieceId) {
                  enclosedPieces.add(cell.pieceId);
                }
              }
            } else if (cell.owner === 'neutral') {
              enclosedPieces.add('cathedral');
            }
          }

          const totalCapturedPieces = enclosedPieces.size;
          // Valid enclosure rule: contains at most one opponent building or the Cathedral
          if (totalCapturedPieces <= 1 && !hasOwnPieces) {
            // Claim component for player
            for (const [bx, by] of component) {
              const cell = board[by][bx];
              cell.territoryOwner = player;
              if (cell.owner !== null) {
                // Remove captured piece
                if (cell.owner === 'neutral') {
                  // Cathedral removed permanently
                } else if (cell.owner !== player && cell.pieceId) {
                  // Return opponent piece to supply
                  if (cell.owner === 'light') {
                    if (lightPieces[cell.pieceId]) lightPieces[cell.pieceId].placed = false;
                  } else {
                    if (darkPieces[cell.pieceId]) darkPieces[cell.pieceId].placed = false;
                  }
                }
                cell.owner = null;
                cell.pieceId = null;
              }
            }
          }
        }
      }
    }
  }
}

export function getScores(state: GameState): { light: number; dark: number } {
  let lightScore = 0;
  let darkScore = 0;

  Object.values(state.lightPieces).forEach((p: any) => {
    if (!p.placed) {
      lightScore += p.shape.length;
    }
  });

  Object.values(state.darkPieces).forEach((p: any) => {
    if (!p.placed) {
      darkScore += p.shape.length;
    }
  });

  return { light: lightScore, dark: darkScore };
}

export function isGameOver(state: GameState): boolean {
  return state.phase === 'GAME_OVER';
}

function evaluateWinner(state: GameState): Player | 'draw' {
  const scores = getScores(state);
  if (scores.light < scores.dark) return 'light';
  if (scores.dark < scores.light) return 'dark';
  return 'draw';
}
