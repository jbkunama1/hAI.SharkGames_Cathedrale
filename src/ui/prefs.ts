import { useEffect, useState } from 'react';
import { BotLevel } from '../bots/bot';
import { Player } from '../engine/types';
import { Language } from '../i18n/translations';

export type Seat = 'human' | BotLevel;
export type Theme = 'system' | 'light' | 'dark';

export interface Prefs {
  lang: Language;
  theme: Theme;
  sound: boolean;
  seats: Record<Player, Seat>;
  rulesSeen: boolean;
}

const KEY = 'domstadt_prefs_v1';
const DEFAULTS: Prefs = {
  lang: typeof navigator !== 'undefined' && navigator.language?.startsWith('en') ? 'en' : 'de',
  theme: 'system',
  sound: false,
  seats: { light: 'human', dark: 'medium' },
  rulesSeen: false,
};

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* ignorieren */
  }
  return DEFAULTS;
}

export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(load);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  }, [prefs]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1c1917' : '#7c2d12');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [prefs.theme]);
  useEffect(() => {
    document.documentElement.lang = prefs.lang;
  }, [prefs.lang]);
  return [prefs, (patch: Partial<Prefs>) => setPrefs(p => ({ ...p, ...patch }))] as const;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
