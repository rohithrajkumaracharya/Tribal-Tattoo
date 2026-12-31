import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/webgl';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';
import CountUpStat from './CountUpStat';

export default function InkStorySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(prefersReducedMotion() ? 1 : 0.15);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }

    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const raw = (vh * 0.85 - rect.top) / (rect.height + vh * 0.35);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const dropY = 20 + Math.min(1, progress * 1.9) * 145;
  const spreadScale = Math.max(0.2, Math.min(1, (progress - 0.15) * 1.6));
  const strokeDashOffset = Math.max(0, 620 - progress * 720);

  return (
    <section
      id="ink-story"
      ref={sectionRef}
      className="relative py-24 md:py-32 bg-[#0B0B0B] border-t border-[#EDE6D9]/10 paper-grain overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Scroll-driven ink drop & self-drawing line art */}
        <Reveal variant="scale" className="lg:col-span-5 flex items-center justify-center">
          <div className="group relative w-full max-w-[380px] aspect-square border border-[#EDE6D9]/12 hover:border-[#B08D57]/45 bg-[#11100F] flex items-center justify-center transition-colors duration-500">
            {/* Corner stencil registration marks */}
            <span aria-hidden="true" className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#B08D57]/60" />
            <span aria-hidden="true" className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#B08D57]/60" />
            <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#B08D57]/60" />
            <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#B08D57]/60" />

            <svg
              viewBox="0 0 320 320"
              className="w-[88%] h-[88%] transition-transform duration-700 group-hover:scale-[1.03]"
              fill="none"
              aria-label="Scroll-driven ink drop forming geometric Mysuru line art"
            >
              {/* Falling ink droplet */}
              <path
                d={`M160 ${dropY - 18} C166 ${dropY - 4} 170 ${dropY + 4} 160 ${dropY + 12} C150 ${dropY + 4} 154 ${dropY - 4} 160 ${dropY - 18} Z`}
                fill="#9E1B1B"
                opacity={progress < 0.55 ? 0.95 : Math.max(0, 1 - (progress - 0.55) * 2.5)}
              />

              {/* Spreading ink pool ripples */}
              <circle
                cx="160"
                cy="160"
                r={26 + spreadScale * 76}
                stroke="#9E1B1B"
                strokeWidth="1"
                opacity={0.18 + spreadScale * 0.28}
              />
              <circle
                cx="160"
                cy="160"
                r={12 + spreadScale * 44}
                fill="#9E1B1B"
                opacity={0.08 + spreadScale * 0.16}
              />

              {/* Self-drawing architectural lotus mandala */}
              <g
                stroke="#EDE6D9"
                strokeWidth="1.4"
                strokeDasharray="620"
                strokeDashoffset={strokeDashOffset}
              >
                <circle cx="160" cy="160" r="118" />
                <polygon points="160,36 264,160 160,284 56,160" />
                <polygon points="160,54 246,160 160,266 74,160" stroke="#B08D57" />
                <circle cx="160" cy="160" r="68" />
                <line x1="160" y1="22" x2="160" y2="298" stroke="#9E968A" strokeWidth="0.8" />
                <line x1="22" y1="160" x2="298" y2="160" stroke="#9E968A" strokeWidth="0.8" />
              </g>

              <circle
                cx="160"
                cy="160"
                r={5}
                fill="#B08D57"
                opacity={Math.min(1, progress * 1.4)}
              />
            </svg>
          </div>
        </Reveal>

        {/* Atelier narrative */}
        <div className="lg:col-span-7 space-y-6">
          <Reveal delayMs={60}>
            <p className="text-xs tracking-[0.22em] text-[#B08D57]">
              01. The Ink Story
            </p>
          </Reveal>
          <KineticHeading
            text="One drop. Zero rush."
            accentText="Built with detail."
            className="text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.12]"
          />
          <Reveal delayMs={200}>
            <p className="text-[15px] md:text-base leading-relaxed text-[#CFC6B8] max-w-[62ch]">
              Located at #142, Kalidasa Rd near Chandrakala Hospital in Jayalakshmipuram, Tribal Tattoo Mysore is a hygienic, artistically styled studio offering custom tattoo designs and piercing services. Every session starts by listening closely to your requirements and recommending patterns that suit your skin and flow.
            </p>
          </Reveal>
          <Reveal delayMs={270}>
            <p className="text-[15px] md:text-base leading-relaxed text-[#9E968A] max-w-[62ch]">
              From Polynesian tribal work, realism, fine line, and delicate dot work to cover-ups, reworkings, watercolor, tattoo removal, piercings, and tattoo training, every detail is handled in a clean, soothing studio environment.
            </p>
          </Reveal>

          <Reveal delayMs={340}>
            <div className="pt-6 border-t border-[#EDE6D9]/12 grid grid-cols-3 gap-6 max-w-lg">
              <div className="group transition-transform duration-300 hover:-translate-y-1">
                <p className="font-display text-2xl md:text-3xl text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
                  <CountUpStat target={4.9} decimals={1} />
                </p>
                <p className="text-xs text-[#9E968A] mt-1">Google Rating</p>
              </div>
              <div className="group transition-transform duration-300 hover:-translate-y-1">
                <p className="font-display text-2xl md:text-3xl text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
                  <CountUpStat target={619} />
                </p>
                <p className="text-xs text-[#9E968A] mt-1">Client Reviews</p>
              </div>
              <div className="group transition-transform duration-300 hover:-translate-y-1">
                <p className="font-display text-2xl md:text-3xl text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
                  <CountUpStat target={25} suffix="+" />
                </p>
                <p className="text-xs text-[#9E968A] mt-1">Services & Styles</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
