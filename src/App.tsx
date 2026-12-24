import React, { useState, useEffect } from 'react';
import { createInitialState, reduce, getLegalActions, getScores, isGameOver } from './engine/game';
import { GameState, Player } from './engine/types';
import { getBotAction, BotLevel } from './bots/bot';
import { Board } from './components/Board';
import { PieceTray } from './components/PieceTray';
import { Header } from './components/Header';
import { RulesModal } from './components/RulesModal';
import { GameOverModal } from './components/GameOverModal';
import { translations, type Language } from './i18n/translations';
import { pushUndoEntry, undoLast, canUndo, reduceWithHistory } from './engine/undo';

export function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('cathedral_save');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return createInitialState();
  });

  const [lang, setLang] = useState<Language>('de');
  const [gameMode, setGameMode] = useState<'pvp' | 'pve'>('pve');
  const [botLevel, setBotLevel] = useState<BotLevel>('medium');
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [flip, setFlip] = useState<boolean>(false);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number } | null>(null);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);
  const [canUndoFlag, setCanUndoFlag] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('cathedral_save', JSON.stringify(gameState));
  }, [gameState]);

  // Bot turn handler
  useEffect(() => {
    if (gameMode === 'pve' && gameState.currentTurn === 'dark' && !isGameOver(gameState)) {
      setIsBotThinking(true);
      const timer = setTimeout(() => {
        const action = getBotAction(gameState, 'dark', botLevel);
        if (action) {
          const result = reduceWithHistory(gameState, action);
          setGameState(result);
          setCanUndoFlag(canUndo(result));
        } else {
          setCanUndoFlag(canUndo(gameState));
        }
        setIsBotThinking(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [gameState, gameMode, botLevel]);

  // Undo handler
  const handleUndo = () => {
    if (!canUndoFlag) return;
    
    const previousState = undoLast(gameState);
    if (previousState) {
      setGameState(previousState);
      setCanUndoFlag(canUndo(previousState));
    }
  };

  const scores = getScores(gameState);

  const handleCellClick = (x: number, y: number) => {
    if (isGameOver(gameState)) return;
    if (gameMode === 'pve' && gameState.currentTurn === 'dark') return; // wait for bot

    if (gameState.phase === 'INIT_CATHEDRAL') {
      if (gameState.currentTurn !== 'light') return;
      const actions = getLegalActions(gameState, 'light');
      // Find action matching x, y, rotation, flip
      const action = actions.find(a => a.x === x && a.y === y && a.rotation === rotation && a.flip === flip);
      if (action) {
        const result = reduceWithHistory(gameState, action);
        setGameState(result);
        setCanUndoFlag(canUndo(result));
        setSelectedPieceId(null);
      }
      return;
    }

    if (!selectedPieceId) return;

    const actions = getLegalActions(gameState, gameState.currentTurn);
    const action = actions.find(
      a => a.pieceId === selectedPieceId && a.x === x && a.y === y && a.rotation === rotation && a.flip === flip
    );

    if (action) {
      const result = reduceWithHistory(gameState, action);
      setGameState(result);
      setCanUndoFlag(canUndo(result));
      setSelectedPieceId(null);
      setRotation(0);
      setFlip(false);
    }
  };

  const handleRestart = () => {
    const newState = createInitialState();
    setGameState(newState);
    setSelectedPieceId(null);
    setRotation(0);
    setFlip(false);
    setCanUndoFlag(false);
    localStorage.removeItem('cathedral_save');
  };

  // Helper functions for rotation/flip state updates
  const rotatePrev = (prev: number) => ((prev + 90) % 360) as any;
  const flipPrev = () => !flip;

  const activePieces = gameState.currentTurn === 'light' ? gameState.lightPieces : gameState.darkPieces;
  const selectedPiece = selectedPieceId ? activePieces[selectedPieceId] : null;

  return (
    <div className="min-h-screen bg-amber-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans transition-colors">
      <Header
        lang={lang}
        setLang={setLang}
        scores={scores}
        currentTurn={gameState.currentTurn}
        phase={gameState.phase}
        onOpenRules={() => setIsRulesOpen(true)}
        onRestart={handleRestart}
        gameMode={gameMode}
        setGameMode={setGameMode}
        botLevel={botLevel}
        setBotLevel={setBotLevel}
      />

      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center p-6 gap-8 max-w-7xl w-full">
        <div className="flex flex-col items-center gap-4">
          <PieceTray
            pieces={gameState.lightPieces}
            currentTurn={gameState.currentTurn}
            activePlayer={'light'}
            selectedPieceId={gameState.currentTurn === 'light' ? selectedPieceId : null}
            onSelectPiece={(id) => {
              setSelectedPieceId(id);
              setRotation(0);
              setFlip(false);
            }}
            rotation={rotation}
            flip={flip}
            onRotate={() => setRotation(rotatePrev)}
            onFlip={() => setFlip(flipPrev)}
            lang={lang}
          />
        </div>

        <div className="flex flex-col items-center">
          {isBotThinking && (
            <div className="mb-4 bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-full animate-bounce shadow-md">
              🤖 Bot denkt nach...
            </div>
          )}
          <button onClick={handleUndo} disabled={!canUndoFlag} className="mb-4 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 font-semibold transition">
            ⏪ Undo Letzten Zug
          </button>
          <Board
            board={gameState.board}
            currentTurn={gameState.currentTurn}
            selectedPieceId={selectedPieceId}
            selectedPieceShape={selectedPiece ? selectedPiece.shape : null}
            rotation={rotation}
            flip={flip}
            onCellClick={handleCellClick}
            hoverCoords={hoverCoords}
            setHoverCoords={setHoverCoords}
            lang={lang}
          />
        </div>

        <div className="flex flex-col items-center gap-4">
          <PieceTray
            pieces={gameState.darkPieces}
            currentTurn={gameState.currentTurn}
            activePlayer={'dark'}
            selectedPieceId={gameState.currentTurn === 'dark' ? selectedPieceId : null}
            onSelectPiece={(id) => {
              setSelectedPieceId(id);
              setRotation(0);
              setFlip(false);
            }}
            rotation={rotation}
            flip={flip}
            onRotate={() => setRotation(rotatePrev)}
            onFlip={() => setFlip(flipPrev)}
            lang={lang}
          />
        </div>
      </main>

      <footer className="w-full text-center py-4 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
        Cathedral Fan-Projekt — Nicht affiliert mit Original-Verlag. MIT License.
      </footer>

      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} lang={lang} />
      <GameOverModal
        isOpen={isGameOver(gameState)}
        winner={gameState.winner}
        scores={scores}
        onRestart={handleRestart}
        lang={lang}
      />
    </div>
  );
}

export default App;
