import { coordLabel } from '../engine/board';
import { LogEntry } from '../engine/types';
import { fmt, Strings } from '../i18n/translations';
import { KIND_EMOJI } from './placement';

export function MoveLog({ log, t }: { log: LogEntry[]; t: Strings }) {
  const who = (p: string) => (p === 'light' ? t.light : t.dark);
  return (
    <section aria-label={t.log} className="panel">
      <h2 className="mb-2 text-sm font-bold">📜 {t.log}</h2>
      {log.length === 0 ? (
        <p className="text-sm opacity-80">{t.logEmpty}</p>
      ) : (
        <ol className="max-h-48 space-y-1 overflow-y-auto pr-1 text-sm" aria-live="polite">
          {[...log].reverse().map(e => (
            <li key={e.ply} className="flex flex-wrap gap-x-1">
              <span className="w-6 tabular-nums opacity-70">{e.ply}.</span>
              <span className="font-semibold">{e.kind === 'cathedral' ? t.light : who(e.player)}:</span>
              <span>{KIND_EMOJI[e.kind]} {t.kinds[e.kind]} {coordLabel(e.x, e.y)}{e.rotation ? ` ↻${e.rotation}°` : ''}</span>
              {e.captured.length > 0 && <span className="font-semibold text-red-700 dark:text-red-300">· {t.captured} {e.captured.map(k => t.kinds[k]).join(', ')}</span>}
              {e.claimed > 0 && <span className="text-emerald-800 dark:text-emerald-300">· {fmt(t.claimed, { n: e.claimed })}</span>}
              {e.passed && <span className="italic opacity-80">· {fmt(t.passes, { p: who(e.passed) })}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
