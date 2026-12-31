import { useRef, useState, type PointerEvent } from 'react';
import { STUDIO_IMAGES } from '../data/studioData';
import type { ReviewItem } from '../types/studio';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';

interface ReviewsHealedSectionProps {
  reviews: ReviewItem[];
}

export default function ReviewsHealedSection({ reviews }: ReviewsHealedSectionProps) {
  const [splitPct, setSplitPct] = useState(50);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromPointer = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = Math.round(((clientX - rect.left) / rect.width) * 100);
    setSplitPct(Math.max(5, Math.min(95, next)));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section
      id="reviews"
      className="py-24 md:py-32 bg-[#0E0D0C] border-t border-[#EDE6D9]/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Interactive Fresh vs Healed Comparison Slider (direct drag + range input) */}
          <Reveal variant="left" className="lg:col-span-6 space-y-4">
            <p className="text-xs tracking-[0.22em] text-[#B08D57]">
              07. Proof in Healed Skin
            </p>
            <KineticHeading
              text="Fresh vs. Healed"
              accentText="Slider"
              className="text-[clamp(1.9rem,3.2vw,2.7rem)] leading-[1.12]"
            />

            <div
              ref={frameRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="group relative w-full aspect-[4/3] overflow-hidden border border-[#EDE6D9]/15 hover:border-[#B08D57]/55 bg-[#141312] select-none cursor-ew-resize touch-none transition-colors"
            >
              {/* Base: Fresh Day 1 */}
              <img
                src={STUDIO_IMAGES.blackwork}
                alt="Fresh blackwork mandala tattoo on Day 1"
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              {/* Clipped: Illustrative Healed 12 months */}
              <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                <img
                  src={STUDIO_IMAGES.blackwork}
                  alt="Illustrative healed appearance of blackwork mandala after settling"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-cover"
                  style={{ filter: 'contrast(0.86) saturate(0.76) brightness(1.04) blur(0.45px)' }}
                />
              </div>

              {/* Divider line */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-[2px] bg-[#EDE6D9] pointer-events-none"
                style={{ left: `${splitPct}%` }}
              >
                <div className="w-9 h-9 rounded-full bg-[#0B0B0B]/95 border border-[#B08D57] text-[#EDE6D9] text-xs font-mono flex items-center justify-center -translate-x-1/2 translate-y-[calc(38vh*0.45)] sm:translate-y-32 shadow-[0_0_20px_rgba(176,141,87,0.35)] transition-transform group-hover:scale-110">
                  ⇄
                </div>
              </div>

              <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#0B0B0B]/88 text-[11px] text-[#EDE6D9] pointer-events-none">
                Healed (Illustrative)
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#0B0B0B]/88 text-[11px] text-[#B08D57] pointer-events-none">
                Fresh · Day 1
              </span>
            </div>

            <label className="flex items-center gap-4">
              <span className="text-xs text-[#9E968A] whitespace-nowrap">Compare</span>
              <input
                type="range"
                min={5}
                max={95}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="ink-slider flex-1"
                aria-label="Fresh versus healed comparison slider"
              />
              <span className="font-mono tabular-nums text-xs text-[#EDE6D9] w-10 text-right">
                {splitPct}%
              </span>
            </label>
            <p className="text-[11px] text-[#9E968A]">
              Drag directly across the photo or slide above. Optical simulation shown on studio imagery.
            </p>
          </Reveal>

          {/* Google Reviews Summary & Excerpts */}
          <div className="lg:col-span-6 space-y-6">
            <Reveal variant="right">
              <div className="bg-[#141312] border border-[#EDE6D9]/12 p-5 space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EDE6D9]/10 pb-4">
                  <div>
                    <h3 className="font-display text-2xl text-[#EDE6D9]">
                      Google review summary
                    </h3>
                    <p className="text-xs text-[#9E968A] mt-1">
                      Tribal Tattoo Mysore · ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-3xl text-[#EDE6D9] tabular-nums leading-none">
                      4.9 <span className="text-[#B08D57] text-xl">★</span>
                    </p>
                    <p className="text-xs font-mono tabular-nums text-[#B08D57] mt-1">
                      (619)
                    </p>
                  </div>
                </div>

                {/* 5-4-3-2-1 visual distribution reflecting a 4.9 average */}
                <div className="space-y-1.5" aria-label="Rating summary: 4.9 out of 5 stars across 619 Google reviews">
                  {[
                    { stars: 5, widthClass: 'w-[94%]' },
                    { stars: 4, widthClass: 'w-[5%]' },
                    { stars: 3, widthClass: 'w-[1%]' },
                    { stars: 2, widthClass: 'w-0' },
                    { stars: 1, widthClass: 'w-0' },
                  ].map((row) => (
                    <div key={row.stars} className="flex items-center gap-3 text-xs">
                      <span className="font-mono tabular-nums text-[#9E968A] w-3">
                        {row.stars}
                      </span>
                      <div className="flex-1 h-1.5 bg-[#EDE6D9]/10 overflow-hidden">
                        <div className={`h-full bg-[#B08D57] ${row.widthClass}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="space-y-4">
              {reviews.map((rev, idx) => (
                <Reveal key={rev.id} delayMs={90 + idx * 90} variant="right">
                  <blockquote
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
                    }}
                    className="spotlight-card group bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/55 p-5 space-y-2.5 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <p className="text-sm leading-relaxed text-[#EDE6D9]/92">
                      “{rev.quote}”
                    </p>
                    <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9E968A] pt-2 border-t border-[#EDE6D9]/10">
                      <span>{rev.clientLabel} · {rev.rating.toFixed(1)} ★</span>
                      <span className="text-[#B08D57]/90">{rev.pieceStyle}</span>
                    </footer>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
