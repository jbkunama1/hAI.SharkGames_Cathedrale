import React from 'react';
import { BOARD_SIZE, Coord, GameState } from '../engine/types';
import { coordLabel } from '../engine/board';
import { fmt, Strings } from '../i18n/translations';
import { KIND_EMOJI } from './placement';

interface Props {
  state: GameState;
  t: Strings;
  cursor: Coord | null;
  preview: { cells: Coord[]; legal: boolean } | null;
  legalCells: Set<string>;
  highlight: Set<string>;
  onPointerDown: (x: number, y: number, e: React.PointerEvent) => void;
  onPointerMove: (x: number, y: number, e: React.PointerEvent) => void;
  onPointerUp: (x: number, y: number, e: React.PointerEvent) => void;
  onPointerLeave: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onFocusCell: (x: number, y: number) => void;
}

const PAD = 4;
const VB = BOARD_SIZE * 10 + PAD * 2;

export function Board(props: Props) {
  const { state, t, cursor, preview, legalCells, highlight } = props;
  const board = state.board;
  const kindOf = (pieceId: string, owner: string) => {
    if (owner === 'neutral') return 'cathedral';
    const pieces = owner === 'light' ? state.lightPieces : state.darkPieces;
    return pieces[pieceId]?.kind ?? '';
  };
  const labelled = new Set<string>();
  const hit = (e: React.PointerEvent): Coord | null => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * BOARD_SIZE);
    const y = Math.floor(((e.clientY - r.top) / r.height) * BOARD_SIZE);
    return x >= 0 && y >= 0 && x < BOARD_SIZE && y < BOARD_SIZE ? [x, y] : null;
  };

  const shapes: React.ReactNode[] = [];
  const outlines: React.ReactNode[] = [];
  const terrs: React.ReactNode[] = [];
  const marks: React.ReactNode[] = [];
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const c = board[y][x];
      const X = PAD + x * 10;
      const Y = PAD + y * 10;
      if (c.territoryOwner) {
        terrs.push(<rect key={`t${x},${y}`} x={X + 0.5} y={Y + 0.5} width={9} height={9} rx={1.2} fill={`url(#hatch-${c.territoryOwner})`} />);
      }
      if (!c.owner || !c.pieceId) continue;
      const cls = `piece-${c.owner}${highlight.has(`${x},${y}`) ? ' just-placed' : ''}`;
      const same = (nx: number, ny: number) => nx < BOARD_SIZE && ny < BOARD_SIZE && board[ny][nx].pieceId === c.pieceId && board[ny][nx].owner === c.owner;
      // Zelle + Verbindungsstücke: erst Kontur (dicker), dann Füllung – ergibt eine geschlossene Gebäudeform.
      const parts: [number, number, number, number][] = [[X + 0.8, Y + 0.8, 8.4, 8.4]];
      if (same(x + 1, y)) parts.push([X + 8, Y + 0.8, 4, 8.4]);
      if (same(x, y + 1)) parts.push([X + 0.8, Y + 8, 8.4, 4]);
      if (same(x + 1, y) && same(x, y + 1) && same(x + 1, y + 1)) parts.push([X + 8, Y + 8, 4, 4]);
      parts.forEach(([px, py, w, h], i) => {
        outlines.push(<rect key={`o${x},${y},${i}`} className={`${cls} outline`} x={px} y={py} width={w} height={h} rx={i ? 0 : 1.4} strokeWidth={1.4} />);
        shapes.push(<rect key={`f${x},${y},${i}`} className={`${cls} fill-only`} x={px} y={py} width={w} height={h} rx={i ? 0 : 1.4} />);
      });
      const id = `${c.owner}:${c.pieceId}`;
      if (!labelled.has(id)) {
        labelled.add(id);
        marks.push(<text key={`e${id}`} x={X + 5} y={Y + 6.6} fontSize={5.2} textAnchor="middle" aria-hidden="true">{KIND_EMOJI[kindOf(c.pieceId, c.owner)] ?? ''}</text>);
      }
    }
  }

  const cellLabel = (x: number, y: number) => {
    const c = board[y][x];
    const who = (p: string) => (p === 'light' ? t.light : t.dark);
    let desc = t.cellEmpty;
    if (c.owner === 'neutral') desc = t.cellCathedral;
    else if (c.owner && c.pieceId) desc = fmt(t.cellPiece, { piece: t.kinds[kindOf(c.pieceId, c.owner)] ?? '', p: who(c.owner) });
    else if (c.territoryOwner) desc = fmt(t.cellTerritory, { p: who(c.territoryOwner) });
    return `${coordLabel(x, y)}, ${desc}${legalCells.has(`${x},${y}`) ? `, ${t.legal}` : ''}`;
  };

  return (
    <div className="board-wrap relative select-none" onPointerLeave={props.onPointerLeave}>
      <svg viewBox={`0 0 ${VB} ${VB}`} className="block h-full w-full drop-shadow-xl" aria-hidden="true">
        <defs>
          <pattern id="hatch-light" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="3" height="3" className="terr-bg-light" />
            <line x1="0" y1="0" x2="0" y2="3" className="terr-line-light" strokeWidth="1.2" />
          </pattern>
          <pattern id="hatch-dark" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <rect width="3" height="3" className="terr-bg-dark" />
            <line x1="0" y1="0" x2="0" y2="3" className="terr-line-dark" strokeWidth="1.2" />
          </pattern>
        </defs>
        <rect x={0} y={0} width={VB} height={VB} rx={3} className="wall" />
        <rect x={PAD - 0.5} y={PAD - 0.5} width={BOARD_SIZE * 10 + 1} height={BOARD_SIZE * 10 + 1} rx={1.5} className="ground" />
        {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, i) => {
          const x = i % BOARD_SIZE;
          const y = Math.floor(i / BOARD_SIZE);
          return <rect key={i} x={PAD + x * 10 + 0.4} y={PAD + y * 10 + 0.4} width={9.2} height={9.2} rx={1} className="cell" />;
        })}
        {terrs}
        {outlines}
        {shapes}
        {marks}
        {[...legalCells].map(k => {
          const [x, y] = k.split(',').map(Number);
          return <circle key={`l${k}`} cx={PAD + x * 10 + 5} cy={PAD + y * 10 + 5} r={1.3} className="legal-dot" />;
        })}
        {preview?.cells.map(([x, y]) =>
          x >= 0 && y >= 0 && x < BOARD_SIZE && y < BOARD_SIZE ? (
            <rect key={`v${x},${y}`} x={PAD + x * 10 + 0.8} y={PAD + y * 10 + 0.8} width={8.4} height={8.4} rx={1.4}
              className={preview.legal ? 'preview-ok' : 'preview-bad'} strokeWidth={0.8} />
          ) : null,
        )}
        {cursor && <rect x={PAD + cursor[0] * 10 + 0.2} y={PAD + cursor[1] * 10 + 0.2} width={9.6} height={9.6} rx={1.4} className="cursor-ring" strokeWidth={0.7} fill="none" />}
      </svg>
      <div
        role="grid"
        aria-label={t.board}
        tabIndex={0}
        onKeyDown={props.onKeyDown}
        onPointerDown={e => { const c = hit(e); if (c) props.onPointerDown(c[0], c[1], e); }}
        onPointerMove={e => { const c = hit(e); if (c) props.onPointerMove(c[0], c[1], e); }}
        onPointerUp={e => { const c = hit(e); if (c) props.onPointerUp(c[0], c[1], e); }}
        className="board-grid absolute grid touch-none"
        style={{ inset: `${(PAD / VB) * 100}%`, gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}
      >
        {Array.from({ length: BOARD_SIZE }, (_, y) => (
          <div role="row" key={y} className="contents">
            {Array.from({ length: BOARD_SIZE }, (_, x) => (
              <div
                key={x}
                role="gridcell"
                data-cell={`${x},${y}`}
                aria-label={cellLabel(x, y)}
                aria-selected={cursor?.[0] === x && cursor?.[1] === y}
                className="aspect-square"
                onFocus={() => props.onFocusCell(x, y)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
