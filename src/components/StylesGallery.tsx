import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TATTOO_STYLES } from '../data/studioData';
import { formatInr } from '../utils/studioLogic';
import type { TattooStyleId } from '../types/studio';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';
import PortfolioMarquee from './PortfolioMarquee';

interface StylesGalleryProps {
  onTryStyleInLab: (style: TattooStyleId) => void;
  onBookStyle: (style: TattooStyleId) => void;
}

export default function StylesGallery({ onTryStyleInLab, onBookStyle }: StylesGalleryProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [galleryPct, setGalleryPct] = useState(20);

  const updateProgress = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setGalleryPct(100);
      return;
    }
    setGalleryPct(Math.max(12, Math.min(100, (el.scrollLeft / max) * 100)));
  };

  useEffect(() => {
    updateProgress();
    window.addEventListener('resize', updateProgress);
    return () => window.removeEventListener('resize', updateProgress);
  }, []);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 390, behavior: 'smooth' });
  };

  return (
    <section
      id="styles"
      className="py-24 md:py-32 bg-[#0E0D0C] border-t border-[#EDE6D9]/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-3">
              02. Five Rooms of Craft
            </p>
            <KineticHeading
              text="Signature Tattoo"
              accentText="Styles"
              className="text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              className="w-11 h-11 border border-[#EDE6D9]/20 hover:border-[#B08D57] hover:bg-[#B08D57]/10 text-[#EDE6D9] flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              aria-label="Previous style room"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              className="w-11 h-11 border border-[#EDE6D9]/20 hover:border-[#B08D57] hover:bg-[#B08D57]/10 text-[#EDE6D9] flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              aria-label="Next style room"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </Reveal>

        {/* Horizontal 3D perspective style rooms */}
        <div
          ref={trackRef}
          onScroll={updateProgress}
          className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-5"
          style={{ perspective: '1200px' }}
        >
          {TATTOO_STYLES.map((room, idx) => (
            <Reveal
              key={room.id}
              delayMs={idx * 75}
              variant="scale"
              className="snap-start shrink-0 w-[84vw] sm:w-[360px] lg:w-[390px]"
            >
              <article className="group relative h-full bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/55 flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_rgba(0,0,0,0.65)]">
                {/* Gold hover accent bar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#9E1B1B] via-[#B08D57] to-[#9E1B1B] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left z-10"
                />

                <div className="relative aspect-[3/4] overflow-hidden bg-[#191817]">
                  <img
                    src={room.image}
                    alt={room.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#141312] via-[#141312]/20 to-transparent"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-mono tabular-nums text-[#B08D57]">
                      Room {room.roomNumber}
                    </span>
                    <span className="text-[#EDE6D9]/90 font-mono tabular-nums">
                      From {formatInr(room.startingPriceRs)}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-display text-2xl text-[#EDE6D9] tracking-wide group-hover:text-[#B08D57] transition-colors">
                    {room.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#9E968A]">
                    {room.subtitle} · {room.sessionRange}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#CFC6B8] flex-1">
                    {room.description}
                  </p>

                  <div className="mt-6 pt-4 border-t border-[#EDE6D9]/10 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onTryStyleInLab(room.id)}
                      className="flex-1 px-4 py-2.5 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-xs font-medium tracking-wide transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                    >
                      Try in Ink Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookStyle(room.id)}
                      className="px-4 py-2.5 border border-[#EDE6D9]/20 hover:border-[#B08D57] hover:bg-[#B08D57]/10 text-[#EDE6D9] text-xs tracking-wide transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Live horizontal track indicator */}
        <div className="mt-4 flex items-center gap-4">
          <div className="h-[2px] flex-1 bg-[#EDE6D9]/12 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#9E1B1B] to-[#B08D57] transition-[width] duration-150"
              style={{ width: `${galleryPct}%` }}
            />
          </div>
          <span className="font-mono text-[11px] text-[#9E968A] whitespace-nowrap">
            Swipe / Scroll Rooms
          </span>
        </div>

        {/* Opposite-direction infinite moving portfolio marquee & specialty ticker */}
        <PortfolioMarquee onSelectStyle={onTryStyleInLab} />
      </div>
    </section>
  );
}
