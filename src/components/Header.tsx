import React from 'react';
import { translations, Language } from '../i18n/translations';
import { Player } from '../engine/types';

interface Props {
  lang: Language;
  setLang: (lang: Language) => void;
  scores: { light: number; dark: number };
  currentTurn: Player;
  phase: string;
  onOpenRules: () => void;
  onRestart: () => void;
  gameMode: 'pvp' | 'pve';
  setGameMode: (mode: 'pvp' | 'pve') => void;
  botLevel: string;
  setBotLevel: (level: any) => void;
}

export const Header: React.FC<Props> = ({
  lang,
  setLang,
  scores,
  currentTurn,
  phase,
  onOpenRules,
  onRestart,
  gameMode,
  setGameMode,
  botLevel,
  setBotLevel,
}) => {
  const t = translations[lang];

  return (
    <header className="w-full bg-white dark:bg-slate-800 shadow-md py-3 px-6 flex flex-wrap justify-between items-center gap-4">
      <div className="flex items-center gap-3">
        <div className="text-2xl font-black text-amber-700 dark:text-amber-500 tracking-wider">CATHEDRAL</div>
        <div className="text-xs bg-amber-100 dark:bg-slate-700 text-amber-800 dark:text-amber-300 font-semibold px-2.5 py-1 rounded-full">
          {phase === 'INIT_CATHEDRAL' ? t.placeCathedral : `${t.turn}: ${currentTurn === 'light' ? t.lightPlayer : t.darkPlayer}`}
        </div>
      </div>

      <div className="flex items-center gap-6 text-sm font-medium">
        <div className="flex gap-4 bg-slate-100 dark:bg-slate-700 px-4 py-2 rounded-xl">
          <div>⚪ {t.lightPlayer}: <span className="font-bold">{scores.light}</span></div>
          <div>⚫ {t.darkPlayer}: <span className="font-bold">{scores.dark}</span></div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={gameMode}
            onChange={(e) => setGameMode(e.target.value as any)}
            className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold border-none cursor-pointer"
          >
            <option value="pvp">{t.pvp}</option>
            <option value="pve">{t.pve}</option>
          </select>

          {gameMode === 'pve' && (
            <select
              value={botLevel}
              onChange={(e) => setBotLevel(e.target.value as any)}
              className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold border-none cursor-pointer"
            >
              <option value="easy">{t.easy}</option>
              <option value="medium">{t.medium}</option>
              <option value="hard">{t.hard}</option>
            </select>
          )}

          <button
            onClick={() => setLang(lang === 'de' ? 'en' : 'de')}
            className="bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition"
          >
            {lang.toUpperCase()}
          </button>

          <button
            onClick={onOpenRules}
            className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"
          >
            {t.rules}
          </button>

          <button
            onClick={onRestart}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"
          >
            {t.restart}
          </button>
        </div>
      </div>
    </header>
  );
};
