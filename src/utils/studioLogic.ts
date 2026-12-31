import type { BookingRecord, TattooStyleId } from '../types/studio';

export interface PriceEstimateInput {
  style: TattooStyleId;
  sizeCm: number; // longest side in cm (3..60)
  complexity: 'minimal' | 'detailed' | 'custom_full';
  inkType: 'black' | 'black_and_red' | 'color';
  isCoverUp?: boolean;
}

export interface PriceEstimateResult {
  minRs: number;
  maxRs: number;
  estimatedHoursMin: number;
  estimatedHoursMax: number;
  depositRs: number;
}

const STYLE_MULTIPLIER: Record<TattooStyleId, number> = {
  fineline: 1.0,
  lettering: 0.95,
  blackwork: 1.12,
  japanese: 1.25,
  realism: 1.35,
};

const COMPLEXITY_MULTIPLIER: Record<PriceEstimateInput['complexity'], number> = {
  minimal: 0.85,
  detailed: 1.2,
  custom_full: 1.55,
};

const INK_MULTIPLIER: Record<PriceEstimateInput['inkType'], number> = {
  black: 1.0,
  black_and_red: 1.12,
  color: 1.28,
};

export function roundToNearest500(val: number): number {
  return Math.max(1500, Math.round(val / 500) * 500);
}

/**
 * Calculates a transparent price RANGE in INR (Rs), never a fixed quote.
 */
export function estimatePriceRange(input: PriceEstimateInput): PriceEstimateResult {
  const clampedSize = Math.max(3, Math.min(60, Number.isFinite(input.sizeCm) ? input.sizeCm : 8));
  // Non-linear scaling: small pieces have a studio setup minimum, larger pieces scale with area.
  const baseCost = 2200 + Math.pow(clampedSize, 1.34) * 290;
  const mult =
    STYLE_MULTIPLIER[input.style] *
    COMPLEXITY_MULTIPLIER[input.complexity] *
    INK_MULTIPLIER[input.inkType] *
    (input.isCoverUp ? 1.22 : 1.0);

  const rawMid = baseCost * mult;
  const minRs = roundToNearest500(rawMid * 0.84);
  const maxRs = roundToNearest500(rawMid * 1.24);

  const estimatedHoursMin = Math.max(1, Math.round((rawMid / 3200) * 2) / 2);
  const estimatedHoursMax = Math.max(
    estimatedHoursMin + 0.5,
    Math.round(((rawMid * 1.35) / 3200) * 2) / 2
  );

  // Typical booking deposit ~20% capped between ₹1,000 and ₹5,000
  const depositRs = Math.min(5000, Math.max(1000, Math.round((minRs * 0.2) / 500) * 500));

  return {
    minRs,
    maxRs,
    estimatedHoursMin,
    estimatedHoursMax,
    depositRs,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function isSlotAvailable(
  bookings: BookingRecord[],
  blockedSlots: { artistId: string; date: string; timeSlot: string }[],
  artistId: string,
  date: string,
  timeSlot: string,
  excludeBookingId?: string
): boolean {
  const blocked = blockedSlots.some(
    (s) => s.artistId === artistId && s.date === date && s.timeSlot === timeSlot
  );
  if (blocked) return false;

  const taken = bookings.some(
    (b) =>
      b.id !== excludeBookingId &&
      b.status !== 'cancelled' &&
      b.artistId === artistId &&
      b.date === date &&
      b.timeSlot === timeSlot
  );
  return !taken;
}

export interface AgeingFilterParams {
  years: number;
  blurPx: number;
  opacity: number;
  spreadPx: number;
  warmth: number; // 0..1 slight sub-dermal shift
  contrast: number;
  label: string;
}

export function getAgeingParams(years: number): AgeingFilterParams {
  const y = Math.max(0, Math.min(10, years));
  if (y === 0) {
    return {
      years: 0,
      blurPx: 0,
      opacity: 0.94,
      spreadPx: 0,
      warmth: 0,
      contrast: 1.05,
      label: 'Fresh (Day 1)',
    };
  }
  const t = y / 10;
  return {
    years: y,
    blurPx: Number((0.18 + t * 1.45).toFixed(2)),
    opacity: Number((0.9 - t * 0.24).toFixed(2)),
    spreadPx: Number((t * 1.6).toFixed(2)),
    warmth: Number((t * 0.28).toFixed(2)),
    contrast: Number((1.02 - t * 0.22).toFixed(2)),
    label: y <= 1 ? 'Settled (1 Year)' : y <= 5 ? 'Lived-In (5 Years)' : 'Matured (10 Years)',
  };
}

export function calculateAgeYears(dobIso: string, todayIso = '2026-12-30'): number {
  if (!dobIso) return -1;
  const dob = new Date(`${dobIso}T00:00:00Z`);
  const today = new Date(`${todayIso}T00:00:00Z`);
  if (Number.isNaN(dob.getTime())) return -1;
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const m = today.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && today.getUTCDate() < dob.getUTCDate())) {
    age--;
  }
  return age;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateBookingSubmission(params: {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  timeSlot: string;
  artistId: string;
  ageConfirmed18Plus: boolean;
  dateOfBirth: string;
  isConsultation: boolean;
  slotFree: boolean;
}): BookingValidationResult {
  const errors: string[] = [];
  if (!params.clientName.trim() || params.clientName.trim().length < 2) {
    errors.push('Enter your full name.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(params.clientEmail.trim())) {
    errors.push('Enter a valid email address for booking confirmation.');
  }
  if (params.clientPhone.replace(/\D/g, '').length < 10) {
    errors.push('Enter a 10-digit WhatsApp or phone number.');
  }
  if (!params.date || !params.timeSlot || !params.artistId) {
    errors.push('Select an artist, date, and available time slot.');
  }
  if (!params.slotFree) {
    errors.push('That slot is already reserved. Please choose another time.');
  }
  if (!params.isConsultation) {
    if (!params.ageConfirmed18Plus) {
      errors.push('Confirm you are 18 years or older to book a tattoo session.');
    }
    const age = calculateAgeYears(params.dateOfBirth);
    if (params.dateOfBirth && age < 18) {
      errors.push('Clients must be at least 18 years old at the time of tattooing.');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function getHealingPhaseLabel(day: number): string {
  const d = Math.max(1, Math.min(30, Math.round(day)));
  if (d <= 3) return 'Days 1–3 · Fresh & Tender';
  if (d <= 7) return 'Days 4–7 · Tightening & Flake';
  if (d <= 14) return 'Days 8–14 · Peeling & Itch';
  if (d <= 21) return 'Days 15–21 · Milky Settling';
  return 'Days 22–30 · Deep Dermal Heal';
}

export const STUDIO_TIME_SLOTS = ['11:00', '13:00', '15:30', '18:00'] as const;
