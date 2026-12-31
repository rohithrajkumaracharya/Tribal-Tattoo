import { STUDIO_IMAGES, STUDIO_INFO } from '../data/studioData';
import type { TattooStyleId } from '../types/studio';

interface PortfolioMarqueeProps {
  onSelectStyle: (style: TattooStyleId) => void;
}

interface MarqueeTile {
  id: string;
  src: string;
  label: string;
  caption: string;
  styleId: TattooStyleId;
}

const ROW_TOP: MarqueeTile[] = [
  {
    id: 'm-bw-1',
    src: STUDIO_IMAGES.blackwork,
    label: 'Polynesian Tribal',
    caption: 'Geometry & dot work',
    styleId: 'blackwork',
  },
  {
    id: 'm-fl-1',
    src: STUDIO_IMAGES.fineline,
    label: 'Fine Line',
    caption: 'Single-needle restraint',
    styleId: 'fineline',
  },
  {
    id: 'm-re-1',
    src: STUDIO_IMAGES.realism,
    label: 'Black & Grey Realism',
    caption: 'Deep shadow blending',
    styleId: 'realism',
  },
  {
    id: 'm-jp-1',
    src: STUDIO_IMAGES.japanese,
    label: 'Neo Traditional',
    caption: 'Bold flow & color hints',
    styleId: 'japanese',
  },
];

const ROW_BOTTOM: MarqueeTile[] = [
  {
    id: 'm-lt-1',
    src: STUDIO_IMAGES.lettering,
    label: 'Custom Lettering',
    caption: 'Hand-drawn scripts',
    styleId: 'lettering',
  },
  {
    id: 'm-at-1',
    src: STUDIO_IMAGES.atelier,
    label: 'Sterile Studio Setup',
    caption: 'Single-use cartridges',
    styleId: 'blackwork',
  },
  {
    id: 'm-re-2',
    src: STUDIO_IMAGES.realism,
    label: 'Cover-Ups & Reworks',
    caption: 'Layered transformations',
    styleId: 'realism',
  },
  {
    id: 'm-fl-2',
    src: STUDIO_IMAGES.fineline,
    label: 'Delicate Lineart',
    caption: 'First-timer friendly',
    styleId: 'fineline',
  },
];

function MarqueeRow({
  items,
  direction,
  onSelectStyle,
}: {
  items: MarqueeTile[];
  direction: 'left' | 'right';
  onSelectStyle: (style: TattooStyleId) => void;
}) {
  // Duplicate array so CSS translateX(-50%) loops seamlessly with zero jump
  const doubled = [...items, ...items];

  return (
    <div className="group/row relative overflow-hidden">
      <div
        className={`flex gap-4 w-max ${
          direction === 'left' ? 'marquee-track-left' : 'marquee-track-right'
        } group-hover/row:[animation-play-state:paused]`}
      >
        {doubled.map((tile, idx) => (
          <button
            key={`${tile.id}-${idx}`}
            type="button"
            onClick={() => onSelectStyle(tile.styleId)}
            className="group/tile relative shrink-0 w-[230px] sm:w-[270px] aspect-[16/10] bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/70 overflow-hidden cursor-pointer text-left transition-all duration-300"
            aria-label={`Explore ${tile.label} in Ink Lab`}
          >
            <img
              src={tile.src}
              alt={tile.label}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover opacity-80 group-hover/tile:opacity-100 group-hover/tile:scale-110 transition-all duration-700"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/92 via-[#0B0B0B]/25 to-transparent"
            />
            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
              <div>
                <p className="font-display text-sm text-[#EDE6D9] group-hover/tile:text-[#B08D57] transition-colors">
                  {tile.label}
                </p>
                <p className="text-[11px] text-[#9E968A]">{tile.caption}</p>
              </div>
              <span className="text-xs text-[#B08D57] opacity-0 group-hover/tile:opacity-100 -translate-x-1 group-hover/tile:translate-x-0 transition-all duration-300">
                →
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Opposite-direction infinite portfolio strip + architectural specialty ticker.
 * Inspired by kinetic studio showcase carousels while preserving zero-pill obsidian styling.
 */
export default function PortfolioMarquee({ onSelectStyle }: PortfolioMarqueeProps) {
  const tickerItems = [...STUDIO_INFO.allServices, ...STUDIO_INFO.allServices];

  return (
    <div className="mt-16 pt-12 border-t border-[#EDE6D9]/10 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-xs tracking-[0.22em] text-[#B08D57] uppercase">
          Work in Motion · Hover to Pause
        </p>
        <p className="text-xs text-[#9E968A]">
          Tap any study to test in the 3D Ink Lab
        </p>
      </div>

      {/* Edge fade masks so marquee strips dissolve into the dark studio canvas */}
      <div className="relative -mx-6 md:-mx-10 space-y-4 overflow-hidden marquee-edge-fade">
        <MarqueeRow items={ROW_TOP} direction="left" onSelectStyle={onSelectStyle} />
        <MarqueeRow items={ROW_BOTTOM} direction="right" onSelectStyle={onSelectStyle} />
      </div>

      {/* Continuous architectural specialty text ticker */}
      <div className="mt-8 border-y border-[#EDE6D9]/10 py-3 overflow-hidden marquee-edge-fade -mx-6 md:-mx-10">
        <div className="flex items-center gap-8 w-max marquee-ticker-slow">
          {tickerItems.map((svc, idx) => (
            <span
              key={`${svc}-${idx}`}
              className="inline-flex items-center gap-8 whitespace-nowrap font-display text-xs tracking-[0.22em] uppercase text-[#CFC6B8]/80"
            >
              <span>{svc}</span>
              <span aria-hidden="true" className="w-1.5 h-1.5 rotate-45 bg-[#9E1B1B]" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
