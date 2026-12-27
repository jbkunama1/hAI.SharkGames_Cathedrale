export type Player = 'light' | 'dark';
export type CellOwner = Player | 'neutral' | null;
export type Rotation = 0 | 90 | 180 | 270;
export type Coord = [number, number];

export const BOARD_SIZE = 10;

export interface Cell {
  /** Wer belegt das Feld mit einem Gebäude (neutral = Kathedrale). */
  owner: CellOwner;
  /** Wem gehört das Feld als Gebiet (nur auf leeren Feldern gesetzt). */
  territoryOwner: Player | null;
  pieceId: string | null;
}

export type BoardState = Cell[][];

export interface PieceState {
  id: string;
  /** Typ-Schlüssel für i18n, z. B. "tavern". */
  kind: string;
  placed: boolean;
  shape: Coord[];
}

export type PlayerPieces = Record<string, PieceState>;

export type GamePhase = 'INIT_CATHEDRAL' | 'PLAYING' | 'GAME_OVER';

export interface Action {
  type: 'PLACE_PIECE';
  player: Player;
  pieceId: string;
  x: number;
  y: number;
  rotation: Rotation;
}

export interface LogEntry {
  ply: number;
  player: Player;
  pieceId: string;
  kind: string;
  x: number;
  y: number;
  rotation: Rotation;
  /** Gefangene Gebäude (Typ-Schlüssel, "cathedral" für die Kathedrale). */
  captured: string[];
  /** Anzahl neu beanspruchter Gebietsfelder. */
  claimed: number;
  /** Spieler, der danach aussetzen musste. */
  passed: Player | null;
}

export interface GameState {
  board: BoardState;
  currentTurn: Player;
  phase: GamePhase;
  lightPieces: PlayerPieces;
  darkPieces: PlayerPieces;
  cathedralPlaced: boolean;
  cathedralRemoved: boolean;
  /** Anzahl gesetzter Gebäude pro Spieler (für die Erstzug-Regel). */
  movesMade: Record<Player, number>;
  winner: Player | 'draw' | null;
  history: Action[];
  log: LogEntry[];
  seed: string;
}
