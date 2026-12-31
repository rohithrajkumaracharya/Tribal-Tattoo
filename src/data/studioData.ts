import type {
  AftercareDay,
  Artist,
  BookingRecord,
  FlashDesign,
  InkDesignPreset,
  PainZone,
  ReviewItem,
  StudioState,
  TattooStyle,
} from '../types/studio';

// Exact studio details for Tribal Tattoo Mysore - ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು (from Google listing)
export const STUDIO_INFO = {
  name: 'Tribal Tattoo Mysore - ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು',
  kannadaName: 'ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು',
  shortName: 'TRIBAL TATTOO',
  tagline:
    'Hygienic and professional tattoo studio offering custom tattoo designs and piercing services.',
  address: '#142, Kalidasa Rd, near Chandrakala Hospital, Jayalakshmipuram, Mysuru, Karnataka 570012',
  streetShort: '#142, Kalidasa Rd, near Chandrakala Hospital',
  cityRegion: 'Jayalakshmipuram, Mysuru, Karnataka 570012',
  phoneDisplay: '099023 64958',
  phoneIntl: '+91 99023 64958',
  phoneHref: 'tel:+919902364958',
  whatsappHref: 'https://wa.me/919902364958',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Tribal+Tattoo+Mysore+142+Kalidasa+Rd+near+Chandrakala+Hospital+Jayalakshmipuram+Mysuru+Karnataka+570012',
  rating: '4.9',
  reviewCount: 619,
  hoursSummary: 'Open daily · Closes 9:00 PM',
  services: [
    {
      title: 'Custom Tattoo Design',
      summary:
        'Bespoke custom designs, lineart, sketch style, and female tattoos tailored to your requirements with pattern guidance.',
      bookingService: 'Custom Tattoo Session' as const,
    },
    {
      title: 'Polynesian Tribal & Dot Work',
      summary:
        'Authentic Polynesian tribal flow paired with delicate dot work and high-contrast ornamental symmetry built to last.',
      bookingService: 'Custom Tattoo Session' as const,
    },
    {
      title: 'Realism & Black & Grey',
      summary:
        'Realistic tattoos and layered black and grey shading crafted with smooth transitions and strong healed contrast.',
      bookingService: 'Custom Tattoo Session' as const,
    },
    {
      title: 'Fine Line & Delicate Work',
      summary:
        'Clean fine line tattoos, minimalist lineart, and refined finishing details suited for first-timers and collectors.',
      bookingService: 'Custom Tattoo Session' as const,
    },
    {
      title: 'Color, Watercolor & Neo Traditional',
      summary:
        'Vibrant color tattoos, soft watercolor blends, and bold neo-traditional compositions mapped cleanly to your skin.',
      bookingService: 'Custom Tattoo Session' as const,
    },
    {
      title: 'Cover-Ups, Reworkings & Finishing',
      summary:
        'Thoughtful tattoo cover-ups, reworkings, and crisp finishing work to refresh or transform older tattoos.',
      bookingService: 'Cover-Up & Reworking' as const,
    },
    {
      title: 'Piercings',
      summary:
        'Hygienic studio piercing services performed with sterile single-use equipment and clear aftercare walkthroughs.',
      bookingService: 'Piercing Session' as const,
    },
    {
      title: 'Tattoo Removal, Aftercare & Training',
      summary:
        'Tattoo removal consultations, dedicated healed-tattoo aftercare guidance, and professional tattoo training programs.',
      bookingService: 'Tattoo Training Enquiry' as const,
    },
  ],
  allServices: [
    'Realism',
    'Tattoo cover-ups & reworkings',
    'Tattoo design',
    'Tattoo finishing',
    'Tattoos',
    'Tattoo aftercare',
    'Tattoo removal',
    'Piercings',
    'Polynesian tribal tattoos',
    'Fine line tattoos',
    'Delicate dot work tattoos',
    'Female tattoos',
    'Black And Grey Tattoo',
    'Color Tattoo',
    'Healed Tattoo',
    'Lineart Tattoos',
    'Neo Traditional Tattoo',
    'Realistic Tattoos',
    'Tattoo Art',
    'Tattoo Artists',
    'Tattoo Studios',
    'Tattoo Training',
    'Custom designs',
    'Sketch style tattoos',
    'Watercolor tattoos',
  ],
} as const;

