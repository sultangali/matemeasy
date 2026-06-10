import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { gamificationApi } from '@/services/gamification';

/**
 * Plan §2.8.6 — typing "π" into any input pops a cake (emoji confetti) and
 * grants the hidden achievement once.
 */
export function useEasterEgg() {
  useEffect(() => {
    let fired = false;
    const onInput = (e) => {
      const v = e.target?.value;
      if (typeof v === 'string' && v.includes('π') && !fired) {
        fired = true;
        const cake = confetti.shapeFromText ? confetti.shapeFromText({ text: '🍰', scalar: 3 }) : null;
        confetti({
          particleCount: 30,
          spread: 60,
          scalar: 2.5,
          origin: { y: 0.6 },
          ...(cake ? { shapes: [cake] } : {}),
        });
        gamificationApi.piEasterEgg().catch(() => {});
        setTimeout(() => {
          fired = false;
        }, 5000);
      }
    };
    document.addEventListener('input', onInput, true);
    return () => document.removeEventListener('input', onInput, true);
  }, []);
}
