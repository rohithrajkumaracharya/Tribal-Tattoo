import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/webgl';

interface KineticHeadingProps {
  text: string;
  accentText?: string;
  as?: 'h2' | 'h3';
  className?: string;
}

/**
 * Dual-layer scroll-fill heading:
 * Displays a faint architectural echo underneath while each word sweeps upward
 * and reveals through a clip mask as the heading enters the viewport.
 */
export default function KineticHeading({
  text,
  accentText,
  as: Tag = 'h2',
  className = '',
}: KineticHeadingProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -30px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const primaryWords = text.split(' ').filter(Boolean);
  const accentWords = accentText ? accentText.split(' ').filter(Boolean) : [];

  return (
    <div ref={ref} className="relative">
      <Tag className={`font-display ${className}`}>
        <span className="inline-flex flex-wrap gap-x-[0.28em] gap-y-[0.06em]">
          {primaryWords.map((word, idx) => (
            <span
              key={`p-${word}-${idx}`}
              className="relative inline-block overflow-hidden align-top py-[0.04em]"
            >
              {/* Dimmed echo outline word sitting behind */}
              <span
                aria-hidden="true"
                className="inline-block text-[#EDE6D9]/18 select-none"
              >
                {word}
              </span>
              {/* Crisp foreground ink word sliding & wiping into view */}
              <span
                className="inline-block absolute inset-0 py-[0.04em] text-[#EDE6D9] transition-all duration-700"
                style={{
                  transitionDelay: `${idx * 65}ms`,
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 108%, 0)',
                  opacity: shown ? 1 : 0,
                  clipPath: shown ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
                }}
              >
                {word}
              </span>
            </span>
          ))}
          {accentWords.map((word, idx) => (
            <span
              key={`a-${word}-${idx}`}
              className="relative inline-block overflow-hidden align-top py-[0.04em]"
            >
              <span
                aria-hidden="true"
                className="inline-block text-[#B08D57]/20 select-none"
              >
                {word}
              </span>
              <span
                className="inline-block absolute inset-0 py-[0.04em] text-[#B08D57] transition-all duration-700"
                style={{
                  transitionDelay: `${(primaryWords.length + idx) * 65}ms`,
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 108%, 0)',
                  opacity: shown ? 1 : 0,
                  clipPath: shown ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
                }}
              >
                {word}
              </span>
            </span>
          ))}
        </span>
      </Tag>
    </div>
  );
}
