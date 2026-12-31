import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/webgl';

interface InkLoaderProps {
  onDone: () => void;
}

interface AccessoryAsset {
  id: string;
  src: string;
  alt: string;
  className: string;
  imgClassName?: string;
}

const WORD_TRIBAL = ['T', 'R', 'I', 'B', 'A', 'L'];
const WORD_TATTOO = ['T', 'A', 'T', 'T', 'O', 'O'];
const DELAY_CLASSES_TRIBAL = [
  'intro-delay-1',
  'intro-delay-2',
  'intro-delay-3',
  'intro-delay-4',
  'intro-delay-5',
  'intro-delay-6',
];
const DELAY_CLASSES_TATTOO = [
  'intro-delay-7',
  'intro-delay-8',
  'intro-delay-9',
  'intro-delay-10',
  'intro-delay-11',
  'intro-delay-12',
];

const RENDERED_ACCESSORIES: AccessoryAsset[] = [
  {
    id: 'coil',
    src: '/Tribal-Tattoo/src/assets/images/intro_coil_machine_1798691495426.jpg',
    alt: 'Studio-rendered classic cast-iron and copper coil tattoo machine',
    className:
      'top-[3%] left-[0%] sm:top-[5%] sm:left-[2%] lg:left-[4%] w-36 sm:w-52 md:w-64 lg:w-72 tool-drift-a',
  },
  {
    id: 'rotary',
    src: '/Tribal-Tattoo/src/assets/images/intro_rotary_pen_1798691495335.jpg',
    alt: 'Studio-rendered matte-black and aged-brass rotary tattoo pen machine',
    className:
      'top-[5%] right-[0%] sm:top-[6%] sm:right-[2%] lg:right-[3%] w-36 sm:w-52 md:w-64 lg:w-72 tool-drift-b',
  },
  {
    id: 'cups',
    src: '/Tribal-Tattoo/src/assets/images/intro_ink_cups_1798691497142.jpg',
    alt: 'Studio-rendered black, crimson, and gold tattoo pigment ink cups',
    className:
      'hidden md:block top-[42%] left-[1%] lg:left-[3%] w-40 lg:w-52 tool-drift-mid-l',
  },
  {
    id: 'spray',
    src: '/Tribal-Tattoo/src/assets/images/intro_spray_bottle_1798691497291.jpg',
    alt: 'Studio-rendered matte-black skin-prep trigger spray bottle emitting fine golden mist',
    className:
      'hidden md:block top-[37%] right-[1%] lg:right-[2.5%] w-36 lg:w-48 tool-drift-mid-r',
    imgClassName: '-scale-x-100',
  },
  {
    id: 'bottle',
    src: '/Tribal-Tattoo/src/assets/images/intro_ink_bottle_1798691496564.jpg',
    alt: 'Studio-rendered matte-black tattoo pigment bottle with crimson ink drop',
    className:
      'bottom-[10%] left-[1%] sm:bottom-[8%] sm:left-[6%] lg:left-[9%] w-28 sm:w-36 md:w-44 lg:w-52 tool-drift-c',
  },
  {
    id: 'cartridges',
    src: '/Tribal-Tattoo/src/assets/images/intro_needle_cartridges_1798691496911.jpg',
    alt: 'Studio-rendered fan of three sterile smoked-glass tattoo needle cartridges',
    className:
      'bottom-[11%] right-[1%] sm:bottom-[8%] sm:right-[5%] lg:right-[8%] w-32 sm:w-44 md:w-52 lg:w-60 tool-drift-d',
  },
];

