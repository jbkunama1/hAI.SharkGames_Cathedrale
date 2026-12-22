import React from 'react';
import { BoardState, Player, Action } from '../engine/types';
import { transformShape, getAbsoluteCoordinates } from '../engine/board';

interface Props {
  board: BoardState;
  currentTurn: Player;
  selectedPieceId: string | null;
  selectedPieceShape: [number, number][] | null;
  rotation: 0 | 90 | 180 | 270;
  flip: boolean;
  onCellClick: (x: number, y: number) => void;
  hoverCoords: { x: number; y: number } | null;
  setHoverCoords: (coords: { x: number; y: number } | null) => void;
}

export const Board: React.FC<Props> = ({
  board,
  currentTurn,
  selectedPieceId,
  selectedPieceShape,
  rotation,
  flip,
  onCellClick,
  hoverCoords,
  setHoverCoords,
}) => {
  // Calculate preview cells
  let previewCells = new Set<string>();
  if (hoverCoords && selectedPieceShape) {
    const transformed = transformShape(selectedPieceShape, rotation, flip);
    const abs = getAbsoluteCoordinates(transformed, hoverCoords.x, hoverCoords.y);
    abs.forEach(([x, y]) => {
      if (x >= 0 && x < 10 && y >= 0 && y < 10) {
        previewCells.add(`${x},${y}`);
      }
    });
  }

  return (
    <div className="relative p-2 bg-amber-900/40 rounded-2xl shadow-2xl border-4 border-amber-900 inline-block">
      <div className="grid grid-cols-10 gap-1 bg-amber-950 p-2 rounded-xl">
        {board.map((row, y) =>
          row.map((cell, x) => {
            const isPreview = previewCells.has(`${x},${y}`);
            let cellBg = 'bg-amber-100 dark:bg-slate-700 hover:bg-amber-200';

            if (cell.owner === 'light') {
              cellBg = 'bg-amber-50 text-slate-900 border-2 border-amber-300 shadow-inner';
            } else if (cell.owner === 'dark') {
              cellBg = 'bg-slate-900 text-white border-2 border-slate-700 shadow-inner';
            } else if (cell.owner === 'neutral') {
              cellBg = 'bg-stone-400 text-stone-900 border-2 border-stone-500 shadow-inner font-bold';
            }

            if (cell.territoryOwner === 'light') {
              cellBg += ' ring-2 ring-amber-400/70 bg-amber-200/50';
            } else if (cell.territoryOwner === 'dark') {
              cellBg += ' ring-2 ring-slate-500/70 bg-slate-400/50';
            }

            if (isPreview) {
              cellBg = currentTurn === 'light' ? 'bg-amber-300/80 animate-pulse' : 'bg-slate-600/80 animate-pulse';
            }

            return (
              <div
                key={`${x}-${y}`}
                className={`w-8 h-8 sm:w-11 sm:h-11 rounded-md flex items-center justify-center cursor-pointer transition-all duration-150 select-none text-xs font-semibold ${cellBg}`}
                onClick={() => onCellClick(x, y)}
                onMouseEnter={() => setHoverCoords({ x, y })}
                onMouseLeave={() => setHoverCoords(null)}
              >
                {cell.owner === 'neutral' ? '⌂' : ''}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
