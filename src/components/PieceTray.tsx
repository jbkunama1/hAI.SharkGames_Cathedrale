import React from 'react';
import { PlayerPieces, Player } from '../engine/types';
import { translations, Language } from '../i18n/translations';

interface Props {
  pieces: PlayerPieces;
  currentTurn: Player;
  activePlayer: Player;
  selectedPieceId: string | null;
  onSelectPiece: (pieceId: string) => void;
  rotation: 0 | 90 | 180 | 270;
  flip: boolean;
  onRotate: () => void;
  onFlip: () => void;
  lang: Language;
}

export const PieceTray: React.FC<Props> = ({
  pieces,
  currentTurn,
  activePlayer,
  selectedPieceId,
  onSelectPiece,
  rotation,
  flip,
  onRotate,
  onFlip,
  lang,
}) => {
  const t = translations[lang];
  const unplaced = Object.values(pieces).filter((p: any) => !p.placed);
  const isMyTurn = currentTurn === activePlayer;

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 w-full max-w-md">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
          {activePlayer === 'light' ? t.lightPlayer : t.darkPlayer} ({unplaced.length})
        </h3>
        {isMyTurn && selectedPieceId && (
          <div className="flex gap-2">
            <button
              onClick={onRotate}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition"
            >
              ↻ {t.rotate} ({rotation}°)
            </button>
            <button
              onClick={onFlip}
              className="bg-slate-600 hover:bg-slate-700 text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition"
            >
              ⇄ {t.flip} ({flip ? 'An' : 'Aus'})
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1">
        {unplaced.map((piece: any) => {
          const isSelected = selectedPieceId === piece.id;
          return (
            <div
              key={piece.id}
              onClick={() => isMyTurn && onSelectPiece(piece.id)}
              className={`p-2 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition ${
                isSelected
                  ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 shadow-md scale-105'
                  : 'border-slate-200 dark:border-slate-700 hover:border-amber-400 bg-slate-50 dark:bg-slate-900'
              } ${!isMyTurn ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {piece.shape.length}⬚
              </div>
              <div className="w-10 h-10 relative flex items-center justify-center">
                {/* Miniature grid representation of piece shape */}
                <div className="grid grid-cols-3 gap-0.5">
                  {Array.from({ length: 9 }).map((_, i) => {
                    const gx = i % 3;
                    const gy = Math.floor(i / 3);
                    const hasCell = piece.shape.some(([px, py]: [number, number]) => px === gx && py === gy);
                    return (
                      <div
                        key={i}
                        className={`w-2.5 h-2.5 rounded-sm ${
                          hasCell ? (activePlayer === 'light' ? 'bg-amber-600' : 'bg-slate-800 dark:bg-slate-200') : 'bg-transparent'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
