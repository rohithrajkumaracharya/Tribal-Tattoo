import { useRef, useState, type ChangeEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Upload, RotateCcw, Bookmark, Send } from 'lucide-react';
import InkLab3DCanvas from './three/InkLab3DCanvas';
import { INK_DESIGN_PRESETS, PAIN_ZONES, STUDIO_IMAGES } from '../data/studioData';
import { getAgeingParams } from '../utils/studioLogic';
import type { InkLabPayload, PlacementId, TattooStyleId } from '../types/studio';
import Reveal from './Reveal';
import KineticHeading from './KineticHeading';

interface InkLabSectionProps {
  preferredStyle?: TattooStyleId | null;
  onSendToArtist: (payload: InkLabPayload) => void;
  onSaveDesign: (payload: InkLabPayload) => void;
}

type LabTab = '3d' | 'photo' | 'ageing' | 'pain';

const SKIN_TONES = [
  { id: 'deep', label: 'Deep Espresso', hex: '#6f4830' },
  { id: 'rich', label: 'Rich Amber', hex: '#8e5e3d' },
  { id: 'wheat', label: 'Warm Wheat', hex: '#b6845c' },
  { id: 'light', label: 'Light Olive', hex: '#d3a984' },
];

const PLACEMENTS: { id: PlacementId; label: string }[] = [
  { id: 'forearm', label: 'Forearm' },
  { id: 'upper_arm', label: 'Upper Arm' },
  { id: 'shoulder', label: 'Shoulder' },
  { id: 'calf', label: 'Calf' },
];

