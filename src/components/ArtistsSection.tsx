import { useState, type MouseEvent } from 'react';
import { X } from 'lucide-react';
import { TATTOO_STYLES } from '../data/studioData';
import { formatInr } from '../utils/studioLogic';
import type { Artist } from '../types/studio';
import { prefersReducedMotion } from '../utils/webgl';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';

interface ArtistsSectionProps {
  artists: Artist[];
  onBookWithArtist: (artistId: string) => void;
}

function ArtistTiltCard({
  artist,
  onSelect,
}: {
  artist: Artist;
  onSelect: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: -(ny - 0.5) * 9,
      ry: (nx - 0.5) * 9,
      gx: nx * 100,
      gy: ny * 100,
      active: true,
    });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const specialtyLabels = artist.specialties
    .map((sid) => TATTOO_STYLES.find((s) => s.id === sid)?.name || sid)
    .join(' · ');

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group relative text-left bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/65 flex flex-col cursor-pointer w-full h-full overflow-hidden hover:shadow-[0_26px_60px_rgba(0,0,0,0.65)]"
    >
      {/* Dynamic specular glare following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 0.2 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(237,230,217,0.55) 0%, rgba(176,141,87,0.16) 28%, transparent 62%)`,
        }}
      />

      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#191817]">
        <img
          src={artist.portraitImage}
          alt={`Portfolio work by ${artist.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#141312] via-transparent to-transparent"
        />
      </div>

      <div className="relative z-10 p-6 flex-1 flex flex-col">
        <p className="text-xs text-[#B08D57]">{specialtyLabels}</p>
        <h3 className="mt-2 font-display text-2xl text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
          {artist.name}
        </h3>
        <p className="mt-1 text-xs text-[#9E968A]">
          {artist.role} · {artist.experienceYears} yrs
        </p>
        <p className="mt-4 text-sm text-[#CFC6B8] leading-relaxed line-clamp-3 flex-1">
          {artist.bio}
        </p>
        <div className="mt-5 pt-4 border-t border-[#EDE6D9]/10 flex items-center justify-between text-xs">
          <span className="text-[#9E968A]">{artist.availability}</span>
          <span className="text-[#EDE6D9] group-hover:text-[#B08D57] group-hover:translate-x-1 transition-all">
            View Profile →
          </span>
        </div>
      </div>
    </button>
  );
}

export default function ArtistsSection({ artists, onBookWithArtist }: ArtistsSectionProps) {
  const [activeArtist, setActiveArtist] = useState<Artist | null>(null);
  const visibleArtists = artists.filter((a) => a.active);

  return (
    <section id="artists" className="py-24 md:py-32 bg-[#0B0B0B] border-t border-[#EDE6D9]/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <Reveal className="max-w-2xl mb-14">
          <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-3">
            03. Resident Atelier
          </p>
          <KineticHeading
            text="Meet the"
            accentText="Artists"
            className="text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1]"
          />
          <p className="mt-3 text-sm text-[#9E968A]">
            Pravin is featured directly from Google client reviews. Additional artist slots and rates are samples you can edit in the Admin Console.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {visibleArtists.map((artist, idx) => (
            <Reveal key={artist.id} delayMs={idx * 100} variant="scale">
              <ArtistTiltCard
                artist={artist}
                onSelect={() => setActiveArtist(artist)}
              />
            </Reveal>
          ))}
        </div>
      </div>

      {/* Artist Profile Modal */}
      {activeArtist && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Profile for ${activeArtist.name}`}
          className="fixed inset-0 z-[70] bg-black/82 flex items-center justify-center p-4 md:p-6 overflow-y-auto"
          onClick={() => setActiveArtist(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-[#141312] border border-[#EDE6D9]/20 p-6 md:p-8 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveArtist(null)}
              aria-label="Close artist profile"
              className="absolute top-5 right-5 w-10 h-10 border border-[#EDE6D9]/20 hover:border-[#B08D57] text-[#EDE6D9] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={18} />
            </button>

            <div className="pr-12">
              <p className="text-xs tracking-[0.2em] text-[#B08D57]">
                {activeArtist.role} · {activeArtist.experienceYears} years experience
              </p>
              <h3 className="mt-2 font-display text-3xl text-[#EDE6D9]">
                {activeArtist.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#CFC6B8]">
                {activeArtist.bio}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9E968A]">
                <span>Availability: {activeArtist.availability}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#EDE6D9]">
                  Rate guide: {formatInr(activeArtist.hourlyRateRs)}/hr
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {activeArtist.portfolioImages.map((item) => (
                <figure key={item.title} className="group bg-[#0E0D0C] border border-[#EDE6D9]/10 overflow-hidden">
                  <div className="aspect-[3/4] overflow-hidden">
                    <img
                      src={item.src}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="p-3">
                    <p className="text-xs text-[#EDE6D9]">{item.title}</p>
                    <p className="text-[11px] text-[#9E968A]">{item.style}</p>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveArtist(null)}
                className="px-5 py-2.5 border border-[#EDE6D9]/20 text-xs text-[#CFC6B8] hover:text-[#EDE6D9] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = activeArtist.id;
                  setActiveArtist(null);
                  onBookWithArtist(id);
                }}
                className="px-6 py-2.5 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-xs font-medium tracking-wide cursor-pointer"
              >
                Book with this artist
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