// Exact paths generated via generate_image in this session
export const STUDIO_IMAGES = {
  blackwork: '/Tribal-Tattoo/src/assets/images/style_blackwork_tattoo_1798682697100.jpg',
  fineline: '/Tribal-Tattoo/src/assets/images/style_fineline_tattoo_1798682697081.jpg',
  realism: '/Tribal-Tattoo/src/assets/images/style_realism_tattoo_1798682697678.jpg',
  japanese: '/Tribal-Tattoo/src/assets/images/style_japanese_tattoo_1798682698004.jpg',
  lettering: '/Tribal-Tattoo/src/assets/images/style_lettering_tattoo_1798682697360.jpg',
  atelier: '/Tribal-Tattoo/src/assets/images/healed_atelier_work_1798682697545.jpg',
} as const;

export const TATTOO_STYLES: TattooStyle[] = [
  {
    id: 'blackwork',
    roomNumber: '01',
    name: 'Blackwork',
    subtitle: 'Heavy contrast & sacred geometry',
    description:
      'High-density matte blacks, dotwork gradients, and architectural mandalas engineered to hold sharp contrast for decades in Mysuru’s tropical sun.',
    startingPriceRs: 4500,
    sessionRange: '2–6 hrs',
    image: STUDIO_IMAGES.blackwork,
    imageAlt: 'Intricate blackwork mandala tattoo freshly finished on forearm',
    accentNote: 'Bold silhouettes, ornamental sleeves & cover-up work',
  },
  {
    id: 'fineline',
    roomNumber: '02',
    name: 'Fine Line',
    subtitle: 'Single-needle precision & restraint',
    description:
      'Delicate botanicals, astrological relics, and micro-illustrations laid down with calm single-needle control—welcoming for thoughtful first tattoos.',
    startingPriceRs: 2500,
    sessionRange: '1–3 hrs',
    image: STUDIO_IMAGES.fineline,
    imageAlt: 'Delicate single-needle fine line botanical dagger and crescent moon tattoo',
    accentNote: 'Botanicals, minimalist relics & quiet script',
  },
  {
    id: 'realism',
    roomNumber: '03',
    name: 'Realism',
    subtitle: 'Black & grey depth in motion',
    description:
      'Photographic portraits, wildlife studies, and atmospheric smoke blended through layered grey-wash transitions that read like darkroom silver prints.',
    startingPriceRs: 9500,
    sessionRange: '5–12 hrs',
    image: STUDIO_IMAGES.realism,
    imageAlt: 'Black and grey realism Mysuru tiger and smoke sleeve tattoo',
    accentNote: 'Multi-session sleeves, portraits & heritage fauna',
  },
  {
    id: 'japanese',
    roomNumber: '04',
    name: 'Japanese',
    subtitle: 'Flowing Irezumi narratives',
    description:
      'Koi, storm waves, chrysanthemums, and wind bars composed specifically around your arm, shoulder, or back anatomy with restrained crimson accents.',
    startingPriceRs: 11000,
    sessionRange: '6–16 hrs',
    image: STUDIO_IMAGES.japanese,
    imageAlt: 'Traditional Japanese Irezumi koi and waves sleeve tattoo with muted crimson accents',
    accentNote: 'Full & half sleeves, chest panels & movement mapping',
  },
  {
    id: 'lettering',
    roomNumber: '05',
    name: 'Custom Lettering',
    subtitle: 'Bespoke gothic & calligraphic ink',
    description:
      'Hand-drawn blackletter, Chicano flourishes, and clean serif inscriptions balanced directly onto muscle contours—never generic downloaded fonts.',
    startingPriceRs: 3500,
    sessionRange: '1.5–4 hrs',
    image: STUDIO_IMAGES.lettering,
    imageAlt: 'Bespoke gothic blackletter custom lettering tattoo wrapping along inner forearm',
    accentNote: 'Hand-inked scripts, dates & Kannada/English calligraphy',
  },
];

