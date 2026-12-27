import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Action, BOARD_SIZE, Coord, GameState, Player, Rotation } from '../engine/types';
import {
  CATHEDRAL_ID, createInitialState, getScores, getTerritory, isGameOver, isLegalAction, reduce, shapeFor,
} from '../engine/game';
import { uniqueOrientations } from '../engine/board';
import { randomSeed } from '../engine/rng';
import { undoLast } from '../engine/undo';
import { requestBotMove } from '../bots/client';
import { fmt, translations } from '../i18n/translations';
import { Board } from './Board';
import { PieceTray } from './PieceTray';
import { MoveLog } from './MoveLog';
import { Modal } from './Modal';
import { Confetti } from './Confetti';
import { AnimatedNumber } from './AnimatedNumber';
import { placementAt } from './placement';
import { Seat, Theme, usePrefs } from './prefs';
import { playSound } from './sound';

const SAVE_KEY = 'domstadt_save_v1';

function seedFromUrl(): string | null {
  return new URLSearchParams(window.location.search).get('seed');
}

function setUrlSeed(seed: string) {
  const url = new URL(window.location.href);
  url.searchParams.set('seed', seed);
  window.history.replaceState(null, '', url);
}

function loadGame(): GameState {
  const urlSeed = seedFromUrl();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as GameState | null;
    if (saved && saved.movesMade && saved.log && (!urlSeed || saved.seed === urlSeed)) return saved;
  } catch {
    /* defekter Spielstand: neu starten */
  }
  const seed = urlSeed ?? randomSeed();
  setUrlSeed(seed);
  return createInitialState(seed);
}

const ROT_NEXT: Record<Rotation, Rotation> = { 0: 90, 90: 180, 180: 270, 270: 0 };

