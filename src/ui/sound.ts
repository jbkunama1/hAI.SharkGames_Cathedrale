let ctx: AudioContext | null = null;

/** Kurze synthetische Töne (keine Audiodateien). */
export function playSound(kind: 'place' | 'capture' | 'win', enabled: boolean) {
  if (!enabled || typeof AudioContext === 'undefined') return;
  ctx ??= new AudioContext();
  const notes = kind === 'place' ? [440] : kind === 'capture' ? [523, 392] : [523, 659, 784];
  notes.forEach((f, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const t = ctx!.currentTime + i * 0.12;
    osc.frequency.value = f;
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}
