import React from 'react';
import { translations, Language } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const RulesModal: React.FC<Props> = ({ isOpen, onClose, lang }) => {
  if (!isOpen) return null;
  const t = translations[lang];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-2xl font-bold">{t.rules}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 text-xl font-bold px-2">×</button>
        </div>
        <div className="space-y-4 text-sm leading-relaxed">
          <h3 className="font-semibold text-lg">Spielziel</h3>
          <p>Platziere alle deine Gebäude innerhalb der Stadtmauern und versuche gleichzeitig, den Gegner am selben zu hindern.</p>
          <h3 className="font-semibold text-lg">Ablauf</h3>
          <p>Licht beginnt und setzt die neutrale Kathedrale. Danach wechseln sich die Spieler ab, jeweils einen Stein zu setzen.</p>
          <h3 className="font-semibold text-lg">Territorium & Eroberung</h3>
          <p>Umschließe lückenlos (Wand an Wand, nur orthogonal) ein Gebiet, das maximal 1 gegnerischen Stein oder die Kathedrale enthält. Das Gebiet wird deins, gefangene Steine werden entfernt.</p>
          <h3 className="font-semibold text-lg">Spielende</h3>
          <p>Wer zuerst alle Steine setzt oder wer am Ende die wenigsten unplatzierten Quadrate hat, gewinnt.</p>
        </div>
        <div className="mt-6 text-right">
          <button onClick={onClose} className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition">{t.close}</button>
        </div>
      </div>
    </div>
  );
};
