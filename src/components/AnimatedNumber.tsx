import { useEffect, useRef, useState, type ReactNode } from 'react';
import { formatNum } from '../utils/format';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  minDecimals?: number;
  suffix?: ReactNode;
  duration?: number;
  className?: string;
}

/**
 * Smooth 120Hz rAF-interpolated number display with exponential ease-out.
 */
export function AnimatedNumber({
  value,
  decimals = 2,
  minDecimals = 0,
  suffix = '',
  duration = 320,
  className = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = fromRef.current;
    const endVal = value;
    if (!Number.isFinite(endVal) || Math.abs(endVal - startVal) < 1e-6) {
      fromRef.current = endVal;
      setDisplay(endVal);
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Expo ease-out for silky financial rolling
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = startVal + (endVal - startVal) * eased;
      fromRef.current = current;
      setDisplay(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = endVal;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return (
    <span className={`tabular-nums animated-num ${className}`.trim()}>
      {formatNum(display, decimals, minDecimals)}
      {typeof suffix === 'string' ? (suffix ? `\u00A0${suffix}` : '') : suffix}
    </span>
  );
}