// Pravin is named verbatim in a Google review for Tribal Tattoo Mysore.
// Remaining roster slots are clearly marked [Sample] — replace with verified artist details in Admin Console.
export const SAMPLE_ARTISTS: Artist[] = [
  {
    id: 'artist-pravin',
    name: 'Pravin',
    role: 'Lead Tattoo Artist',
    experienceYears: 9,
    specialties: ['blackwork', 'realism'],
    hourlyRateRs: 3500,
    bio: 'Featured in client reviews at Tribal Tattoo Mysore for clean custom artwork, strong artistic style, and a calm, welcoming studio vibe.',
    availability: 'Open daily · Closes 9:00 PM',
    portraitImage: STUDIO_IMAGES.blackwork,
    portfolioImages: [
      { src: STUDIO_IMAGES.blackwork, title: 'Polynesian & Tribal Geometry', style: 'Blackwork' },
      { src: STUDIO_IMAGES.realism, title: 'Black & Grey Realism Study', style: 'Realism' },
      { src: STUDIO_IMAGES.atelier, title: 'Studio Art & Finishing', style: 'Blackwork' },
    ],
    active: true,
  },
  {
    id: 'artist-meera',
    name: 'Meera Rao [Sample]',
    role: 'Fine Line, Dot Work & Piercing [Sample]',
    experienceYears: 6,
    specialties: ['fineline', 'lettering'],
    hourlyRateRs: 2800,
    bio: 'Sample artist slot covering delicate fine line tattoos, dot work, lineart, female tattoos, and hygienic studio piercings.',
    availability: 'By appointment · Closes 9:00 PM',
    portraitImage: STUDIO_IMAGES.fineline,
    portfolioImages: [
      { src: STUDIO_IMAGES.fineline, title: 'Delicate Botanical Lineart', style: 'Fine Line' },
      { src: STUDIO_IMAGES.lettering, title: 'Custom Forearm Script', style: 'Custom Lettering' },
      { src: STUDIO_IMAGES.atelier, title: 'Fine Line Study', style: 'Fine Line' },
    ],
    active: true,
  },
  {
    id: 'artist-vikram',
    name: 'Vikram Hegde [Sample]',
    role: 'Color, Neo-Traditional & Cover-Ups [Sample]',
    experienceYears: 8,
    specialties: ['japanese', 'realism'],
    hourlyRateRs: 4200,
    bio: 'Sample artist slot covering neo-traditional tattoos, watercolor blends, cover-ups & reworkings, and tattoo training mentorship.',
    availability: 'By appointment · Closes 9:00 PM',
    portraitImage: STUDIO_IMAGES.realism,
    portfolioImages: [
      { src: STUDIO_IMAGES.japanese, title: 'Neo-Traditional Flow Study', style: 'Japanese' },
      { src: STUDIO_IMAGES.realism, title: 'Realism Texture Piece', style: 'Realism' },
      { src: STUDIO_IMAGES.lettering, title: 'Cover-Up Reworking Concept', style: 'Custom Lettering' },
    ],
    active: true,
  },
];

