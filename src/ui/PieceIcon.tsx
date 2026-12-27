import { Coord, Player } from '../engine/types';

/** Kleine SVG-Darstellung einer Gebäudeform. */
export function PieceIcon({ shape, player, size = 40 }: { shape: Coord[]; player: Player | 'neutral'; size?: number }) {
  const w = Math.max(...shape.map(c => c[0])) + 1;
  const h = Math.max(...shape.map(c => c[1])) + 1;
  const n = Math.max(w, h, 3);
  const ox = (n - w) / 2;
  const oy = (n - h) / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} aria-hidden="true">
      {shape.map(([x, y]) => (
        <rect key={`${x},${y}`} x={x + ox + 0.06} y={y + oy + 0.06} width={0.88} height={0.88} rx={0.15}
          className={`piece-${player}`} strokeWidth={0.08} />
      ))}
    </svg>
  );
}
