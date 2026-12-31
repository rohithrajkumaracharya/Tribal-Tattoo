import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimatePriceRange,
  isSlotAvailable,
  getAgeingParams,
  calculateAgeYears,
  validateBookingSubmission,
  getHealingPhaseLabel,
  formatInr,
} from './studioLogic';
import type { BookingRecord } from '../types/studio';

const baseBooking: BookingRecord = {
  id: 'b-1',
  clientName: 'Rohan',
  clientEmail: 'rohan@example.com',
  clientPhone: '9876543210',
  service: 'Custom Tattoo Session',
  mode: 'studio',
  artistId: 'artist-arjun',
  date: '2027-01-05',
  timeSlot: '13:00',
  estimatedMinRs: 6000,
  estimatedMaxRs: 9000,
  depositRs: 1500,
  depositStatus: 'paid_demo',
  status: 'deposit_paid',
  notes: '',
  createdAt: '2026-12-30T10:00:00Z',
  reminderChannel: 'email_whatsapp',
};

test('estimatePriceRange returns a range in INR where min < max and deposit is bounded', () => {
  const small = estimatePriceRange({
    style: 'fineline',
    sizeCm: 6,
    complexity: 'minimal',
    inkType: 'black',
  });
  const large = estimatePriceRange({
    style: 'realism',
    sizeCm: 28,
    complexity: 'custom_full',
    inkType: 'color',
    isCoverUp: true,
  });

  assert.ok(small.minRs < small.maxRs);
  assert.ok(large.minRs > small.maxRs);
  assert.ok(small.depositRs >= 1000 && small.depositRs <= 5000);
  assert.ok(large.depositRs >= 1000 && large.depositRs <= 5000);
  assert.equal(formatInr(4500), '₹4,500');
});

test('isSlotAvailable prevents double bookings and ignores cancelled appointments', () => {
  assert.equal(
    isSlotAvailable([baseBooking], [], 'artist-arjun', '2027-01-05', '13:00'),
    false
  );
  assert.equal(
    isSlotAvailable([baseBooking], [], 'artist-arjun', '2027-01-05', '15:30'),
    true
  );
  // Excluding self (reschedule)
  assert.equal(
    isSlotAvailable([baseBooking], [], 'artist-arjun', '2027-01-05', '13:00', 'b-1'),
    true
  );
  // Cancelled releases slot
  const cancelled: BookingRecord = { ...baseBooking, status: 'cancelled' };
  assert.equal(
    isSlotAvailable([cancelled], [], 'artist-arjun', '2027-01-05', '13:00'),
    true
  );
  // Blocked slot prevents booking
  assert.equal(
    isSlotAvailable(
      [],
      [{ artistId: 'artist-arjun', date: '2027-01-06', timeSlot: '11:00' }],
      'artist-arjun',
      '2027-01-06',
      '11:00'
    ),
    false
  );
});

test('getAgeingParams softens ink progressively from 0 to 10 years', () => {
  const fresh = getAgeingParams(0);
  const y1 = getAgeingParams(1);
  const y5 = getAgeingParams(5);
  const y10 = getAgeingParams(10);

  assert.equal(fresh.blurPx, 0);
  assert.ok(y1.blurPx > fresh.blurPx);
  assert.ok(y5.blurPx > y1.blurPx);
  assert.ok(y10.blurPx > y5.blurPx);
  assert.ok(y10.opacity < fresh.opacity);
  assert.ok(y10.warmth > fresh.warmth);
});

test('validateBookingSubmission enforces 18+ age verification on tattoo sessions', () => {
  assert.equal(calculateAgeYears('2010-01-01', '2026-12-30'), 16);
  assert.equal(calculateAgeYears('2005-06-15', '2026-12-30'), 21);

  const minorResult = validateBookingSubmission({
    clientName: 'Sam Test',
    clientEmail: 'sam@example.com',
    clientPhone: '9876543210',
    date: '2027-01-10',
    timeSlot: '11:00',
    artistId: 'artist-arjun',
    ageConfirmed18Plus: true,
    dateOfBirth: '2011-05-05',
    isConsultation: false,
    slotFree: true,
  });
  assert.equal(minorResult.valid, false);
  assert.ok(minorResult.errors.some((e) => e.includes('18')));

  const validResult = validateBookingSubmission({
    clientName: 'Kiran Nair',
    clientEmail: 'kiran@example.com',
    clientPhone: '9845012345',
    date: '2027-01-10',
    timeSlot: '11:00',
    artistId: 'artist-arjun',
    ageConfirmed18Plus: true,
    dateOfBirth: '1999-08-12',
    isConsultation: false,
    slotFree: true,
  });
  assert.equal(validResult.valid, true);
  assert.equal(validResult.errors.length, 0);
});

test('getHealingPhaseLabel maps day numbers to aftercare phases', () => {
  assert.ok(getHealingPhaseLabel(2).includes('Days 1–3'));
  assert.ok(getHealingPhaseLabel(6).includes('Days 4–7'));
  assert.ok(getHealingPhaseLabel(12).includes('Days 8–14'));
  assert.ok(getHealingPhaseLabel(18).includes('Days 15–21'));
  assert.ok(getHealingPhaseLabel(27).includes('Days 22–30'));
});