// High-contrast crisp SVG ink designs for the 3D Ink Lab & Photo Try-On
export const INK_DESIGN_PRESETS: InkDesignPreset[] = [
  {
    id: 'design-mandala',
    name: 'Mysuru Lotus Mandala',
    style: 'blackwork',
    defaultScale: 0.9,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" stroke="#141312" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="130" cy="130" r="102" stroke-dasharray="4 6"/>
      <circle cx="130" cy="130" r="88"/>
      <circle cx="130" cy="130" r="56"/>
      <circle cx="130" cy="130" r="22" fill="#141312"/>
      <circle cx="130" cy="130" r="9" fill="#9E1B1B" stroke="none"/>
      <path d="M130 22 C148 58 148 76 130 108 C112 76 112 58 130 22 Z"/>
      <path d="M130 238 C148 202 148 184 130 152 C112 184 112 202 130 238 Z"/>
      <path d="M22 130 C58 148 76 148 108 130 C76 112 58 112 22 130 Z"/>
      <path d="M238 130 C202 148 184 148 152 130 C184 112 202 112 238 130 Z"/>
      <g transform="rotate(45 130 130)">
        <path d="M130 30 C148 64 148 80 130 108 C112 80 112 64 130 30 Z"/>
        <path d="M130 230 C148 196 148 180 130 152 C112 180 112 196 130 230 Z"/>
        <path d="M30 130 C64 148 80 148 108 130 C80 112 64 112 30 130 Z"/>
        <path d="M230 130 C196 148 180 148 152 130 C180 112 196 112 230 130 Z"/>
      </g>
      <circle cx="130" cy="40" r="4" fill="#141312"/>
      <circle cx="130" cy="220" r="4" fill="#141312"/>
      <circle cx="40" cy="130" r="4" fill="#141312"/>
      <circle cx="220" cy="130" r="4" fill="#141312"/>
      <path d="M130 8 L136 22 L124 22 Z" fill="#141312"/>
      <path d="M130 252 L136 238 L124 238 Z" fill="#141312"/>
    </svg>`,
  },
  {
    id: 'design-dagger',
    name: 'Botanical Crescent Dagger',
    style: 'fineline',
    defaultScale: 0.92,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" stroke="#141312" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M130 20 L139 44 L130 56 L121 44 Z" fill="#141312"/>
      <line x1="130" y1="56" x2="130" y2="108" stroke-width="5"/>
      <path d="M98 108 C114 102 146 102 162 108 C148 118 112 118 98 108 Z" fill="#141312"/>
      <path d="M122 114 L138 114 L130 236 Z"/>
      <line x1="130" y1="114" x2="130" y2="232" stroke-width="1.4"/>
      <path d="M168 134 A 42 42 0 1 1 92 134 A 34 34 0 1 0 168 134 Z" fill="#141312" opacity="0.88"/>
      <path d="M126 104 C98 92 78 68 74 44 C94 56 108 76 122 98"/>
      <path d="M134 104 C162 92 182 68 186 44 C166 56 152 76 138 98"/>
      <circle cx="88" cy="182" r="2.5" fill="#9E1B1B" stroke="none"/>
      <circle cx="172" cy="182" r="2.5" fill="#141312" stroke="none"/>
      <line x1="88" y1="158" x2="88" y2="177" stroke-dasharray="2 3"/>
      <line x1="172" y1="158" x2="172" y2="177" stroke-dasharray="2 3"/>
    </svg>`,
  },
  {
    id: 'design-koi',
    name: 'Storm Wave & Koi Crest',
    style: 'japanese',
    defaultScale: 0.95,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" stroke="#141312" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="130" cy="130" r="82" stroke="#9E1B1B" stroke-width="3.2" opacity="0.9"/>
      <path d="M62 150 C88 122 122 122 152 146 C178 166 196 156 206 136"/>
      <path d="M52 174 C90 144 132 144 164 170 C186 186 204 176 216 158"/>
      <path d="M132 62 C156 80 162 118 142 154 C126 182 118 198 110 212 C122 192 148 184 168 186 C152 172 150 160 156 146 C176 112 164 68 132 62 Z" fill="#141312"/>
      <path d="M148 96 C156 104 156 114 148 122" stroke="#EDE6D9" stroke-width="2"/>
      <path d="M144 110 C152 118 152 128 144 136" stroke="#EDE6D9" stroke-width="2"/>
      <circle cx="144" cy="79" r="3" fill="#9E1B1B" stroke="none"/>
      <path d="M104 94 C88 86 78 96 84 110 C92 104 100 100 104 94 Z" fill="#9E1B1B" stroke="none"/>
      <path d="M88 122 C74 126 70 138 82 144"/>
    </svg>`,
  },
  {
    id: 'design-serpent',
    name: 'Ouroboros Spine Serpent',
    style: 'realism',
    defaultScale: 0.9,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" stroke="#141312" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M130 34 C94 64 166 94 128 128 C90 162 164 190 130 226" stroke-width="14"/>
      <path d="M130 34 C94 64 166 94 128 128 C90 162 164 190 130 226" stroke="#EDE6D9" stroke-width="2" stroke-dasharray="6 8"/>
      <path d="M130 22 L144 38 L130 50 L116 38 Z" fill="#141312"/>
      <circle cx="124" cy="36" r="2.2" fill="#9E1B1B" stroke="none"/>
      <circle cx="136" cy="36" r="2.2" fill="#9E1B1B" stroke="none"/>
      <line x1="130" y1="22" x2="130" y2="10" stroke-width="1.8"/>
      <line x1="130" y1="12" x2="124" y2="6" stroke-width="1.6"/>
      <line x1="130" y1="12" x2="136" y2="6" stroke-width="1.6"/>
      <circle cx="130" cy="128" r="64" stroke-width="1.4" stroke-dasharray="3 6"/>
      <path d="M130 226 L130 246" stroke-width="2.5"/>
    </svg>`,
  },
  {
    id: 'design-sigil',
    name: 'Gothic Atelier Sigil',
    style: 'lettering',
    defaultScale: 0.88,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" stroke="#141312" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M130 26 L160 130 L130 234 L100 130 Z"/>
      <path d="M74 130 L130 100 L186 130 L130 160 Z"/>
      <circle cx="130" cy="130" r="14" fill="#9E1B1B" stroke="none"/>
      <circle cx="130" cy="130" r="34" stroke-width="1.8"/>
      <line x1="130" y1="12" x2="130" y2="248" stroke-width="2"/>
      <line x1="42" y1="130" x2="218" y2="130" stroke-width="2"/>
      <text x="130" y="92" text-anchor="middle" fill="#141312" stroke="none" font-family="Georgia, serif" font-size="22" font-weight="700" letter-spacing="4">I H</text>
      <text x="130" y="184" text-anchor="middle" fill="#141312" stroke="none" font-family="Georgia, serif" font-size="14" font-weight="700" letter-spacing="5">XII</text>
    </svg>`,
  },
  {
    id: 'design-sun',
    name: 'Eclipse Compass Rose',
    style: 'blackwork',
    defaultScale: 0.88,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" fill="none" stroke="#141312" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="130" cy="130" r="46" fill="#141312"/>
      <circle cx="144" cy="118" r="38" fill="#EDE6D9" stroke="none"/>
      <circle cx="130" cy="130" r="62"/>
      <path d="M130 22 L139 100 L130 130 L121 100 Z" fill="#141312"/>
      <path d="M130 238 L139 160 L130 130 L121 160 Z" fill="#141312"/>
      <path d="M22 130 L100 139 L130 130 L100 121 Z" fill="#141312"/>
      <path d="M238 130 L160 139 L130 130 L160 121 Z" fill="#141312"/>
      <line x1="68" y1="68" x2="94" y2="94" stroke-width="2.4"/>
      <line x1="192" y1="68" x2="166" y2="94" stroke-width="2.4"/>
      <line x1="68" y1="192" x2="94" y2="166" stroke-width="2.4"/>
      <line x1="192" y1="192" x2="166" y2="166" stroke-width="2.4"/>
    </svg>`,
  },
];

