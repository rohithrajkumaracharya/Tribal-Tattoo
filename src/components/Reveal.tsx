import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../utils/webgl';

type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'clip';

interface RevealProps {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delayMs?: number;
  threshold?: number;
}

const VARIANT_HIDDEN: Record<RevealVariant, string> = {
  up: 'opacity-0 translate-y-7',
  left: 'opacity-0 -translate-x-8',
  right: 'opacity-0 translate-x-8',
  scale: 'opacity-0 scale-[0.94] translate-y-4',
  clip: 'opacity-0 translate-y-5',
};

const VARIANT_VISIBLE: Record<RevealVariant, string> = {
  up: 'opacity-100 translate-y-0',
  left: 'opacity-100 translate-x-0',
  right: 'opacity-100 translate-x-0',
  scale: 'opacity-100 scale-100 translate-y-0',
  clip: 'opacity-100 translate-y-0',
};

export default function Reveal({
  children,
  className = '',
  variant = 'up',
  delayMs = 0,
  threshold = 0.14,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, visible]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        visible ? VARIANT_VISIBLE[variant] : VARIANT_HIDDEN[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}
