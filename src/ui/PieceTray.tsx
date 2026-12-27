import React from 'react';
import { Player, PlayerPieces } from '../engine/types';
import { fmt, Strings } from '../i18n/translations';
import { PieceIcon } from './PieceIcon';

interface Props {
  player: Player;
  pieces: PlayerPieces;
  active: boolean;
  selectedId: string | null;
  t: Strings;
  onSelect: (id: string) => void;
  onDragStart: (id: string, e: React.PointerEvent) => void;
}

/** Ablage: gleiche Gebäudetypen werden gestapelt angezeigt. */
export function PieceTray({ player, pieces, active, selectedId, t, onSelect, onDragStart }: Props) {
  const groups = new Map<string, { ids: string[]; shape: PlayerPieces[string]['shape'] }>();
  for (const p of Object.values(pieces)) {
    if (p.placed) continue;
    const g = groups.get(p.kind) ?? { ids: [], shape: p.shape };
    g.ids.push(p.id);
    groups.set(p.kind, g);
  }
  const name = player === 'light' ? t.light : t.dark;
  return (
    <section aria-label={fmt(t.pieces, { p: name })} className={`tray ${active ? 'tray-active' : ''}`}>
      <h2 className="mb-2 flex items-center gap-2 text-sm font-bold">
        <span className={`dot dot-${player}`} aria-hidden="true" />
        {fmt(t.pieces, { p: name })}
      </h2>
      {groups.size === 0 ? (
        <p className="text-sm opacity-80">{t.allPlaced}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {[...groups.entries()].map(([kind, g]) => {
            const selected = g.ids.includes(selectedId ?? '');
            return (
              <li key={kind}>
                <button
                  type="button"
                  disabled={!active}
                  aria-pressed={selected}
                  aria-label={`${t.kinds[kind]}, ${fmt(t.squares, { n: g.shape.length })}${g.ids.length > 1 ? ` ×${g.ids.length}` : ''}`}
                  onClick={() => onSelect(g.ids[0])}
                  onPointerDown={e => active && onDragStart(g.ids[0], e)}
                  className={`piece-btn ${selected ? 'piece-btn-selected' : ''}`}
                >
                  <PieceIcon shape={g.shape} player={player} size={34} />
                  <span className="text-[11px] font-semibold leading-tight">{t.kinds[kind]}</span>
                  {g.ids.length > 1 && <span className="badge" aria-hidden="true">×{g.ids.length}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