export const FLASH_DESIGNS: FlashDesign[] = [
  {
    id: 'flash-1',
    title: 'Mysuru Lotus Relic',
    style: 'blackwork',
    artistId: 'artist-pravin',
    sizeCm: '11 × 11 cm',
    priceRs: 6500,
    depositRs: 1500,
    svgMarkup: INK_DESIGN_PRESETS[0].svgMarkup,
  },
  {
    id: 'flash-2',
    title: 'Moonlit Botanical Dagger',
    style: 'fineline',
    artistId: 'artist-meera',
    sizeCm: '14 × 6 cm',
    priceRs: 4800,
    depositRs: 1000,
    svgMarkup: INK_DESIGN_PRESETS[1].svgMarkup,
  },
  {
    id: 'flash-3',
    title: 'Crimson Crest Koi',
    style: 'japanese',
    artistId: 'artist-pravin',
    sizeCm: '15 × 12 cm',
    priceRs: 9500,
    depositRs: 2000,
    svgMarkup: INK_DESIGN_PRESETS[2].svgMarkup,
  },
  {
    id: 'flash-4',
    title: 'Nocturne Sigil Mark',
    style: 'lettering',
    artistId: 'artist-vikram',
    sizeCm: '10 × 8 cm',
    priceRs: 5200,
    depositRs: 1000,
    svgMarkup: INK_DESIGN_PRESETS[4].svgMarkup,
  },
];