export function App() {
  const [prefs, setPrefs] = usePrefs();
  const t = translations[prefs.lang];
  const [game, setGame] = useState<GameState>(loadGame);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [cursor, setCursor] = useState<Coord | null>(null);
  const [armed, setArmed] = useState<Coord | null>(null);
  const [thinking, setThinking] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [rulesOpen, setRulesOpen] = useState(!prefs.rulesSeen);
  const [overDismissed, setOverDismissed] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  const current = game.currentTurn;
  const over = isGameOver(game);
  const seat: Seat = prefs.seats[current];
  const humanTurn = !over && seat === 'human';
  const name = (p: Player) => (p === 'light' ? t.light : t.dark);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  }, [game]);

  const activeId = game.phase === 'INIT_CATHEDRAL' ? CATHEDRAL_ID : selectedId;
  const activeShape = humanTurn && activeId ? shapeFor(game, current, activeId) : null;

  const actionAt = useCallback(
    (cx: number, cy: number, id: string | null = activeId): Action | null => {
      if (!id) return null;
      const shape = shapeFor(game, current, id);
      if (!shape) return null;
      const p = placementAt(shape, rotation, cx, cy);
      return { type: 'PLACE_PIECE', player: current, pieceId: id, x: p.x, y: p.y, rotation };
    },
    [game, current, rotation, activeId],
  );

  const legalCells = useMemo(() => {
    const set = new Set<string>();
    if (!activeShape) return set;
    for (let y = 0; y < BOARD_SIZE; y++)
      for (let x = 0; x < BOARD_SIZE; x++) {
        const a = actionAt(x, y);
        if (a && isLegalAction(game, a)) set.add(`${x},${y}`);
      }
    return set;
  }, [activeShape, actionAt, game]);

  const preview = useMemo(() => {
    if (!cursor || !activeShape) return null;
    const p = placementAt(activeShape, rotation, cursor[0], cursor[1]);
    return { cells: p.cells, legal: legalCells.has(`${cursor[0]},${cursor[1]}`) };
  }, [cursor, activeShape, rotation, legalCells]);

  const highlight = useMemo(() => {
    const last = game.log.at(-1);
    const set = new Set<string>();
    if (!last) return set;
    for (let y = 0; y < BOARD_SIZE; y++)
      for (let x = 0; x < BOARD_SIZE; x++) if (game.board[y][x].pieceId === last.pieceId && game.board[y][x].owner) set.add(`${x},${y}`);
    return set;
  }, [game]);

  const apply = useCallback(
    (from: GameState, action: Action) => {
      setGame(prev => {
        if (prev !== from) return prev;
        const next = reduce(prev, action);
        if (next !== prev) playSound(next.log.at(-1)?.captured.length ? 'capture' : 'place', prefs.sound);
        return next;
      });
    },
    [prefs.sound],
  );

  const tryPlace = useCallback(
    (cx: number, cy: number, id: string | null = activeId): boolean => {
      if (!humanTurn) return false;
      const a = actionAt(cx, cy, id);
      if (!a || !isLegalAction(game, a)) return false;
      apply(game, a);
      setSelectedId(null);
      setRotation(0);
      setArmed(null);
      return true;
    },
    [humanTurn, actionAt, game, apply, activeId],
  );

  // Bot-Züge im Web Worker, mit kurzer sichtbarer Denkpause.
  useEffect(() => {
    if (over || seat === 'human') return;
    let cancelled = false;
    setThinking(true);
    const started = Date.now();
    const snapshot = game;
    requestBotMove(snapshot, current, seat).then(action => {
      const wait = Math.max(0, 650 - (Date.now() - started));
      setTimeout(() => {
        if (cancelled) return;
        setThinking(false);
        if (action) apply(snapshot, action);
      }, wait);
    });
    return () => {
      cancelled = true;
      setThinking(false);
    };
  }, [game, current, seat, over, apply]);

  useEffect(() => {
    if (over) {
      playSound('win', prefs.sound);
      setOverDismissed(false);
    }
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const newGame = () => {
    const seed = randomSeed();
    setUrlSeed(seed);
    setGame(createInitialState(seed));
    setSelectedId(null);
    setRotation(0);
    setCursor(null);
    setArmed(null);
  };

  const anyHuman = prefs.seats.light === 'human' || prefs.seats.dark === 'human';
  const canUndoNow = game.history.length > 0 && !thinking && anyHuman;
  const undo = () => {
    if (!canUndoNow) return;
    let s: GameState | null = game;
    do s = undoLast(s, 1);
    while (s && s.history.length > 0 && prefs.seats[s.currentTurn] !== 'human');
    if (s) {
      setGame(s);
      setSelectedId(null);
      setArmed(null);
    }
  };

  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('seed', game.seed);
    try {
      if (navigator.share) await navigator.share({ title: t.appName, url: url.toString() });
      else {
        await navigator.clipboard.writeText(url.toString());
        setToast(t.copied);
      }
    } catch {
      setToast(url.toString());
    }
  };
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  const rotate = () => setRotation(r => ROT_NEXT[r]);
  const canRotate = !!activeShape && uniqueOrientations(activeShape).length > 1;

  const ownPieces = current === 'light' ? game.lightPieces : game.darkPieces;
  const selectable = Object.values(ownPieces).filter(p => !p.placed);
  const cyclePiece = (dir: 1 | -1) => {
    if (!humanTurn || game.phase !== 'PLAYING' || selectable.length === 0) return;
    const i = selectable.findIndex(p => p.id === selectedId);
    const next = selectable[(i + dir + selectable.length) % selectable.length];
    setSelectedId(next.id);
    setRotation(0);
  };

  // Globale Tastenkürzel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || rulesOpen) return;
      if (e.key === 'r' || e.key === 'R') rotate();
      else if (e.key === 'u' || e.key === 'U') undo();
      else if (e.key === ']') cyclePiece(1);
      else if (e.key === '[') cyclePiece(-1);
      else if (e.key === 'Escape') {
        setSelectedId(null);
        setArmed(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onBoardKey = (e: React.KeyboardEvent) => {
    const [x, y] = cursor ?? [4, 4];
    const moves: Record<string, Coord> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      setCursor([Math.min(BOARD_SIZE - 1, Math.max(0, x + dx)), Math.min(BOARD_SIZE - 1, Math.max(0, y + dy))]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!cursor) setCursor([x, y]);
      else tryPlace(x, y);
    }
  };

  // Ziehen aus der Ablage aufs Brett
  const onDragStart = (id: string, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    let moved = false;
    const cellAt = (ev: PointerEvent): Coord | null => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.board-grid');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cx = Math.floor(((ev.clientX - r.left) / r.width) * BOARD_SIZE);
      const cy = Math.floor(((ev.clientY - r.top) / r.height) * BOARD_SIZE);
      return cx >= 0 && cy >= 0 && cx < BOARD_SIZE && cy < BOARD_SIZE ? [cx, cy] : null;
    };
    const move = (ev: PointerEvent) => {
      const c = cellAt(ev);
      if (c) {
        if (!moved) {
          setSelectedId(id);
          setRotation(0);
        }
        moved = true;
        setCursor(c);
      }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const c = cellAt(ev);
      if (moved && c) tryPlaceRef.current(c[0], c[1], id);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const tryPlaceRef = useRef(tryPlace);
  tryPlaceRef.current = tryPlace;

  const scores = getScores(game);
  const terr = getTerritory(game);
  const seatOptions: { v: Seat; l: string }[] = [
    { v: 'human', l: t.human }, { v: 'easy', l: t.easy }, { v: 'medium', l: t.medium }, { v: 'hard', l: t.hard },
  ];

  let hint = '';
  if (over) hint = game.winner === 'draw' ? t.draw : fmt(t.winner, { p: name(game.winner as Player) });
  else if (!humanTurn) hint = fmt(t.hintBot, { p: name(current), thinking: t.thinking });
  else if (game.phase === 'INIT_CATHEDRAL') hint = t.hintCathedral;
  else if (!selectedId) hint = fmt(t.hintSelect, { p: name(current) });
  else if (preview && !preview.legal) hint = t.hintIllegal;
  else hint = t.hintPlace;

  const themeNext: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
  const themeLabel = { system: t.themeSystem, light: t.themeLight, dark: t.themeDark }[prefs.theme];
  const trayOrder: Player[] = current === 'dark' ? ['dark', 'light'] : ['light', 'dark'];

  return (
    <div className="app-shell min-h-dvh">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 pt-3">
        <div className="flex items-center gap-2">
          <span className="text-3xl" aria-hidden="true">🏰</span>
          <div>
            <h1 className="title text-2xl font-black leading-none">{t.appName}</h1>
            <p className="text-xs opacity-80">{t.tagline}</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="Menü">
          <button type="button" className="btn" onClick={() => setRulesOpen(true)}>📖 {t.rules}</button>
          <button type="button" className="btn" onClick={undo} disabled={!canUndoNow}>↩️ {t.undo}</button>
          <button type="button" className="btn" onClick={share}>🔗 {t.share}</button>
          <button type="button" className="btn btn-primary" onClick={newGame}>✨ {t.newGame}</button>
        </nav>
      </header>

      <main className="mx-auto grid max-w-6xl gap-3 p-3 lg:grid-cols-[1fr_minmax(0,560px)_1fr] lg:items-start">
        <div className="order-2 flex flex-col gap-3 lg:order-1">
          {trayOrder.map(p => (
            <PieceTray key={p} player={p} pieces={p === 'light' ? game.lightPieces : game.darkPieces}
              active={humanTurn && current === p && game.phase === 'PLAYING'} selectedId={current === p ? selectedId : null}
              t={t} onSelect={id => { setSelectedId(id === selectedId ? null : id); setRotation(0); setArmed(null); }}
              onDragStart={onDragStart} />
          ))}
        </div>

        <div className="order-1 flex flex-col items-center gap-2 lg:order-2">
          <div className="status w-full" aria-live="polite">
            {(['light', 'dark'] as Player[]).map(p => (
              <div key={p} className={`score ${current === p && !over ? 'score-active' : ''}`}>
                <span className={`dot dot-${p}`} aria-hidden="true" />
                <span className="font-bold">{name(p)}</span>
                {current === p && !over && (
                  <span className="chip" title={prefs.seats[p] === 'human' ? t.turn : `Bot ${thinking ? t.thinking : ''}`}>
                    {prefs.seats[p] === 'human' ? '▶' : thinking ? '🤖…' : '🤖'}
                  </span>
                )}
                <span className="ml-auto hidden text-xs opacity-80 sm:inline">{t.remaining}</span>
                <span className="ml-auto text-lg font-black sm:ml-0" title={t.remaining}><AnimatedNumber value={scores[p]} /></span>
                <span className="text-xs opacity-80" title={t.territory}>🚩<AnimatedNumber value={terr[p]} /></span>
              </div>
            ))}
          </div>
          <div ref={boardRef} className="w-full">
            <Board
              state={game} t={t} cursor={cursor} preview={preview} legalCells={legalCells} highlight={highlight}
              onPointerDown={(x, y) => setCursor([x, y])}
              onPointerMove={(x, y, e) => { if (e.pointerType === 'mouse' || e.buttons) setCursor([x, y]); }}
              onPointerUp={(x, y, e) => {
                if (e.pointerType === 'mouse') { tryPlace(x, y); return; }
                if (armed && armed[0] === x && armed[1] === y && tryPlace(x, y)) return;
                setArmed([x, y]);
                setCursor([x, y]);
              }}
              onPointerLeave={() => { if (!armed) setCursor(null); }}
              onKeyDown={onBoardKey}
              onFocusCell={(x, y) => setCursor(c => c ?? [x, y])}
            />
          </div>
          <div className="flex w-full items-center gap-2">
            <p className="hint flex-1" role="status">{hint}</p>
            <button type="button" className="btn" onClick={rotate} disabled={!canRotate} title={t.rotateHint}>
              ↻ <span className="sr-only">{t.rotate} </span>{rotation}°
            </button>
          </div>
        </div>

        <div className="order-3 flex flex-col gap-3">
          <MoveLog log={game.log} t={t} />
          <section className="panel" aria-label={t.settings}>
            <h2 className="mb-2 text-sm font-bold">⚙️ {t.settings}</h2>
            <div className="grid gap-2">
              {(['light', 'dark'] as Player[]).map(p => (
                <label key={p} className="flex items-center gap-2 text-sm">
                  <span className={`dot dot-${p}`} aria-hidden="true" />
                  <span className="w-16 font-semibold">{name(p)}</span>
                  <select className="select flex-1" value={prefs.seats[p]}
                    onChange={e => setPrefs({ seats: { ...prefs.seats, [p]: e.target.value as Seat } })}>
                    {seatOptions.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                </label>
              ))}
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className="btn" onClick={() => setPrefs({ lang: prefs.lang === 'de' ? 'en' : 'de' })} title={t.language}>
                  🌐 <span className="sr-only">{t.language} </span>{prefs.lang.toUpperCase()}
                </button>
                <button type="button" className="btn" onClick={() => setPrefs({ theme: themeNext[prefs.theme] })} title={t.theme}>
                  🌓 <span className="sr-only">{t.theme}: </span>{themeLabel}
                </button>
                <button type="button" className="btn" onClick={() => setPrefs({ sound: !prefs.sound })} aria-pressed={prefs.sound}>
                  {prefs.sound ? `🔊 ${t.soundOn}` : `🔇 ${t.soundOff}`}
                </button>
              </div>
              <p className="text-xs opacity-80">{t.seed}: <code>{game.seed}</code></p>
              <p className="hidden text-xs opacity-80 lg:block">⌨️ {t.hintKeys}</p>
            </div>
          </section>
        </div>
      </main>

      <footer className="px-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-xs opacity-80">{t.disclaimer}</footer>

      {toast && <div className="toast" role="status">{toast}</div>}

      {rulesOpen && (
        <Modal title={`📖 ${t.rules}`} onClose={() => { setRulesOpen(false); setPrefs({ rulesSeen: true }); }}>
          <dl className="space-y-3 text-sm leading-relaxed">
            {t.rulesText.map(([h, p]) => (
              <div key={h}><dt className="font-bold">{h}</dt><dd>{p}</dd></div>
            ))}
            <div><dt className="font-bold">{t.controlsTitle}</dt><dd>{t.controlsText}</dd></div>
            <div className="hidden sm:block"><dd className="opacity-80">{t.hintKeys}</dd></div>
          </dl>
          <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => { setRulesOpen(false); setPrefs({ rulesSeen: true }); }}>{t.close}</button>
        </Modal>
      )}

      {over && game.winner !== 'draw' && <Confetti key={game.seed + game.history.length} />}
      {over && !overDismissed && (
        <Modal title={`🏁 ${t.gameOver}`} onClose={() => setOverDismissed(true)}>
          <p className="mb-4 text-lg font-bold">{hint}</p>
          <div className="mb-4 grid grid-cols-2 gap-2 text-center">
            {(['light', 'dark'] as Player[]).map(p => (
              <div key={p} className="panel">
                <div className="text-sm">{name(p)}</div>
                <div className="text-2xl font-black">{scores[p]}</div>
                <div className="text-xs opacity-80">{t.remaining}</div>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-primary w-full" onClick={() => { setOverDismissed(true); newGame(); }}>{t.playAgain}</button>
        </Modal>
      )}
    </div>
  );
}
