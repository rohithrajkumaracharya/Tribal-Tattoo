import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/webgl';

interface CountUpStatProps {
  target: number;
  decimals?: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Counts up smoothly when entering the viewport (with reduced-motion bypass).
 */
export default function CountUpStat({
  target,
  decimals = 0,
  suffix = '',
  durationMs = 1100,
  className = '',
}: CountUpStatProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState<number>(() => (prefersReducedMotion() ? target : 0));
  const startedRef = useRef(prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }
    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const startTime = performance.now();
          const tick = (now: number) => {
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / durationMs);
            // Exponential ease-out for crisp landing
            const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
            setValue(target * eased);
            if (t < 1) {
              rafId = window.requestAnimationFrame(tick);
            } else {
              setValue(target);
            }
          };
          rafId = window.requestAnimationFrame(tick);
          io.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [target, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