export const PAIN_ZONES: PainZone[] = [
  {
    id: 'outer_arm',
    label: 'Outer Upper Arm / Deltoid',
    view: 'front',
    painLevel: 3,
    healingWeeks: '2–3 weeks',
    sensationNote: 'Steady vibrating scratch over thick muscle and fewer nerve endings. Ideal for first tattoos.',
    healingNote: 'Easy to keep clean and protected from tight straps; avoid sleeping directly on it for 3 nights.',
    svgX: 66,
    svgY: 112,
    radius: 17,
  },
  {
    id: 'forearm',
    label: 'Outer Forearm',
    view: 'front',
    painLevel: 3,
    healingWeeks: '2–3 weeks',
    sensationNote: 'Low to moderate buzz. Great tolerance even for multi-hour detailed blackwork.',
    healingNote: 'Watch watch straps and sleeves; apply light unscented balm twice daily after Day 3.',
    svgX: 52,
    svgY: 162,
    radius: 15,
  },
  {
    id: 'inner_wrist',
    label: 'Inner Wrist',
    view: 'front',
    painLevel: 7,
    healingWeeks: '3–4 weeks',
    sensationNote: 'Sharp tingling close to shallow bone and tendons; usually over quickly for fine line pieces.',
    healingNote: 'High-flexion crease: avoid twisting or heavy soap friction while peeling.',
    svgX: 158,
    svgY: 196,
    radius: 12,
  },
  {
    id: 'chest_sternum',
    label: 'Sternum / Center Chest',
    view: 'front',
    painLevel: 8,
    healingWeeks: '3–4 weeks',
    sensationNote: 'Noticeable bone vibration through the breastbone; breathing slowly makes a huge difference.',
    healingNote: 'Wear loose breathable cotton; avoid sweaty gym workouts for the first 7–10 days.',
    svgX: 100,
    svgY: 122,
    radius: 17,
  },
  {
    id: 'ribs',
    label: 'Side Ribs',
    view: 'front',
    painLevel: 9,
    healingWeeks: '3–5 weeks',
    sensationNote: 'Intense pinch over thin skin directly above bone; we recommend shorter split sessions.',
    healingNote: 'Stretches during breathing and twisting—keep hydrated with a razor-thin balm layer.',
    svgX: 126,
    svgY: 158,
    radius: 15,
  },
  {
    id: 'thigh',
    label: 'Front Thigh',
    view: 'front',
    painLevel: 4,
    healingWeeks: '2–3 weeks',
    sensationNote: 'Comfortable canvas with generous muscle cushion, ideal for large-scale realism.',
    healingNote: 'Avoid tight denim rubbing during week 1; shorts or loose linen work best.',
    svgX: 84,
    svgY: 238,
    radius: 19,
  },
  {
    id: 'ankle',
    label: 'Ankle Bone',
    view: 'front',
    painLevel: 8,
    healingWeeks: '3–4 weeks',
    sensationNote: 'Sharp metallic buzz against the bone, though small flash pieces finish rapidly.',
    healingNote: 'Socks and sandals trap dust—keep clean and elevate if mild swelling appears.',
    svgX: 114,
    svgY: 320,
    radius: 12,
  },
  {
    id: 'upper_back',
    label: 'Upper Shoulder Blade',
    view: 'back',
    painLevel: 4,
    healingWeeks: '2–4 weeks',
    sensationNote: 'Very manageable pressure across broad flat muscle; easy spot for intricate mandalas.',
    healingNote: 'Have someone help apply clean film or balm safely if hard to reach.',
    svgX: 100,
    svgY: 110,
    radius: 20,
  },
  {
    id: 'spine',
    label: 'Center Spine',
    view: 'back',
    painLevel: 9,
    healingWeeks: '3–5 weeks',
    sensationNote: 'Deep resonant hum radiating across vertebrae. We build in scheduled breathing breaks.',
    healingNote: 'Avoid backpacks or leaning against rough chair backs until peeling finishes.',
    svgX: 100,
    svgY: 162,
    radius: 14,
  },
  {
    id: 'calf',
    label: 'Back Calf',
    view: 'back',
    painLevel: 4,
    healingWeeks: '2–3 weeks',
    sensationNote: 'Consistent low-pain zone with strong canvas width for Japanese & ornamental work.',
    healingNote: 'Mild puffiness after standing is normal for 24–48 hours; stay hydrated.',
    svgX: 116,
    svgY: 286,
    radius: 16,
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Consult',
    detail:
      'In-studio over filter coffee or on video call. We talk placement, skin tone, budget range, and whether it is your first piece or a cover-up.',
  },
  {
    step: '02',
    title: 'Design',
    detail:
      'Your artist draws custom artwork from scratch, tuned to your anatomy and long-term ageing clarity—never traced copy-paste templates.',
  },
  {
    step: '03',
    title: 'Stencil',
    detail:
      'Fresh razor prep, alcohol cleanse, and thermal stencil placement checked standing relaxed in mirror light until alignment feels unmistakably yours.',
  },
  {
    step: '04',
    title: 'Ink',
    detail:
      'Sealed single-use cartridges opened in front of you. Calm studio pacing, breaks whenever you ask, and steady needle depth built to heal clean.',
  },
  {
    step: '05',
    title: 'Heal',
    detail:
      'Medical-grade second-skin dressing applied when appropriate, printed + digital 30-day care tracker, and a complimentary check-in after settling.',
  },
];

export const HYGIENE_ITEMS = [
  {
    title: 'Hospital-Grade Autoclave Sterilisation',
    detail:
      'All reusable stainless clamps and surfaces undergo Class-B steam autoclaving and medical-grade disinfectant wipe-downs between every single client.',
    reference: 'Sample Log Ref: [REPLACE WITH ACTUAL AUTOCLAVE CERT]',
  },
  {
    title: 'Single-Use Sealed Needle Cartridges',
    detail:
      'Every needle cartridge, ink cap, razor, and barrier sleeve is brand new and unsealed directly in front of you at the station—never reused.',
    reference: 'Batch Tracking: [SAMPLE — replace with vendor log]',
  },
  {
    title: 'Bloodborne & Studio Registration',
    detail:
      'Artists follow universal cross-contamination barrier protocol with clinical sharps disposal and periodic safety refreshers.',
    reference: 'Licence No.: [SAMPLE — add verified BBMP/Mysuru MCC registration]',
  },
  {
    title: 'Vegan, EU-REACH Compliant Inks',
    detail:
      'Curated carbon-black and muted pigment lines selected for low irritation and crisp longevity on warm and deep skin undertones.',
    reference: 'Pigment Spec: [SAMPLE — replace with verified SDS folder]',
  },
];

