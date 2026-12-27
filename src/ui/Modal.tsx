import React, { useEffect, useRef } from 'react';

/** Barrierearmer Dialog mit Fokusübernahme und Esc zum Schließen. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
        className="modal-in max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-stone-900 shadow-2xl outline-none dark:bg-stone-800 dark:text-stone-100"
      >
        <h2 className="mb-3 text-xl font-extrabold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
