export type TattooStyleId = 'blackwork' | 'fineline' | 'realism' | 'japanese' | 'lettering';

export type PlacementId = 'forearm' | 'upper_arm' | 'shoulder' | 'calf';

export type BookingService =
  | 'Custom Tattoo Session'
  | 'Large-Scale / Full-Body Planning'
  | 'Piercing Session'
  | 'Cover-Up & Reworking'
  | 'Free Studio Consultation'
  | 'Paid Video Consultation'
  | 'Flash Piece Reservation'
  | 'Cover-Up Assessment'
  | 'Tattoo Removal Consultation'
  | 'Tattoo Training Enquiry';

export type BookingMode = 'studio' | 'video';

export type BookingStatus = 'confirmed' | 'deposit_paid' | 'rescheduled' | 'cancelled' | 'completed';

export interface TattooStyle {
  id: TattooStyleId;
  roomNumber: string;
  name: string;
  subtitle: string;
  description: string;
  startingPriceRs: number;
  sessionRange: string;
  image: string;
  imageAlt: string;
  accentNote: string;
}

export interface Artist {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  specialties: TattooStyleId[];
  hourlyRateRs: number;
  bio: string;
  availability: string;
  portraitImage: string;
  portfolioImages: { src: string; title: string; style: string }[];
  active: boolean;
}

export interface FlashDesign {
  id: string;
  title: string;
  style: TattooStyleId;
  artistId: string;
  sizeCm: string;
  priceRs: number;
  depositRs: number;
  svgMarkup: string;
  reservedBy?: string;
}

export interface InkDesignPreset {
  id: string;
  name: string;
  style: TattooStyleId;
  defaultScale: number;
  svgMarkup: string;
}

export interface InkLabPayload {
  designId: string;
  designName: string;
  customImageUrl?: string;
  placement: PlacementId;
  scale: number;
  rotationDeg: number;
  offsetX: number;
  offsetY: number;
  ageYears: number;
  skinTone: string;
  createdAt: string;
}

export interface HealthConsent {
  ageConfirmed18Plus: boolean;
  fullName: string;
  dateOfBirth: string;
  bloodThinners: boolean;
  skinConditions: boolean;
  allergies: string;
  emergencyContact: string;
  signedAt: string;
}

export interface BookingRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  service: BookingService;
  mode: BookingMode;
  artistId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "14:00"
  estimatedMinRs: number;
  estimatedMaxRs: number;
  depositRs: number;
  depositStatus: 'paid_demo' | 'pending' | 'waived' | 'refunded';
  status: BookingStatus;
  notes: string;
  inkLabPayload?: InkLabPayload;
  consent?: HealthConsent;
  flashDesignId?: string;
  createdAt: string;
  reminderChannel: 'email_whatsapp' | 'whatsapp' | 'email';
}

export interface EnquiryRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  idea: string;
  placement: string;
  sizeCm: string;
  inkType: 'black' | 'color' | 'black_and_red';
  budgetRange: string;
  referenceImageName?: string;
  referenceImageData?: string;
  createdAt: string;
}

export interface GiftCardRecord {
  id: string;
  code: string;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  amountRs: number;
  message: string;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  name: string;
  phoneOrEmail: string;
  artistId: string;
  preferredWindow: string;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  clientLabel: string;
  pieceStyle: string;
  artistId: string;
  rating: number;
  quote: string;
  healedMonths: number;
  verifiedSample: boolean;
}

export interface PainZone {
  id: string;
  label: string;
  view: 'front' | 'back';
  painLevel: number; // 1-10
  healingWeeks: string;
  sensationNote: string;
  healingNote: string;
  svgX: number;
  svgY: number;
  radius: number;
}

export interface AftercareDay {
  dayRange: string;
  startDay: number;
  endDay: number;
  phase: string;
  summary: string;
  actions: string[];
  avoid: string[];
}

export interface ClientProfile {
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'admin';
  savedDesigns: InkLabPayload[];
}

export interface StudioState {
  bookings: BookingRecord[];
  enquiries: EnquiryRecord[];
  giftCards: GiftCardRecord[];
  waitlist: WaitlistEntry[];
  flashReservedIds: string[];
  reviews: ReviewItem[];
  artists: Artist[];
  blockedSlots: { artistId: string; date: string; timeSlot: string }[];
  clientProfile: ClientProfile | null;
}
