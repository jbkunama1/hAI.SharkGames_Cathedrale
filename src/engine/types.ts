export type Player = 'light' | 'dark';
export type CellOwner = Player | 'neutral' | null;

export interface Cell {
  owner: CellOwner;
  territoryOwner: Player | null;
  pieceId: string | null;
}

export type BoardState = Cell[][]; // 10x10

export interface PieceDefinition {
  id: string;
  name: string;
  shape: [number, number][]; // relative coordinates [x, y]
  size: number;
}

export interface PlayerPieces {
  [pieceId: string]: {
    id: string;
    placed: boolean;
    shape: [number, number][];
  };
}

export type GamePhase = 'INIT_CATHEDRAL' | 'PLAYING' | 'GAME_OVER';

export interface GameState {
  board: BoardState;
  currentTurn: Player;
  phase: GamePhase;
  lightPieces: PlayerPieces;
  darkPieces: PlayerPieces;
  cathedralPlaced: boolean;
  cathedralPosition: { x: number; y: number } | null;
  winner: Player | 'draw' | null;
  history: Action[];
  seed: string;
}

export interface Action {
  type: 'PLACE_PIECE';
  player: Player;
  pieceId: string;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  flip: boolean;
}
