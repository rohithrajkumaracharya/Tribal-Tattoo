import { ShieldCheck } from 'lucide-react';
import { HYGIENE_ITEMS, PROCESS_STEPS, STUDIO_IMAGES } from '../data/studioData';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';

export default function ProcessHygieneSection() {
  return (
    <section
      id="process"
      className="py-24 md:py-32 bg-[#0B0B0B] border-t border-[#EDE6D9]/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-24">
        {/* Process Timeline */}
        <div>
          <Reveal className="max-w-2xl mb-14">
            <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-3">
              05. Session Rhythm
            </p>
            <KineticHeading
              text="Consult → Design → Stencil → Ink →"
              accentText="Heal"
              className="text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1]"
            />
          </Reveal>

          <div className="relative">
            {/* Decorative connecting timeline bar across desktop steps */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-[#9E1B1B] via-[#B08D57] to-[#EDE6D9]/30"
            />
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {PROCESS_STEPS.map((item, idx) => (
                <Reveal key={item.step} delayMs={idx * 90} variant="up">
                  <div className="group relative border-t border-[#EDE6D9]/20 md:border-t-0 pt-6 flex flex-col gap-3 transition-transform duration-300 hover:-translate-y-1.5">
                    <span
                      aria-hidden="true"
                      className="hidden md:block absolute -top-[4px] left-0 w-2 h-2 rounded-full bg-[#9E1B1B] ring-4 ring-[#0B0B0B] transition-all duration-300 group-hover:scale-150 group-hover:bg-[#B08D57]"
                    />
                    <span className="font-mono tabular-nums text-xs text-[#9E1B1B] group-hover:text-[#B08D57] transition-colors">
                      {item.step}
                    </span>
                    <h3 className="font-display text-xl text-[#EDE6D9]">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-[#9E968A] group-hover:text-[#CFC6B8] transition-colors">
                      {item.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* Hygiene & Safety */}
        <div
          id="hygiene"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pt-12 border-t border-[#EDE6D9]/10"
        >
          <Reveal variant="left" className="lg:col-span-5">
            <div className="group relative h-full bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/45 overflow-hidden min-h-[340px] transition-colors duration-500">
              <img
                src={STUDIO_IMAGES.atelier}
                alt="Sterile stainless tray and matte ink setup inside Tribal Tattoo Mysore, Jayalakshmipuram"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/88 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="inline-flex items-center gap-2 text-xs text-[#B08D57]">
                  <ShieldCheck size={15} />
                  <span>Sterile Station Protocol</span>
                </p>
                <p className="mt-1 text-sm text-[#EDE6D9]">
                  Every needle cartridge is opened fresh in front of you.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <Reveal delayMs={60}>
              <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-3">
                06. Hygiene & Safety
              </p>
              <KineticHeading
                text="Clinical hygiene beneath"
                accentText="the dark aesthetic."
                className="text-[clamp(1.9rem,3.2vw,2.7rem)] leading-[1.12]"
              />
            </Reveal>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {HYGIENE_ITEMS.map((item, idx) => (
                <Reveal key={item.title} delayMs={100 + idx * 80} variant="scale">
                  <div
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
                    }}
                    className="spotlight-card group h-full bg-[#141312] border border-[#EDE6D9]/10 hover:border-[#B08D57]/45 p-5 flex flex-col gap-2 transition-all duration-300 hover:-translate-y-1"
                  >
                    <h3 className="font-display text-base text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#CFC6B8]">{item.detail}</p>
                    <p className="mt-2 pt-2 border-t border-[#EDE6D9]/10 font-mono text-[10px] text-[#9E968A]">
                      {item.reference}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
