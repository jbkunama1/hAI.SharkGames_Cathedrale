import { Action, GameState, Player } from '../engine/types';
import { BotLevel, getBotAction } from './bot';
import { createRng } from '../engine/rng';

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, (a: Action | null) => void>();

function getWorker(): Worker | null {
  if (worker || typeof Worker === 'undefined') return worker;
  try {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<{ id: number; action: Action | null }>) => {
      pending.get(e.data.id)?.(e.data.action);
      pending.delete(e.data.id);
    };
  } catch {
    worker = null;
  }
  return worker;
}

/** Berechnet den Bot-Zug im Web Worker (Fallback: im Hauptthread). */
export function requestBotMove(state: GameState, player: Player, level: BotLevel): Promise<Action | null> {
  const w = getWorker();
  if (!w) {
    const rng = createRng(`${state.seed}#${state.history.length}`);
    return Promise.resolve(getBotAction(state, player, level, { rng }));
  }
  const id = nextId++;
  return new Promise(resolve => {
    pending.set(id, resolve);
    w.postMessage({ id, state, player, level });
  });
}
