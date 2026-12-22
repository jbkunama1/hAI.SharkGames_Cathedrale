import React from 'react';
import { translations, Language } from '../i18n/translations';
import { Player } from '../engine/types';

interface Props {
  isOpen: boolean;
  winner: Player | 'draw' | null;
  scores: { light: number; dark: number };
  onRestart: () => void;
  lang: Language;
}

export const GameOverModal: React.FC<Props> = ({ isOpen, winner, scores, onRestart, lang }) => {
  if (!isOpen) return null;
  const t = translations[lang];

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl max-w-md w-full p-8 shadow-2xl text-center">
        <h2 className="text-3xl font-extrabold mb-2 text-amber-600 dark:text-amber-400">{t.gameOver}</h2>
        <p className="text-xl font-semibold mb-6">
          {winner === 'draw' ? t.draw : `${t.winner}: ${winner === 'light' ? t.lightPlayer : t.darkPlayer}`}
        </p>
        <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-xl mb-6 flex justify-around">
          <div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-300">{t.lightPlayer}</div>
            <div className="text-2xl font-bold">{scores.light}</div>
          </div>
          <div className="border-r border-slate-300 dark:border-slate-600"></div>
          <div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-300">{t.darkPlayer}</div>
            <div className="text-2xl font-bold">{scores.dark}</div>
          </div>
        </div>
        <button
          onClick={onRestart}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition transform active:scale-95"
        >
          {t.playAgain}
        </button>
      </div>
    </div>
  );
};
