import { useEffect, useRef, useState } from 'react';

// Smooth count-up from 0 to target on mount, with an `expo.out`-like curve.
// Returns the current displayed integer.
export function useAnimatedCount(target, { duration = 900, delay = 0 } = {}) {
  const [value, setValue] = useState(0);
  const rafRef = useRef(0);
  const startedRef = useRef(0);

  useEffect(() => {
    if (typeof target !== 'number' || Number.isNaN(target)) {
      setValue(target ?? 0);
      return;
    }

    let cancelled = false;
    const start = performance.now() + delay;
    startedRef.current = start;

    const tick = (now) => {
      if (cancelled) return;
      if (now < start) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - start) / duration);
      // expo.out
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setValue(Math.round(target * eased));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return value;
}

export default useAnimatedCount;