export default function InkLabSection({
  preferredStyle,
  onSendToArtist,
  onSaveDesign,
}: InkLabSectionProps) {
  const initialPreset =
    INK_DESIGN_PRESETS.find((d) => d.style === preferredStyle) || INK_DESIGN_PRESETS[0];

  const [tab, setTab] = useState<LabTab>('3d');
  const [selectedDesignId, setSelectedDesignId] = useState<string>(initialPreset.id);
  const [customDesignUrl, setCustomDesignUrl] = useState<string | undefined>(undefined);
  const [customDesignName, setCustomDesignName] = useState<string>('');
  const [placement, setPlacement] = useState<PlacementId>('forearm');
  const [skinTone, setSkinTone] = useState<string>(SKIN_TONES[2].hex);
  const [scale, setScale] = useState<number>(0.92);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [ageYears, setAgeYears] = useState<number>(0);

  // Photo try-on state
  const [photoUrl, setPhotoUrl] = useState<string>(STUDIO_IMAGES.fineline);
  const [photoOverlayPos, setPhotoOverlayPos] = useState({ x: 50, y: 48 });
  const photoContainerRef = useRef<HTMLDivElement | null>(null);
  const draggingOverlayRef = useRef(false);

  // Pain map state
  const [painView, setPainView] = useState<'front' | 'back'>('front');
  const [activePainZoneId, setActivePainZoneId] = useState<string>('forearm');

  const [savedNotice, setSavedNotice] = useState<string>('');

  const activePreset =
    INK_DESIGN_PRESETS.find((p) => p.id === selectedDesignId) || INK_DESIGN_PRESETS[0];
  const ageing = getAgeingParams(ageYears);
  const visiblePainZones = PAIN_ZONES.filter((z) => z.view === painView);
  const activePainZone =
    PAIN_ZONES.find((z) => z.id === activePainZoneId) || visiblePainZones[0];

  const buildPayload = (): InkLabPayload => ({
    designId: customDesignUrl ? 'custom-upload' : activePreset.id,
    designName: customDesignUrl ? customDesignName || 'Uploaded Artwork' : activePreset.name,
    customImageUrl: customDesignUrl,
    placement,
    scale,
    rotationDeg,
    offsetX,
    offsetY,
    ageYears,
    skinTone,
    createdAt: new Date().toISOString(),
  });

  const handleDesignUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setSavedNotice('Upload an image under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomDesignUrl(reader.result);
        setCustomDesignName(file.name.replace(/\.[^.]+$/, ''));
        setSavedNotice(`Loaded "${file.name}" onto the studio canvas.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setSavedNotice('Photo loaded locally in your browser (never uploaded externally).');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOverlayPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingOverlayRef.current || !photoContainerRef.current) return;
    const rect = photoContainerRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    setPhotoOverlayPos({ x, y });
  };

  const designPreviewSrc = customDesignUrl
    ? customDesignUrl
    : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(activePreset.svgMarkup)}`;

  return (
    <section
      id="ink-lab"
      className="py-24 md:py-32 bg-[#0E0D0C] border-t border-[#EDE6D9]/10 stencil-grid"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] text-[#B08D57] mb-3">
              04. Signature Experience
            </p>
            <KineticHeading
              text="The Ink"
              accentText="Lab"
              className="text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1]"
            />
            <p className="mt-3 text-sm md:text-[15px] text-[#CFC6B8]">
              Preview artwork wrapped around a 3D limb, overlay it onto your own arm photo, simulate how ink may soften over ten years, and check typical comfort zones.
            </p>
          </div>

          {/* Clean segmented interactive tab buttons */}
          <div
            role="tablist"
            aria-label="Ink Lab Modes"
            className="flex flex-wrap gap-1 p-1 bg-[#141312] border border-[#EDE6D9]/15 self-start lg:self-auto"
          >
            {(
              [
                { id: '3d', label: '3D Try-On' },
                { id: 'photo', label: 'Photo Try-On' },
                { id: 'ageing', label: 'Ageing Simulator' },
                { id: 'pain', label: 'Pain Map' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 text-xs tracking-wide transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-[#9E1B1B] text-[#EDE6D9] shadow-[0_4px_14px_rgba(158,27,27,0.4)]'
                    : 'text-[#CFC6B8] hover:text-[#EDE6D9]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Reveal>

        {/* Main Ink Lab Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Stage */}
          <div className="lg:col-span-7">
            {tab === '3d' && (
              <InkLab3DCanvas
                designSvgMarkup={customDesignUrl ? undefined : activePreset.svgMarkup}
                customImageUrl={customDesignUrl}
                placement={placement}
                skinTone={skinTone}
                scale={scale}
                rotationDeg={rotationDeg}
                offsetX={offsetX}
                offsetY={offsetY}
                ageYears={ageYears}
              />
            )}

            {tab === 'photo' && (
              <div className="space-y-3">
                <div
                  ref={photoContainerRef}
                  onPointerMove={handleOverlayPointerMove}
                  onPointerUp={() => (draggingOverlayRef.current = false)}
                  onPointerLeave={() => (draggingOverlayRef.current = false)}
                  className="relative w-full h-[400px] md:h-[470px] bg-[#111010] border border-[#EDE6D9]/15 overflow-hidden select-none"
                >
                  <img
                    src={photoUrl}
                    alt="Arm photo try-on canvas"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {/* Draggable tattoo overlay with multiply skin blend */}
                  <div
                    role="application"
                    aria-label="Draggable tattoo design overlay"
                    onPointerDown={() => (draggingOverlayRef.current = true)}
                    style={{
                      left: `${photoOverlayPos.x}%`,
                      top: `${photoOverlayPos.y}%`,
                      transform: `translate(-50%, -50%) rotate(${rotationDeg}deg) scale(${scale})`,
                      mixBlendMode: 'multiply',
                      opacity: ageing.opacity,
                      filter: `blur(${ageing.blurPx}px) contrast(${ageing.contrast}) sepia(${ageing.warmth})`,
                    }}
                    className="absolute w-40 h-40 cursor-move touch-none"
                  >
                    <img
                      src={designPreviewSrc}
                      alt={activePreset.name}
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  </div>
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#0B0B0B]/88 border border-[#EDE6D9]/15 text-[11px] text-[#CFC6B8]">
                    Drag design anywhere over photo · Processed locally
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#EDE6D9]/20 hover:border-[#B08D57] text-xs text-[#EDE6D9] cursor-pointer">
                  <Upload size={14} />
                  <span>Upload your own arm photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            )}

            {tab === 'ageing' && (
              <div className="bg-[#141312] border border-[#EDE6D9]/15 p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-xl text-[#EDE6D9]">{ageing.label}</p>
                    <p className="text-xs text-[#9E968A] mt-1">
                      Simulated time elapsed: <span className="font-mono tabular-nums text-[#EDE6D9]">{ageYears} {ageYears === 1 ? 'year' : 'years'}</span>
                    </p>
                  </div>
                  <span className="text-[11px] text-[#B08D57] border border-[#B08D57]/40 px-2.5 py-1">
                    Illustration only
                  </span>
                </div>

                {/* Parchment skin preview card comparing crisp vs softened */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-[#EDE6D9]/15 overflow-hidden">
                    <div
                      className="aspect-square flex items-center justify-center p-6"
                      style={{ backgroundColor: skinTone }}
                    >
                      <img
                        src={designPreviewSrc}
                        alt="Fresh day one tattoo comparison"
                        className="w-full h-full object-contain mix-blend-multiply opacity-95"
                      />
                    </div>
                    <p className="p-2.5 text-center text-xs text-[#CFC6B8] bg-[#0B0B0B]">
                      Fresh · Day 1
                    </p>
                  </div>

                  <div className="border border-[#EDE6D9]/15 overflow-hidden">
                    <div
                      className="aspect-square flex items-center justify-center p-6"
                      style={{ backgroundColor: skinTone }}
                    >
                      <img
                        src={designPreviewSrc}
                        alt={`Illustrative healed appearance after ${ageYears} years`}
                        style={{
                          opacity: ageing.opacity,
                          filter: `blur(${ageing.blurPx}px) contrast(${ageing.contrast}) sepia(${ageing.warmth})`,
                        }}
                        className="w-full h-full object-contain mix-blend-multiply transition-all duration-200"
                      />
                    </div>
                    <p className="p-2.5 text-center text-xs text-[#EDE6D9] bg-[#0B0B0B]">
                      Year {ageYears} · Softened
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={ageYears}
                    onChange={(e) => setAgeYears(Number(e.target.value))}
                    className="ink-slider w-full"
                    aria-label="Years elapsed ageing simulator"
                  />
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#9E968A]">
                    <button type="button" onClick={() => setAgeYears(0)} className="hover:text-[#EDE6D9] cursor-pointer">Fresh</button>
                    <button type="button" onClick={() => setAgeYears(1)} className="hover:text-[#EDE6D9] cursor-pointer">1 yr</button>
                    <button type="button" onClick={() => setAgeYears(5)} className="hover:text-[#EDE6D9] cursor-pointer">5 yrs</button>
                    <button type="button" onClick={() => setAgeYears(10)} className="hover:text-[#EDE6D9] cursor-pointer">10 yrs</button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#9E968A] border-t border-[#EDE6D9]/10 pt-4">
                  Illustration only — actual tattoo ageing varies significantly by skin type, ink depth, pigment quality, placement friction, aftercare, and UV sun exposure. Daily SPF 50 preserves contrast.
                </p>
              </div>
            )}

            {tab === 'pain' && (
              <div className="bg-[#141312] border border-[#EDE6D9]/15 p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPainView('front');
                        setActivePainZoneId('forearm');
                      }}
                      className={`px-3.5 py-1.5 text-xs border cursor-pointer ${
                        painView === 'front'
                          ? 'bg-[#EDE6D9] text-[#0B0B0B] border-[#EDE6D9]'
                          : 'border-[#EDE6D9]/20 text-[#CFC6B8]'
                      }`}
                    >
                      Front View
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPainView('back');
                        setActivePainZoneId('upper_back');
                      }}
                      className={`px-3.5 py-1.5 text-xs border cursor-pointer ${
                        painView === 'back'
                          ? 'bg-[#EDE6D9] text-[#0B0B0B] border-[#EDE6D9]'
                          : 'border-[#EDE6D9]/20 text-[#CFC6B8]'
                      }`}
                    >
                      Back View
                    </button>
                  </div>
                  <p className="text-[11px] text-[#9E968A]">
                    Tap any zone marker · Varies by person
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                  {/* Interactive Anatomical Silhouette SVG */}
                  <svg
                    viewBox="0 0 200 360"
                    className="w-full max-w-[230px] mx-auto"
                    role="img"
                    aria-label={`${painView} body pain map diagram`}
                  >
                    {/* Minimalist sculptural silhouette */}
                    <g fill="#1D1B19" stroke="#EDE6D9" strokeOpacity="0.22" strokeWidth="1.2">
                      <circle cx="100" cy="40" r="21" />
                      <path d="M88 60 L112 60 L114 78 L138 88 L156 150 L166 204 L152 208 L136 146 L132 192 L134 268 L124 338 L104 338 L102 250 L98 250 L96 338 L76 338 L66 268 L68 192 L64 146 L48 208 L34 204 L44 150 L62 88 L86 78 Z" />
                    </g>

                    {visiblePainZones.map((zone) => {
                      const active = zone.id === activePainZone.id;
                      const zoneColor =
                        zone.painLevel >= 8
                          ? '#9E1B1B'
                          : zone.painLevel >= 5
                          ? '#B08D57'
                          : '#4C7A63';
                      return (
                        <g key={zone.id}>
                          <circle
                            cx={zone.svgX}
                            cy={zone.svgY}
                            r={active ? zone.radius + 3 : zone.radius}
                            fill={zoneColor}
                            fillOpacity={active ? 0.58 : 0.28}
                            stroke={active ? '#EDE6D9' : zoneColor}
                            strokeWidth={active ? 2 : 1.2}
                            className="cursor-pointer transition-all"
                            onClick={() => setActivePainZoneId(zone.id)}
                          />
                          <text
                            x={zone.svgX}
                            y={zone.svgY + 4}
                            textAnchor="middle"
                            fill="#EDE6D9"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                            className="pointer-events-none"
                          >
                            {zone.painLevel}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Active Pain Zone Notes */}
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-[#B08D57]">Selected Placement</p>
                      <h3 className="font-display text-2xl text-[#EDE6D9] mt-1">
                        {activePainZone.label}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-3 border-y border-[#EDE6D9]/12">
                      <div>
                        <p className="text-[11px] text-[#9E968A]">Typical Pain</p>
                        <p className="font-mono tabular-nums text-xl text-[#EDE6D9] mt-0.5">
                          {activePainZone.painLevel} / 10
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#9E968A]">Typical Heal</p>
                        <p className="font-mono tabular-nums text-base text-[#EDE6D9] mt-1">
                          {activePainZone.healingWeeks}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-[#CFC6B8] leading-relaxed">
                      {activePainZone.sensationNote}
                    </p>
                    <p className="text-xs text-[#9E968A] leading-relaxed">
                      <span className="text-[#EDE6D9]">Aftercare note:</span> {activePainZone.healingNote}
                    </p>
                    <p className="text-[11px] text-[#9E968A]/85 italic">
                      Pain varies widely by person, sleep, hydration, and session length. Always ask your artist for breaks.
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {visiblePainZones.map((zone) => (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => setActivePainZoneId(zone.id)}
                          className={`px-2.5 py-1 text-[11px] border cursor-pointer ${
                            zone.id === activePainZone.id
                              ? 'border-[#B08D57] text-[#EDE6D9]'
                              : 'border-[#EDE6D9]/15 text-[#9E968A] hover:text-[#EDE6D9]'
                          }`}
                        >
                          {zone.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Controls Panel */}
          <div className="lg:col-span-5 bg-[#141312] border border-[#EDE6D9]/15 p-6 space-y-6">
            {/* Design Selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs tracking-wider text-[#B08D57]">Design Artwork</span>
                <label className="text-xs text-[#CFC6B8] hover:text-[#EDE6D9] underline underline-offset-4 cursor-pointer">
                  Upload PNG/SVG
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDesignUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {INK_DESIGN_PRESETS.map((preset) => {
                  const selected = !customDesignUrl && selectedDesignId === preset.id;
                  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(preset.svgMarkup)}`;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setCustomDesignUrl(undefined);
                        setSelectedDesignId(preset.id);
                      }}
                      className={`p-2 bg-[#EDE6D9] border-2 transition-all cursor-pointer flex flex-col items-center ${
                        selected ? 'border-[#9E1B1B]' : 'border-transparent opacity-85 hover:opacity-100'
                      }`}
                      aria-label={`Select design ${preset.name}`}
                      aria-pressed={selected}
                    >
                      <img src={src} alt={preset.name} className="w-12 h-12 object-contain" />
                      <span className="mt-1 text-[10px] text-[#141312] truncate w-full text-center font-medium">
                        {preset.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
              {customDesignUrl && (
                <p className="mt-2 text-xs text-[#B08D57]">
                  Active custom upload: {customDesignName || 'Artwork'}
                </p>
              )}
            </div>

            {/* Placement & Skin Tone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EDE6D9]/10">
              <div>
                <span className="text-xs text-[#9E968A] block mb-2">Body Placement</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {PLACEMENTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlacement(p.id)}
                      className={`py-1.5 px-2 text-xs border cursor-pointer ${
                        placement === p.id
                          ? 'border-[#B08D57] bg-[#B08D57]/15 text-[#EDE6D9]'
                          : 'border-[#EDE6D9]/15 text-[#9E968A] hover:text-[#EDE6D9]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs text-[#9E968A] block mb-2">Skin Tone</span>
                <div className="flex items-center gap-2.5 pt-1">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => setSkinTone(tone.hex)}
                      title={tone.label}
                      aria-label={`Set skin tone ${tone.label}`}
                      style={{ backgroundColor: tone.hex }}
                      className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                        skinTone === tone.hex ? 'border-[#EDE6D9] scale-110' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Transform Sliders */}
            <div className="space-y-3.5 pt-4 border-t border-[#EDE6D9]/10">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#9E968A]">Adjust Fit & Wrap</span>
                <button
                  type="button"
                  onClick={() => {
                    setScale(0.92);
                    setRotationDeg(0);
                    setOffsetX(0);
                    setOffsetY(0);
                    setAgeYears(0);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-[#CFC6B8] hover:text-[#EDE6D9] cursor-pointer"
                >
                  <RotateCcw size={12} /> Reset
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#CFC6B8]">Size</span>
                  <span className="font-mono tabular-nums text-[#B08D57]">{Math.round(scale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={1.6}
                  step={0.01}
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="ink-slider w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#CFC6B8]">Rotate</span>
                  <span className="font-mono tabular-nums text-[#B08D57]">{rotationDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={rotationDeg}
                  onChange={(e) => setRotationDeg(parseInt(e.target.value, 10))}
                  className="ink-slider w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#CFC6B8]">Wrap Around Curve</span>
                  <span className="font-mono tabular-nums text-[#B08D57]">{Math.round(offsetX * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-0.5}
                  max={0.5}
                  step={0.01}
                  value={offsetX}
                  onChange={(e) => setOffsetX(parseFloat(e.target.value))}
                  className="ink-slider w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#CFC6B8]">Vertical Placement</span>
                  <span className="font-mono tabular-nums text-[#B08D57]">{Math.round(offsetY * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-0.4}
                  max={0.4}
                  step={0.01}
                  value={offsetY}
                  onChange={(e) => setOffsetY(parseFloat(e.target.value))}
                  className="ink-slider w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#CFC6B8]">Ageing Preview (Illustration)</span>
                  <span className="font-mono tabular-nums text-[#B08D57]">{ageYears} yrs</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={ageYears}
                  onChange={(e) => setAgeYears(parseInt(e.target.value, 10))}
                  className="ink-slider w-full"
                />
              </label>
            </div>

            {savedNotice && (
              <p className="text-xs text-[#B08D57] bg-[#0B0B0B] border border-[#B08D57]/30 px-3 py-2">
                {savedNotice}
              </p>
            )}

            {/* Primary Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onSendToArtist(buildPayload())}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-xs font-medium tracking-wider transition-colors cursor-pointer whitespace-nowrap"
              >
                <Send size={14} />
                <span>Send to my artist</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveDesign(buildPayload());
                  setSavedNotice('Design saved to your Client Portal.');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#EDE6D9]/20 hover:border-[#B08D57] text-[#EDE6D9] text-xs tracking-wide transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bookmark size={14} />
                <span>Save</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
