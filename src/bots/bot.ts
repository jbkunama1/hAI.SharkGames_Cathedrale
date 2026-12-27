import { Action, GameState, Player } from '../engine/types';
import { getLegalActions, getScores, getTerritory, opponent, reduce } from '../engine/game';
import { Rng } from '../engine/rng';

export type BotLevel = 'easy' | 'medium' | 'hard';

export interface BotOptions {
  rng: Rng;
  /** Zeitbudget für „Schwer“ in ms (Standard 1200, Vorgabe < 1500). */
  timeLimitMs?: number;
  now?: () => number;
}

const WIN = 1_000_000;

/** Bewertung aus Sicht von `me` (nullsummig: evaluate(s, a) = -evaluate(s, b)). */
export function evaluate(state: GameState, me: Player): number {
  const opp = opponent(me);
  if (state.phase === 'GAME_OVER') {
    if (state.winner === 'draw') return 0;
    return state.winner === me ? WIN : -WIN;
  }
  const s = getScores(state);
  const t = getTerritory(state);
  return (s[opp] - s[me]) * 10 + (t[me] - t[opp]) * 3;
}

function pickRandom<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

function greedy(state: GameState, me: Player, actions: Action[], rng: Rng): { action: Action; score: number }[] {
  return actions
    .map(action => ({ action, score: evaluate(reduce(state, action), me) + rng() * 0.5 }))
    .sort((a, b) => b.score - a.score);
}

/** Wählt einen Zug ausschließlich aus getLegalActions – ohne verdeckte Informationen. */
export function getBotAction(state: GameState, player: Player, level: BotLevel, opts: BotOptions): Action | null {
  const actions = getLegalActions(state, player);
  if (actions.length === 0) return null;
  const { rng } = opts;

  // Kathedrale: alle Stufen setzen sie zufällig, aber bevorzugt mittig.
  if (state.phase === 'INIT_CATHEDRAL') {
    const central = actions.filter(a => a.x >= 2 && a.x <= 6 && a.y >= 2 && a.y <= 5);
    return pickRandom(central.length ? central : actions, rng);
  }

  if (level === 'easy') return pickRandom(actions, rng);

  const ranked = greedy(state, player, actions, rng);
  if (level === 'medium') return ranked[0].action;

  // Schwer: Minimax Tiefe 2 über die besten Kandidaten mit Zeitlimit.
  const now = opts.now ?? (() => Date.now());
  const deadline = now() + (opts.timeLimitMs ?? 1200);
  const opp = opponent(player);
  let best = ranked[0];
  let bestValue = -Infinity;
  for (const cand of ranked.slice(0, 16)) {
    const next = reduce(state, cand.action);
    let value: number;
    if (next.phase === 'GAME_OVER' || next.currentTurn !== opp) {
      value = evaluate(next, player);
    } else {
      let oppBest = -Infinity;
      for (const reply of getLegalActions(next, opp)) {
        const v = evaluate(reduce(next, reply), opp);
        if (v > oppBest) oppBest = v;
        if (now() > deadline) break;
      }
      value = -oppBest;
    }
    if (value > bestValue) {
      bestValue = value;
      best = cand;
    }
    if (now() > deadline) break;
  }
  return best.action;
}
