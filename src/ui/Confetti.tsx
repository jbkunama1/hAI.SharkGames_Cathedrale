import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './prefs';

const COLORS = ['#f59e0b', '#b45309', '#16a34a', '#2563eb', '#dc2626', '#f5f5f4'];

/** Konfetti per Web Animations API; entfällt bei prefers-reduced-motion. */
export function Confetti() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host || prefersReducedMotion()) return;
    const parts: HTMLElement[] = [];
    for (let i = 0; i < 90; i++) {
      const el = document.createElement('span');
      el.className = 'confetti';
      el.style.left = `${Math.random() * 100}%`;
      el.style.background = COLORS[i % COLORS.length];
      host.appendChild(el);
      parts.push(el);
      el.animate(
        [
          { transform: 'translate3d(0,-10vh,0) rotate(0deg)', opacity: 1 },
          { transform: `translate3d(${(Math.random() - 0.5) * 30}vw,105vh,0) rotate(${Math.random() * 720}deg)`, opacity: 0.9 },
        ],
        { duration: 1800 + Math.random() * 1400, delay: Math.random() * 400, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' },
      );
    }
    return () => parts.forEach(p => p.remove());
  }, []);
  return <div ref={ref} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true" />;
}
