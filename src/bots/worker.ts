/// <reference lib="webworker" />
import { getBotAction, BotLevel } from './bot';
import { createRng } from '../engine/rng';
import { GameState, Player } from '../engine/types';

export interface BotRequest {
  id: number;
  state: GameState;
  player: Player;
  level: BotLevel;
}

self.onmessage = (e: MessageEvent<BotRequest>) => {
  const { id, state, player, level } = e.data;
  // Seed + Zugnummer: Bot-Züge sind pro Partie reproduzierbar.
  const rng = createRng(`${state.seed}#${state.history.length}`);
  const action = getBotAction(state, player, level, { rng, timeLimitMs: 1200 });
  (self as unknown as Worker).postMessage({ id, action });
};