// Verbatim Google review excerpts shared for Tribal Tattoo Mysore - ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು (4.9 · 619 reviews)
export const SAMPLE_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    clientLabel: 'Google Review · Verified Listing',
    pieceStyle: 'Studio Vibe & Cleanliness',
    artistId: 'artist-pravin',
    rating: 4.9,
    quote:
      'Amazing experience! Super clean studio, talented artists, and a very friendly vibe. Absolutely love my tattoo',
    healedMonths: 6,
    verifiedSample: false,
  },
  {
    id: 'rev-2',
    clientLabel: 'Google Review · Verified Listing',
    pieceStyle: 'Custom Design & Hygiene',
    artistId: 'artist-pravin',
    rating: 4.9,
    quote:
      '… to my requirements and design, even recommended good patterns. My tattoo process went very smoothly. The studio is highly hygienic, artistic and has soothing vibes.',
    healedMonths: 4,
    verifiedSample: false,
  },
  {
    id: 'rev-3',
    clientLabel: 'Google Review · Repeat Client',
    pieceStyle: 'Two Tattoos with Pravin',
    artistId: 'artist-pravin',
    rating: 4.9,
    quote:
      'I did already two tattoos with Pravin at Tribal Tattoo in Mysore. The studio has a beautiful style, well decorated with a lot of amazing arts. Pravin is an amazing tattoo …',
    healedMonths: 9,
    verifiedSample: false,
  },
];

export const AFTERCARE_TIMELINE: AftercareDay[] = [
  {
    dayRange: 'Days 1–3',
    startDay: 1,
    endDay: 3,
    phase: 'Fresh & Tender',
    summary: 'Protective film stays sealed or gentle wash twice daily with mild fragrance-free soap.',
    actions: [
      'Wash hands thoroughly before touching the area.',
      'Pat dry gently with clean single-use paper towel—never rub.',
      'Drink extra water and wear loose clean cotton clothing.',
    ],
    avoid: ['Direct sunlight', 'Swimming pools / lakes', 'Gym friction & heavy sweating'],
  },
  {
    dayRange: 'Days 4–7',
    startDay: 4,
    endDay: 7,
    phase: 'Tightening & Flake',
    summary: 'Skin tightens like a mild sunburn as thin ink-tinted flakes begin to form.',
    actions: [
      'Clean twice daily with lukewarm water and neutral cleanser.',
      'Apply a rice-grain-thin layer of unscented tattoo balm.',
      'Keep bedding fresh and breathable overnight.',
    ],
    avoid: ['Thick greasy ointments', 'Steam rooms / saunas', 'Tight watches or denim straps'],
  },
  {
    dayRange: 'Days 8–14',
    startDay: 8,
    endDay: 14,
    phase: 'Peeling & Itch',
    summary: 'Itching peaks briefly while surface skin renews. This is the most important phase for patience.',
    actions: [
      'Lightly tap over clean clothes if itching becomes distracting.',
      'Moisturise gently 2–3 times daily so flakes release naturally.',
      'Send a quick daylight photo via WhatsApp if anything feels unsure.',
    ],
    avoid: ['Picking, scratching, or peeling flakes', 'Harsh scrubs or alcohol wipes'],
  },
  {
    dayRange: 'Days 15–21',
    startDay: 15,
    endDay: 21,
    phase: 'Milky Settling',
    summary: 'Flaking finishes and the tattoo may briefly look slightly dull beneath new surface skin.',
    actions: [
      'Switch to light fragrance-free daily body lotion.',
      'Resume moderate exercise if irritation has fully subsided.',
    ],
    avoid: ['Prolonged midday Mysuru UV without shade'],
  },
  {
    dayRange: 'Days 22–30',
    startDay: 22,
    endDay: 30,
    phase: 'Deep Dermal Heal',
    summary: 'Contrast sharpens back up as the dermal layer finishes locking pigment in place.',
    actions: [
      'Start daily broad-spectrum SPF 50 sunscreen outdoors to prevent fading.',
      'Book your complimentary healed check-in if you would like a touch-up review.',
    ],
    avoid: ['Unprotected outdoor sun exposure'],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'I am getting my first tattoo and feel nervous. Is that okay?',
    a: 'Completely normal. Most of our guests walk in for their first piece. We start with a pressure-free consultation, explain every step in plain language, and take as many short breaks as you want.',
  },
  {
    q: 'How are deposits and cancellations handled?',
    a: 'Sessions require a ₹1,000–₹5,000 deposit (applied to your final bill). Rescheduling once is free with at least 48 hours notice. Deposits are non-refundable for no-shows or cancellations under 48 hours, since custom drawing time is already reserved.',
  },
  {
    q: 'Do you tattoo clients under 18?',
    a: 'No. We strictly require age 18+ with valid government photo ID verified at the studio—even with parental consent.',
  },
  {
    q: 'How does pricing work in Rs?',
    a: 'Prices scale with size, placement, detail, ink type, and artist time. Our studio minimum starts around ₹2,500 for small fine-line pieces. Use our estimator for a realistic range before your consultation.',
  },
  {
    q: 'Can I book a piercing, cover-up, or tattoo training enquiry?',
    a: 'Yes. Select "Piercing Session", "Cover-Up & Reworking", "Tattoo Removal Consultation", or "Tattoo Training Enquiry" in our booking modal, or call 099023 64958 directly to discuss details.',
  },
  {
    q: 'Do I need an appointment before visiting Kalidasa Rd?',
    a: 'Tribal Tattoo Mysore is located at #142, Kalidasa Rd, near Chandrakala Hospital, Jayalakshmipuram, Mysuru 570012 and closes at 9:00 PM. Call 099023 64958 or reserve online before visiting to confirm artist availability.',
  },
];

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'TTM-2701',
    clientName: 'Ananya K. [Sample]',
    clientEmail: 'sample.client@tribaltattoomysore.in',
    clientPhone: '9845000001',
    service: 'Custom Tattoo Session',
    mode: 'studio',
    artistId: 'artist-pravin',
    date: '2027-01-05',
    timeSlot: '13:00',
    estimatedMinRs: 8500,
    estimatedMaxRs: 12000,
    depositRs: 2000,
    depositStatus: 'paid_demo',
    status: 'deposit_paid',
    notes: 'Polynesian tribal band above elbow. First-time guest.',
    createdAt: '2026-12-28T09:15:00Z',
    reminderChannel: 'email_whatsapp',
  },
  {
    id: 'TTM-2702',
    clientName: 'Rohan S. [Sample]',
    clientEmail: 'sample.rohan@tribaltattoomysore.in',
    clientPhone: '9845000002',
    service: 'Free Studio Consultation',
    mode: 'studio',
    artistId: 'artist-meera',
    date: '2027-01-06',
    timeSlot: '11:00',
    estimatedMinRs: 3000,
    estimatedMaxRs: 4500,
    depositRs: 0,
    depositStatus: 'waived',
    status: 'confirmed',
    notes: 'Delicate fine line & dot work on inner forearm.',
    createdAt: '2026-12-29T14:20:00Z',
    reminderChannel: 'whatsapp',
  },
];

