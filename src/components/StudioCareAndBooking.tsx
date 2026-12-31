import { useState } from 'react';
import { Bookmark, ChevronDown, MapPin, Clock, Phone, Share2, MessageCircle, Navigation } from 'lucide-react';
import {
  AFTERCARE_TIMELINE,
  FAQ_ITEMS,
  FLASH_DESIGNS,
  STUDIO_INFO,
  TATTOO_STYLES,
} from '../data/studioData';
import {
  estimatePriceRange,
  formatInr,
  getHealingPhaseLabel,
} from '../utils/studioLogic';
import type { FlashDesign, TattooStyleId } from '../types/studio';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';

interface StudioCareAndBookingProps {
  reservedFlashIds: string[];
  onReserveFlash: (flash: FlashDesign) => void;
  onOpenBookingTab: (tab: 'book' | 'enquiry' | 'giftcard' | 'waitlist', prefillNotes?: string) => void;
  onOpenPortal: (tab: 'client' | 'admin') => void;
}

export default function StudioCareAndBooking({
  reservedFlashIds,
  onReserveFlash,
  onOpenBookingTab,
  onOpenPortal,
}: StudioCareAndBookingProps) {
  // Price Estimator state
  const [estStyle, setEstStyle] = useState<TattooStyleId>('blackwork');
  const [estSizeCm, setEstSizeCm] = useState<number>(12);
  const [estComplexity, setEstComplexity] = useState<'minimal' | 'detailed' | 'custom_full'>('detailed');
  const [estInk, setEstInk] = useState<'black' | 'black_and_red' | 'color'>('black');
  const [estCoverUp, setEstCoverUp] = useState<boolean>(false);

  // Aftercare day-by-day tracker state
  const [healDay, setHealDay] = useState<number>(3);

  // FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [shareCopied, setShareCopied] = useState(false);
  const [studioSaved, setStudioSaved] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('tribal_tattoo_saved_studio') === '1';
    } catch {
      return false;
    }
  });

  const handleToggleSaveStudio = () => {
    setStudioSaved((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('tribal_tattoo_saved_studio', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleShare = async () => {
    const shareText = `${STUDIO_INFO.name} — ${STUDIO_INFO.address} · ${STUDIO_INFO.phoneIntl}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: STUDIO_INFO.name, text: shareText, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${shareText} · ${window.location.href}`);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2000);
      }
    } catch {
      // cancelled share sheet
    }
  };

  const estimate = estimatePriceRange({
    style: estStyle,
    sizeCm: estSizeCm,
    complexity: estComplexity,
    inkType: estInk,
    isCoverUp: estCoverUp,
  });

  const currentAftercare =
    AFTERCARE_TIMELINE.find((p) => healDay >= p.startDay && healDay <= p.endDay) ||
    AFTERCARE_TIMELINE[0];

  return (
    <section
      id="care"
      className="py-24 md:py-32 bg-[#0B0B0B] border-t border-[#EDE6D9]/10"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-24">
        {/* Listed Studio Services */}
        <div className="space-y-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-2">
              Studio Services
            </p>
            <KineticHeading
              text="What We Offer at"
              accentText="Tribal Tattoo Mysore"
              className="text-[clamp(1.75rem,3vw,2.6rem)]"
            />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:pb-4">
            {STUDIO_INFO.services.map((svc, idx) => (
              <Reveal
                key={svc.title}
                delayMs={idx * 65}
                variant="scale"
                className={`h-full ${idx % 2 === 1 ? 'lg:translate-y-4' : ''}`}
              >
                <div
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
                  }}
                  className="spotlight-card group h-full bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/55 p-5 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                >
                  <h3 className="font-display text-lg text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#CFC6B8] flex-1">
                    {svc.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenBookingTab('book', `Service inquiry: ${svc.title}.`)
                    }
                    className="pt-3 border-t border-[#EDE6D9]/10 text-left text-xs text-[#B08D57] group-hover:text-[#EDE6D9] cursor-pointer transition-colors"
                  >
                    Enquire / Book →
                  </button>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Unboxed typographic full listing of all 25 Google-listed specialties (zero-pill discipline) */}
          <div className="pt-6 border-t border-[#EDE6D9]/10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B08D57] mb-2">
              Full Service Directory
            </p>
            <p className="text-xs sm:text-[13px] leading-7 text-[#9E968A]">
              {STUDIO_INFO.allServices.join(' · ')}
            </p>
          </div>
        </div>

        {/* 1. Price Estimator + Studio Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-[#141312] border border-[#EDE6D9]/15 hover:border-[#B08D57]/35 transition-colors p-6 md:p-8 space-y-6">
            <div>
              <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-2">
                08. Honest Estimates (Rs)
              </p>
              <KineticHeading
                text="Price Range"
                accentText="Estimator"
                className="text-[clamp(1.75rem,3vw,2.5rem)]"
              />
              <p className="mt-2 text-xs text-[#9E968A]">
                Gives an approximate range in Indian Rupees—never a fixed quote. Final pricing is confirmed after your free consultation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#CFC6B8]">Style</span>
                <select
                  value={estStyle}
                  onChange={(e) => setEstStyle(e.target.value as TattooStyleId)}
                  className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2.5 text-sm text-[#EDE6D9]"
                >
                  {TATTOO_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs text-[#CFC6B8]">Detail Level</span>
                <select
                  value={estComplexity}
                  onChange={(e) =>
                    setEstComplexity(e.target.value as 'minimal' | 'detailed' | 'custom_full')
                  }
                  className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2.5 text-sm text-[#EDE6D9]"
                >
                  <option value="minimal">Minimal / Clean Lines</option>
                  <option value="detailed">Detailed Shading / Texture</option>
                  <option value="custom_full">Full Custom Composition</option>
                </select>
              </label>

              <label className="space-y-1.5 block sm:col-span-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#CFC6B8]">Longest Side Size</span>
                  <span className="font-mono tabular-nums text-[#B08D57]">{estSizeCm} cm</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={45}
                  value={estSizeCm}
                  onChange={(e) => setEstSizeCm(Number(e.target.value))}
                  className="ink-slider w-full"
                />
              </label>

              <div className="flex flex-wrap gap-2 sm:col-span-2">
                {(
                  [
                    { id: 'black', label: 'Black Ink' },
                    { id: 'black_and_red', label: 'Black + Red' },
                    { id: 'color', label: 'Full Color' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEstInk(item.id)}
                    className={`px-3.5 py-2 text-xs border cursor-pointer ${
                      estInk === item.id
                        ? 'bg-[#EDE6D9] text-[#0B0B0B] border-[#EDE6D9]'
                        : 'border-[#EDE6D9]/20 text-[#CFC6B8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setEstCoverUp((v) => !v)}
                  className={`px-3.5 py-2 text-xs border cursor-pointer ${
                    estCoverUp
                      ? 'bg-[#9E1B1B]/30 text-[#EDE6D9] border-[#9E1B1B]'
                      : 'border-[#EDE6D9]/20 text-[#CFC6B8]'
                  }`}
                >
                  {estCoverUp ? 'Cover-Up: Yes' : 'Cover-Up?'}
                </button>
              </div>
            </div>

            <div className="pt-5 border-t border-[#EDE6D9]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#9E968A]">Estimated Range</p>
                <p
                  data-testid="price-estimate-range"
                  className="font-display text-3xl md:text-4xl text-[#EDE6D9] tabular-nums mt-1"
                >
                  {formatInr(estimate.minRs)} – {formatInr(estimate.maxRs)}
                </p>
                <p className="text-xs text-[#9E968A] mt-1 font-mono tabular-nums">
                  {estimate.estimatedHoursMin}–{estimate.estimatedHoursMax} hrs · Refundable-rule deposit {formatInr(estimate.depositRs)}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenBookingTab(
                    'book',
                    `Estimate inquiry: ${estStyle}, ~${estSizeCm} cm, ${estComplexity}, ${estInk}${
                      estCoverUp ? ', cover-up' : ''
                    } (${formatInr(estimate.minRs)}–${formatInr(estimate.maxRs)}).`
                  )
                }
                className="cta-sheen px-6 py-3 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-xs font-medium tracking-wider cursor-pointer whitespace-nowrap"
              >
                Lock Consultation
              </button>
            </div>
          </div>

          {/* Quick Studio Functions Panel */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#141312] border border-[#EDE6D9]/15 p-6 space-y-3">
              <h3 className="font-display text-xl text-[#EDE6D9]">Custom Enquiry & Uploads</h3>
              <p className="text-xs text-[#9E968A] leading-relaxed">
                Have a detailed sleeve concept or cover-up? Share your placement, budget range, and reference images directly with our artists.
              </p>
              <button
                type="button"
                onClick={() => onOpenBookingTab('enquiry')}
                className="mt-1 px-4 py-2.5 border border-[#EDE6D9]/25 hover:border-[#B08D57] text-xs text-[#EDE6D9] cursor-pointer"
              >
                Send Custom Enquiry
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onOpenBookingTab('giftcard')}
                className="bg-[#141312] border border-[#EDE6D9]/15 hover:border-[#B08D57] p-5 text-left cursor-pointer transition-colors"
              >
                <p className="font-display text-lg text-[#EDE6D9]">Gift Cards</p>
                <p className="mt-1 text-xs text-[#9E968A]">Digital studio vouchers in Rs</p>
              </button>
              <button
                type="button"
                onClick={() => onOpenBookingTab('waitlist')}
                className="bg-[#141312] border border-[#EDE6D9]/15 hover:border-[#B08D57] p-5 text-left cursor-pointer transition-colors"
              >
                <p className="font-display text-lg text-[#EDE6D9]">Waitlist</p>
                <p className="mt-1 text-xs text-[#9E968A]">Priority cancellation alerts</p>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onOpenPortal('client')}
                className="bg-[#0E0D0C] border border-[#EDE6D9]/15 hover:border-[#EDE6D9]/40 p-4 text-left cursor-pointer"
              >
                <p className="text-sm text-[#EDE6D9] font-medium">Client Portal</p>
                <p className="mt-0.5 text-[11px] text-[#9E968A]">Bookings, saved designs & forms</p>
              </button>
              <button
                type="button"
                onClick={() => onOpenPortal('admin')}
                className="bg-[#0E0D0C] border border-[#B08D57]/30 hover:border-[#B08D57] p-4 text-left cursor-pointer"
              >
                <p className="text-sm text-[#B08D57] font-medium">Admin Console</p>
                <p className="mt-0.5 text-[11px] text-[#9E968A]">Slots, artists, reviews & SQL schema</p>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Flash Designs Reservation Grid */}
        <div className="pt-12 border-t border-[#EDE6D9]/10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-2">
                One-of-One Flash
              </p>
              <KineticHeading
                text="Ready-to-Ink"
                accentText="Flash Vault"
                className="text-[clamp(1.75rem,3vw,2.5rem)]"
              />
            </div>
            <p className="text-xs text-[#9E968A]">
              Claimed once, then retired from the studio sheet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FLASH_DESIGNS.map((flash, idx) => {
              const reserved = reservedFlashIds.includes(flash.id);
              const svgUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(flash.svgMarkup)}`;
              return (
                <Reveal key={flash.id} delayMs={idx * 75} variant="scale" className="h-full">
                  <div className="group h-full bg-[#141312] border border-[#EDE6D9]/12 hover:border-[#B08D57]/55 flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_48px_rgba(0,0,0,0.6)]">
                    <div className="aspect-square bg-[#EDE6D9] p-8 flex items-center justify-center overflow-hidden">
                      <img
                        src={svgUri}
                        alt={flash.title}
                        className={`w-full h-full object-contain transition-transform duration-500 ${reserved ? 'opacity-35' : 'group-hover:scale-110'}`}
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col gap-2">
                      <h3 className="font-display text-lg text-[#EDE6D9] group-hover:text-[#B08D57] transition-colors">
                        {flash.title}
                      </h3>
                      <p className="text-xs text-[#9E968A]">
                        {flash.sizeCm} · {flash.style}
                      </p>
                      <p className="font-mono tabular-nums text-sm text-[#EDE6D9] mt-1">
                        {formatInr(flash.priceRs)}{' '}
                        <span className="text-[11px] text-[#9E968A]">
                          (deposit {formatInr(flash.depositRs)})
                        </span>
                      </p>
                      <button
                        type="button"
                        disabled={reserved}
                        onClick={() => onReserveFlash(flash)}
                        className={`mt-auto pt-3 px-4 py-2.5 text-xs tracking-wide border transition-all active:scale-[0.98] ${
                          reserved
                            ? 'border-[#EDE6D9]/10 text-[#9E968A] cursor-not-allowed'
                            : 'border-[#9E1B1B] bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] cursor-pointer'
                        }`}
                      >
                        {reserved ? 'Reserved' : 'Reserve Flash'}
                      </button>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* 3. Day-by-Day Aftercare Healing Tracker */}
        <div className="pt-12 border-t border-[#EDE6D9]/10">
          <div className="max-w-2xl mb-8">
            <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-2">
              Aftercare Companion
            </p>
            <KineticHeading
              text="30-Day Healing"
              accentText="Tracker"
              className="text-[clamp(1.75rem,3vw,2.5rem)]"
            />
          </div>

          <div className="bg-[#141312] border border-[#EDE6D9]/15 p-6 md:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xl text-[#EDE6D9]">
                  {getHealingPhaseLabel(healDay)}
                </span>
                <span className="font-mono tabular-nums text-sm text-[#B08D57]">
                  Day {healDay} of 30
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={healDay}
                onChange={(e) => setHealDay(Number(e.target.value))}
                className="ink-slider w-full"
                aria-label="Aftercare healing day slider"
              />
            </div>

            <p className="text-sm text-[#CFC6B8]">{currentAftercare.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EDE6D9]/10">
              <div>
                <p className="text-xs text-[#B08D57] mb-2.5">What to do</p>
                <ul className="space-y-2 text-sm text-[#EDE6D9]/90 list-disc list-inside">
                  {currentAftercare.actions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs text-[#9E1B1B] mb-2.5">What to avoid</p>
                <ul className="space-y-2 text-sm text-[#9E968A] list-disc list-inside">
                  {currentAftercare.avoid.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* 4. FAQ + Contact / Map / Hours */}
        <div className="pt-12 border-t border-[#EDE6D9]/10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl text-[#EDE6D9] mb-4">
              Common Questions
            </h2>
            {FAQ_ITEMS.map((item, idx) => {
              const expanded = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="border-b border-[#EDE6D9]/12 pb-4"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaq(expanded ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-2 cursor-pointer"
                  >
                    <span className="text-sm md:text-[15px] text-[#EDE6D9] font-medium">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-[#B08D57] shrink-0 transition-transform ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <p className="mt-2 text-sm leading-relaxed text-[#9E968A] pr-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 bg-[#141312] border border-[#EDE6D9]/15 p-6 md:p-7 space-y-5 h-fit">
            <div>
              <h2 className="font-display text-2xl text-[#EDE6D9]">{STUDIO_INFO.name}</h2>
              <p className="mt-1 text-xs font-mono tabular-nums text-[#B08D57]">
                {STUDIO_INFO.rating} ★ · {STUDIO_INFO.reviewCount} Google Reviews
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#CFC6B8]">
                {STUDIO_INFO.tagline}
              </p>
            </div>
            <div className="space-y-3 text-sm text-[#CFC6B8]">
              <p className="flex items-start gap-3">
                <MapPin size={16} className="text-[#B08D57] shrink-0 mt-0.5" />
                <span>{STUDIO_INFO.address}</span>
              </p>
              <p className="flex items-start gap-3">
                <Clock size={16} className="text-[#B08D57] shrink-0 mt-0.5" />
                <span>{STUDIO_INFO.hoursSummary}</span>
              </p>
              <p className="flex items-start gap-3">
                <Phone size={16} className="text-[#B08D57] shrink-0 mt-0.5" />
                <a
                  href={STUDIO_INFO.phoneHref}
                  className="font-mono tabular-nums text-[#EDE6D9] hover:text-[#B08D57] underline underline-offset-4"
                >
                  {STUDIO_INFO.phoneDisplay} ({STUDIO_INFO.phoneIntl})
                </a>
              </p>
            </div>

            {/* Clean interactive architectural map card with animated radar pin pulse */}
            <div className="relative h-44 bg-[#0E0D0C] border border-[#EDE6D9]/12 stencil-grid overflow-hidden flex items-center justify-center">
              <div className="text-center px-4">
                <div className="relative mx-auto mb-3 w-8 h-8 flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inline-flex h-full w-full rounded-full bg-[#9E1B1B]/55 animate-ping"
                  />
                  <span
                    aria-hidden="true"
                    className="relative inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#141312] border border-[#B08D57]"
                  >
                    <MapPin size={12} className="text-[#B08D57]" />
                  </span>
                </div>
                <p className="font-display text-sm tracking-[0.2em] text-[#EDE6D9]">
                  JAYALAKSHMIPURAM · MYSURU
                </p>
                <p className="text-[11px] text-[#9E968A] mt-1">
                  #142, Kalidasa Rd, near Chandrakala Hospital, Mysuru 570012
                </p>
                <a
                  href={STUDIO_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 mt-3 text-xs text-[#B08D57] underline underline-offset-4 hover:text-[#EDE6D9]"
                >
                  <Navigation size={12} /> Get Directions
                </a>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#CFC6B8]">
              <a
                href={STUDIO_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#EDE6D9]"
              >
                <Navigation size={14} /> Directions
              </a>
              <button
                type="button"
                aria-pressed={studioSaved}
                onClick={handleToggleSaveStudio}
                className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  studioSaved ? 'text-[#B08D57]' : 'hover:text-[#EDE6D9]'
                }`}
              >
                <Bookmark size={14} className={studioSaved ? 'fill-[#B08D57]' : ''} />
                {studioSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 hover:text-[#EDE6D9] cursor-pointer"
              >
                <Share2 size={14} /> {shareCopied ? 'Copied!' : 'Share'}
              </button>
              <a
                href={STUDIO_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 hover:text-[#EDE6D9]"
              >
                <Phone size={14} /> Call
              </a>
              <a
                href={STUDIO_INFO.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#EDE6D9]"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