export default function InkLoader({ onDone }: InkLoaderProps) {
  const [fading, setFading] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const duration = prefersReducedMotion() ? 400 : 3800;
    let raf1 = 0;
    let raf2 = 0;
    let t1 = 0;
    let t2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        t1 = window.setTimeout(() => setFading(true), duration);
        t2 = window.setTimeout(() => onDoneRef.current(), duration + 520);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(onDone, 220);
  };

  return (
    <div
      role="status"
      aria-label="Loading Tribal Tattoo Mysore"
      className={`fixed inset-0 z-[100] bg-[#0B0B0B] overflow-hidden flex items-center justify-center transition-all duration-500 ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Atmospheric layers: subtle grain, crimson radial glow, dark stencil grid & edge vignette */}
      <div aria-hidden="true" className="absolute inset-0 paper-grain opacity-75" />
      <div aria-hidden="true" className="absolute inset-0 stencil-grid opacity-35" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_28%,rgba(0,0,0,0.68)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute w-[min(82vw,680px)] aspect-square rounded-full bg-[radial-gradient(circle,rgba(158,27,27,0.36)_0%,rgba(176,141,87,0.1)_38%,transparent_72%)] intro-glow-pulse"
      />

      {/* Concentric rotating stencil calibration rings */}
      <svg
        viewBox="0 0 640 640"
        fill="none"
        aria-hidden="true"
        className="absolute w-[min(86vw,680px)] h-[min(86vw,680px)] pointer-events-none opacity-45 intro-ring-cw"
      >
        <circle
          cx="320"
          cy="320"
          r="290"
          stroke="#B08D57"
          strokeWidth="1"
          strokeDasharray="6 14"
        />
        <circle cx="320" cy="320" r="248" stroke="#EDE6D9" strokeWidth="0.7" strokeOpacity="0.32" />
        <line x1="320" y1="16" x2="320" y2="52" stroke="#B08D57" strokeWidth="1.2" />
        <line x1="320" y1="588" x2="320" y2="624" stroke="#B08D57" strokeWidth="1.2" />
        <line x1="16" y1="320" x2="52" y2="320" stroke="#B08D57" strokeWidth="1.2" />
        <line x1="588" y1="320" x2="624" y2="320" stroke="#B08D57" strokeWidth="1.2" />
      </svg>

      <svg
        viewBox="0 0 500 500"
        fill="none"
        aria-hidden="true"
        className="absolute w-[min(64vw,460px)] h-[min(64vw,460px)] pointer-events-none opacity-40 intro-ring-ccw"
      >
        <circle
          cx="250"
          cy="250"
          r="210"
          stroke="#9E1B1B"
          strokeWidth="1.2"
          strokeDasharray="44 26 6 26"
        />
        <path
          d="M250 18 L482 250 L250 482 L18 250 Z"
          stroke="#EDE6D9"
          strokeWidth="0.7"
          strokeOpacity="0.25"
        />
      </svg>

      {/* Shockwave rings triggered as TRIBAL TATTOO pops in */}
      <div
        aria-hidden="true"
        className="absolute w-64 h-64 rounded-full border border-[#9E1B1B]/75 intro-shockwave pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-52 h-52 rounded-full border border-[#B08D57]/65 intro-shockwave-late pointer-events-none"
      />

      {/* Blooming glossy ink droplets */}
      <div
        aria-hidden="true"
        className="absolute w-3.5 h-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff5c5c_0%,#9E1B1B_55%,#3b0606_100%)] shadow-[0_0_12px_rgba(158,27,27,0.85)] intro-drop-1"
      />
      <div
        aria-hidden="true"
        className="absolute w-2.5 h-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f5dfb2_0%,#B08D57_55%,#4f3b1b_100%)] shadow-[0_0_10px_rgba(176,141,87,0.8)] intro-drop-2"
      />
      <div
        aria-hidden="true"
        className="absolute w-4 h-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#d43535_0%,#9E1B1B_60%,#2c0404_100%)] shadow-[0_0_14px_rgba(158,27,27,0.8)] intro-drop-3"
      />
      <div
        aria-hidden="true"
        className="absolute w-3 h-3 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#EDE6D9_55%,#6b6359_100%)] shadow-[0_0_10px_rgba(237,230,217,0.55)] intro-drop-4"
      />
      <div
        aria-hidden="true"
        className="absolute w-2.5 h-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#e84848_0%,#9E1B1B_60%,#360505_100%)] intro-drop-5"
      />
      <div
        aria-hidden="true"
        className="absolute w-3.5 h-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f5dfb2_0%,#B08D57_60%,#4a3618_100%)] shadow-[0_0_12px_rgba(176,141,87,0.7)] intro-drop-6"
      />

      {/* Photorealistic studio-rendered tattoo artist accessories */}
      {RENDERED_ACCESSORIES.map((item) =>
        failedIds[item.id] ? null : (
          <div
            key={item.id}
            aria-hidden="true"
            className={`pointer-events-none select-none absolute z-[2] mix-blend-lighten intro-asset-mask ${item.className}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              draggable={false}
              onError={() => setFailedIds((prev) => ({ ...prev, [item.id]: true }))}
              className={`w-full h-auto object-contain contrast-[1.08] brightness-[1.04] ${
                item.imgClassName ?? ''
              }`}
            />
          </div>
        )
      )}

      {/* Centerpiece Company Name Reveal */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Metallic Beveled Tribal Diamond + Needle Emblem */}
        <div className="intro-crest-pop mb-4">
          <svg
            width="96"
            height="96"
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="drop-shadow-[0_12px_32px_rgba(0,0,0,0.95)]"
          >
            <defs>
              <linearGradient id="tribalGold" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F2DFB4" />
                <stop offset="45%" stopColor="#B08D57" />
                <stop offset="100%" stopColor="#5C441E" />
              </linearGradient>
              <linearGradient id="tribalSteel" x1="20" y1="28" x2="100" y2="86" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B3A3D" />
                <stop offset="45%" stopColor="#1B191B" />
                <stop offset="100%" stopColor="#090909" />
              </linearGradient>
              <linearGradient id="tribalSilver" x1="55" y1="22" x2="65" y2="104" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#B9B2A7" />
                <stop offset="100%" stopColor="#4F4B45" />
              </linearGradient>
              <radialGradient id="tribalCrimson" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FF5959" />
                <stop offset="50%" stopColor="#9E1B1B" />
                <stop offset="100%" stopColor="#3A0606" />
              </radialGradient>
            </defs>
            {/* Outer diamond crest */}
            <path
              d="M60 8 L112 60 L60 112 L8 60 Z"
              stroke="url(#tribalGold)"
              strokeWidth="2"
              className="animate-ink-draw"
            />
            <path
              d="M60 16 L104 60 L60 104 L16 60 Z"
              stroke="#EDE6D9"
              strokeWidth="0.6"
              strokeOpacity="0.35"
            />
            {/* Sculpted metallic Polynesian-inspired tribal chevrons */}
            <path
              d="M60 24 L82 48 L60 56 L38 48 Z"
              fill="url(#tribalSteel)"
              stroke="url(#tribalGold)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M22 60 L44 46 L52 60 L44 74 Z"
              fill="url(#tribalSteel)"
              stroke="url(#tribalGold)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M98 60 L76 46 L68 60 L76 74 Z"
              fill="url(#tribalSteel)"
              stroke="url(#tribalGold)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Vertical tribal spear / tattoo needle shaft */}
            <path d="M60 32 L66 60 L60 101 L54 60 Z" fill="url(#tribalSilver)" stroke="#141312" strokeWidth="0.7" />
            {/* Crimson center diamond jewel */}
            <path d="M60 52 L67 60 L60 68 L53 60 Z" fill="url(#tribalCrimson)" stroke="url(#tribalGold)" strokeWidth="1" />
            {/* Glossy crimson ink droplet at needle tip */}
            <circle cx="60" cy="106" r="3.2" fill="url(#tribalCrimson)" />
          </svg>
        </div>

        {/* Staggered Letter Pop-Up Wordmark with Shimmer Sweep */}
        <div className="relative overflow-hidden py-1">
          <h1 className="font-display text-[clamp(2.2rem,6.8vw,4.5rem)] leading-none tracking-[0.14em] sm:tracking-[0.2em] text-[#EDE6D9] select-none flex items-center justify-center gap-x-4 sm:gap-x-7 flex-wrap drop-shadow-[0_12px_36px_rgba(0,0,0,0.98)]">
            <span className="inline-flex">
              {WORD_TRIBAL.map((char, idx) => (
                <span
                  key={`t-${idx}`}
                  className={`intro-letter-pop ${DELAY_CLASSES_TRIBAL[idx]}`}
                >
                  {char}
                </span>
              ))}
            </span>
            <span className="inline-flex text-[#B08D57]">
              {WORD_TATTOO.map((char, idx) => (
                <span
                  key={`a-${idx}`}
                  className={`intro-letter-pop ${DELAY_CLASSES_TATTOO[idx]}`}
                >
                  {char}
                </span>
              ))}
            </span>
          </h1>
          {/* Sweeping gold/bone specular glint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-transparent via-[#EDE6D9]/45 to-transparent intro-shimmer"
          />
        </div>

        {/* Aged gold divider wipe */}
        <div
          aria-hidden="true"
          className="mt-4 h-px w-56 sm:w-72 bg-gradient-to-r from-transparent via-[#B08D57] to-transparent intro-divider-wipe"
        />

        {/* Subtitle & Real Studio Identity */}
        <p className="mt-4 text-xs sm:text-sm tracking-[0.24em] text-[#EDE6D9]/90 intro-sub-1">
          <span className="uppercase">Mysore</span> · <span style={{ fontFamily: 'var(--font-kannada)' }} className="tracking-normal">ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು</span>
        </p>
        <p className="mt-2 font-mono text-[11px] sm:text-xs tracking-[0.14em] text-[#9E968A] intro-sub-2">
          <span className="text-[#B08D57]">4.9 ★</span> · 619 Reviews · Kalidasa Rd
        </p>
      </div>

      {/* Subtle bottom Skip Intro control */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 text-[11px] tracking-[0.2em] uppercase text-[#9E968A] hover:text-[#EDE6D9] border border-[#EDE6D9]/20 hover:border-[#B08D57] bg-[#0B0B0B]/80 cursor-pointer transition-colors"
      >
        Skip Intro
      </button>
    </div>
  );
}
