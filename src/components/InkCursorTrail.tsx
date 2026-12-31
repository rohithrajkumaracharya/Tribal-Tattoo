import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/webgl';

interface InkParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  crimson: boolean;
}

export default function InkCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    // Skip on coarse pointer (touch phones)
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let active = true;
    const particles: InkParticle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let lastX = -100;
    let lastY = -100;
    const onMove = (e: MouseEvent) => {
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dist < 6) return;
      lastX = e.clientX;
      lastY = e.clientY;
      particles.push({
        x: e.clientX,
        y: e.clientY,
        r: 2 + Math.random() * 2.5,
        alpha: 0.28,
        crimson: Math.random() > 0.78,
      });
      if (particles.length > 44) particles.shift();
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const draw = () => {
      if (!active) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.alpha -= 0.011;
        p.r += 0.08;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.crimson
          ? `rgba(158, 27, 27, ${p.alpha})`
          : `rgba(237, 230, 217, ${p.alpha * 0.45})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 hidden md:block"
    />
  );
}