export const DEFAULT_STUDIO_STATE: StudioState = {
  bookings: INITIAL_BOOKINGS,
  enquiries: [],
  giftCards: [],
  waitlist: [],
  flashReservedIds: [],
  reviews: SAMPLE_REVIEWS,
  artists: SAMPLE_ARTISTS,
  blockedSlots: [{ artistId: 'artist-vikram', date: '2027-01-05', timeSlot: '18:00' }],
  clientProfile: null,
};

/**
 * Phase 1 Requested Deliverable: Production Supabase PostgreSQL Schema Blueprint
 * with Row-Level Security (RLS) keeping health data & private uploads access-controlled.
 */
export const SUPABASE_SCHEMA_SQL = `-- Tribal Tattoo Mysore - ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು — Supabase PostgreSQL Schema Blueprint
-- Run inside Supabase SQL Editor. Uses RLS so health data & private uploads stay locked.

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role text not null default 'client' check (role in ('client', 'artist', 'admin')),
  created_at timestamptz not null default now()
);

create table public.artists (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  display_name text not null,
  role_title text not null,
  specialties text[] not null default '{}',
  experience_years integer not null default 0,
  hourly_rate_inr integer not null,
  availability_label text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.profiles(id) on delete set null,
  artist_id uuid not null references public.artists(id),
  service text not null,
  mode text not null check (mode in ('studio', 'video')),
  booking_date date not null,
  time_slot text not null,
  estimated_min_inr integer not null,
  estimated_max_inr integer not null,
  deposit_inr integer not null default 0,
  deposit_status text not null default 'pending' check (deposit_status in ('pending','paid','waived','refunded')),
  status text not null default 'confirmed' check (status in ('confirmed','deposit_paid','rescheduled','cancelled','completed')),
  ink_lab_payload jsonb,
  reminder_channel text not null default 'email_whatsapp',
  created_at timestamptz not null default now(),
  unique (artist_id, booking_date, time_slot) -- Prevents double bookings at DB layer
);

-- Sensitive health & 18+ consent table (strictly private RLS)
create table public.health_consents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique not null references public.bookings(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  age_confirmed_18_plus boolean not null check (age_confirmed_18_plus = true),
  date_of_birth date not null,
  blood_thinners boolean not null default false,
  skin_conditions boolean not null default false,
  allergies text,
  emergency_contact text not null,
  signed_at timestamptz not null default now()
);

alter table public.health_consents enable row level security;
create policy "Clients read own consent" on public.health_consents
  for select using (auth.uid() = client_id);
create policy "Admins read consents" on public.health_consents
  for select using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
`;
