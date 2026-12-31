import { useState, type ChangeEvent, type FormEvent } from 'react';
import { X, CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  STUDIO_TIME_SLOTS,
  estimatePriceRange,
  formatInr,
  isSlotAvailable,
  validateBookingSubmission,
} from '../utils/studioLogic';
import type {
  Artist,
  BookingMode,
  BookingRecord,
  BookingService,
  EnquiryRecord,
  FlashDesign,
  GiftCardRecord,
  InkLabPayload,
  WaitlistEntry,
} from '../types/studio';

export type BookingModalTab = 'book' | 'enquiry' | 'giftcard' | 'waitlist';

interface BookingModalProps {
  open: boolean;
  initialTab: BookingModalTab;
  artists: Artist[];
  bookings: BookingRecord[];
  blockedSlots: { artistId: string; date: string; timeSlot: string }[];
  preselectedArtistId?: string | null;
  attachedInkLab?: InkLabPayload | null;
  attachedFlash?: FlashDesign | null;
  prefillNotes?: string;
  onClose: () => void;
  onCreateBooking: (booking: BookingRecord) => void;
  onCreateEnquiry: (enquiry: EnquiryRecord) => void;
  onCreateGiftCard: (card: GiftCardRecord) => void;
  onCreateWaitlist: (entry: WaitlistEntry) => void;
}

export default function BookingModal({
  open,
  initialTab,
  artists,
  bookings,
  blockedSlots,
  preselectedArtistId,
  attachedInkLab,
  attachedFlash,
  prefillNotes,
  onClose,
  onCreateBooking,
  onCreateEnquiry,
  onCreateGiftCard,
  onCreateWaitlist,
}: BookingModalProps) {
  const [tab, setTab] = useState<BookingModalTab>(initialTab);
  const [service, setService] = useState<BookingService>(
    attachedFlash ? 'Flash Piece Reservation' : 'Custom Tattoo Session'
  );
  const [mode, setMode] = useState<BookingMode>('studio');
  const [artistId, setArtistId] = useState<string>(
    preselectedArtistId || attachedFlash?.artistId || artists[0]?.id || 'artist-pravin'
  );
  const [date, setDate] = useState<string>('2027-01-05');
  const [timeSlot, setTimeSlot] = useState<string>('15:30');
  const [clientName, setClientName] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [reminderChannel, setReminderChannel] = useState<'email_whatsapp' | 'whatsapp' | 'email'>('email_whatsapp');
  const [notes, setNotes] = useState<string>(prefillNotes || '');

  // Digital consent & 18+ health form
  const [ageConfirmed18Plus, setAgeConfirmed18Plus] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState('1998-05-14');
  const [bloodThinners, setBloodThinners] = useState(false);
  const [skinConditions, setSkinConditions] = useState(false);
  const [allergies, setAllergies] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  // Enquiry fields
  const [enqIdea, setEnqIdea] = useState('');
  const [enqPlacement, setEnqPlacement] = useState('Forearm');
  const [enqSize, setEnqSize] = useState('12 cm');
  const [enqInk, setEnqInk] = useState<'black' | 'color' | 'black_and_red'>('black');
  const [enqBudget, setEnqBudget] = useState('₹6,000 – ₹12,000');
  const [enqRefName, setEnqRefName] = useState<string | undefined>();
  const [enqRefData, setEnqRefData] = useState<string | undefined>();

  // Gift card fields
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftEmail, setGiftEmail] = useState('');
  const [giftSender, setGiftSender] = useState('');
  const [giftAmount, setGiftAmount] = useState(5000);
  const [giftMsg, setGiftMsg] = useState('');

  // Waitlist fields
  const [waitName, setWaitName] = useState('');
  const [waitContact, setWaitContact] = useState('');
  const [waitWindow, setWaitWindow] = useState('Weekends · Next 30 days');

  const [errors, setErrors] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  if (!open) return null;

  const isConsult = service === 'Free Studio Consultation' || service === 'Paid Video Consultation';
  const est = attachedFlash
    ? { minRs: attachedFlash.priceRs, maxRs: attachedFlash.priceRs, depositRs: attachedFlash.depositRs }
    : service === 'Free Studio Consultation'
    ? { minRs: 0, maxRs: 0, depositRs: 0 }
    : service === 'Paid Video Consultation'
    ? { minRs: 500, maxRs: 500, depositRs: 500 }
    : estimatePriceRange({ style: 'blackwork', sizeCm: 11, complexity: 'detailed', inkType: 'black' });

  const slotFree = isSlotAvailable(bookings, blockedSlots, artistId, date, timeSlot);

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateBookingSubmission({
      clientName,
      clientEmail,
      clientPhone,
      date,
      timeSlot,
      artistId,
      ageConfirmed18Plus,
      dateOfBirth,
      isConsultation: isConsult,
      slotFree,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const newRecord: BookingRecord = {
      id: `TTM-${Math.floor(3000 + Math.random() * 6999)}`,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      service,
      mode,
      artistId,
      date,
      timeSlot,
      estimatedMinRs: est.minRs,
      estimatedMaxRs: est.maxRs,
      depositRs: est.depositRs,
      depositStatus: est.depositRs > 0 ? 'paid_demo' : 'waived',
      status: est.depositRs > 0 ? 'deposit_paid' : 'confirmed',
      notes: notes.trim(),
      inkLabPayload: attachedInkLab || undefined,
      flashDesignId: attachedFlash?.id,
      consent: isConsult
        ? undefined
        : {
            ageConfirmed18Plus,
            fullName: clientName.trim(),
            dateOfBirth,
            bloodThinners,
            skinConditions,
            allergies: allergies.trim(),
            emergencyContact: emergencyContact.trim(),
            signedAt: new Date().toISOString(),
          },
      createdAt: new Date().toISOString(),
      reminderChannel,
    };

    onCreateBooking(newRecord);
    setErrors([]);
    setConfirmation(
      `Booking ${newRecord.id} confirmed for ${date} at ${timeSlot}. Demo confirmation queued via ${reminderChannel.replace('_', ' & ')}. View, reschedule, or cancel anytime in the Client Portal.`
    );
  };

  const handleEnquiryUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEnqRefName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setEnqRefData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleEnquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !enqIdea.trim()) {
      setErrors(['Enter your name, email, and tattoo idea description.']);
      return;
    }
    onCreateEnquiry({
      id: `ENQ-${Date.now().toString().slice(-4)}`,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      idea: enqIdea.trim(),
      placement: enqPlacement,
      sizeCm: enqSize,
      inkType: enqInk,
      budgetRange: enqBudget,
      referenceImageName: enqRefName,
      referenceImageData: enqRefData,
      createdAt: new Date().toISOString(),
    });
    setErrors([]);
    setConfirmation('Custom enquiry logged! Your artist will respond with placement and pricing guidance.');
  };

  const handleGiftSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!giftRecipient.trim() || !giftEmail.trim()) {
      setErrors(['Enter recipient name and email.']);
      return;
    }
    const code = `TRIBAL-${Math.floor(100000 + Math.random() * 899999)}`;
    onCreateGiftCard({
      id: `GC-${Date.now()}`,
      code,
      recipientName: giftRecipient.trim(),
      recipientEmail: giftEmail.trim(),
      senderName: giftSender.trim() || 'A Friend',
      amountRs: giftAmount,
      message: giftMsg.trim(),
      createdAt: new Date().toISOString(),
    });
    setErrors([]);
    setConfirmation(`Demo Gift Card issued: ${code} for ${formatInr(giftAmount)}.`);
  };

  const handleWaitlistSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!waitName.trim() || !waitContact.trim()) {
      setErrors(['Enter your name and WhatsApp or email.']);
      return;
    }
    onCreateWaitlist({
      id: `WL-${Date.now()}`,
      name: waitName.trim(),
      phoneOrEmail: waitContact.trim(),
      artistId,
      preferredWindow: waitWindow,
      createdAt: new Date().toISOString(),
    });
    setErrors([]);
    setConfirmation('Added to the priority waitlist. We will notify you when a slot opens.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tribal Tattoo Mysore Booking and Studio Requests"
      className="fixed inset-0 z-[80] bg-black/85 flex items-start md:items-center justify-center p-3 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#141312] border border-[#EDE6D9]/20 p-5 md:p-8 my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking dialog"
          className="absolute top-4 right-4 w-10 h-10 border border-[#EDE6D9]/20 hover:border-[#B08D57] text-[#EDE6D9] flex items-center justify-center cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="pr-12 mb-5">
          <p className="text-xs tracking-[0.2em] text-[#B08D57]">Tribal Tattoo Mysore · ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#EDE6D9] mt-1">
            Reserve Your Chair
          </h2>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#EDE6D9]/12 pb-4 mb-6">
          {(
            [
              { id: 'book', label: 'Book Appointment' },
              { id: 'enquiry', label: 'Custom Enquiry' },
              { id: 'giftcard', label: 'Gift Cards' },
              { id: 'waitlist', label: 'Waitlist' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setErrors([]);
                setConfirmation(null);
              }}
              className={`px-3.5 py-2 text-xs cursor-pointer border ${
                tab === item.id
                  ? 'bg-[#9E1B1B] border-[#9E1B1B] text-[#EDE6D9]'
                  : 'border-[#EDE6D9]/15 text-[#CFC6B8] hover:text-[#EDE6D9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {confirmation ? (
          <div className="py-8 text-center space-y-4">
            <CheckCircle2 size={38} className="mx-auto text-[#B08D57]" />
            <p className="font-display text-2xl text-[#EDE6D9]">Confirmed</p>
            <p className="text-sm text-[#CFC6B8] max-w-md mx-auto leading-relaxed">
              {confirmation}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 px-6 py-2.5 bg-[#9E1B1B] text-[#EDE6D9] text-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            {errors.length > 0 && (
              <div
                role="alert"
                className="mb-5 p-3.5 bg-[#9E1B1B]/20 border border-[#9E1B1B] text-xs text-[#EDE6D9] space-y-1"
              >
                {errors.map((err) => (
                  <p key={err} className="flex items-center gap-2">
                    <ShieldAlert size={14} className="shrink-0" />
                    <span>{err}</span>
                  </p>
                ))}
              </div>
            )}

            {tab === 'book' && (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                {attachedInkLab && (
                  <div className="p-3 bg-[#0B0B0B] border border-[#B08D57]/40 text-xs text-[#EDE6D9] flex flex-wrap justify-between gap-2">
                    <span>
                      Attached Ink Lab Design: <strong>{attachedInkLab.designName}</strong> ·{' '}
                      {attachedInkLab.placement.replace('_', ' ')} · {Math.round(attachedInkLab.scale * 100)}% scale
                    </span>
                    <span className="text-[#B08D57]">Sent with booking</span>
                  </div>
                )}

                {attachedFlash && (
                  <div className="p-3 bg-[#0B0B0B] border border-[#9E1B1B]/50 text-xs text-[#EDE6D9]">
                    Reserving Flash Sheet: <strong>{attachedFlash.title}</strong> ({formatInr(attachedFlash.priceRs)})
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-[#CFC6B8]">Service</span>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value as BookingService)}
                      className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                    >
                      <option value="Custom Tattoo Session">Custom Tattoo Session</option>
                      <option value="Large-Scale / Full-Body Planning">Large-Scale / Full-Body Planning</option>
                      <option value="Piercing Session">Piercing Session</option>
                      <option value="Cover-Up & Reworking">Cover-Up & Reworking</option>
                      <option value="Free Studio Consultation">Free Studio Consultation</option>
                      <option value="Paid Video Consultation">Paid Video Consultation (₹500)</option>
                      <option value="Flash Piece Reservation">Flash Piece Reservation</option>
                      <option value="Cover-Up Assessment">Cover-Up Assessment</option>
                      <option value="Tattoo Removal Consultation">Tattoo Removal Consultation</option>
                      <option value="Tattoo Training Enquiry">Tattoo Training Enquiry</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs text-[#CFC6B8]">Artist</span>
                    <select
                      value={artistId}
                      onChange={(e) => setArtistId(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                    >
                      {artists.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs text-[#CFC6B8]">Date</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                    />
                  </label>

                  <div className="space-y-1">
                    <span className="text-xs text-[#CFC6B8] block">Format</span>
                    <div className="flex gap-2">
                      {(['studio', 'video'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMode(m)}
                          className={`flex-1 py-2 text-xs border cursor-pointer ${
                            mode === m
                              ? 'bg-[#EDE6D9] text-[#0B0B0B] border-[#EDE6D9]'
                              : 'border-[#EDE6D9]/20 text-[#CFC6B8]'
                          }`}
                        >
                          {m === 'studio' ? 'In Studio' : 'Video Call'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Slot Picker (No Double Bookings) */}
                <div>
                  <span className="text-xs text-[#CFC6B8] block mb-2">
                    Time Slot (reserved slots locked automatically)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STUDIO_TIME_SLOTS.map((slot) => {
                      const available = isSlotAvailable(bookings, blockedSlots, artistId, date, slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={!available}
                          onClick={() => setTimeSlot(slot)}
                          className={`py-2.5 px-3 font-mono text-xs border transition-colors ${
                            !available
                              ? 'border-[#EDE6D9]/10 text-[#9E968A]/50 line-through cursor-not-allowed'
                              : timeSlot === slot
                              ? 'border-[#9E1B1B] bg-[#9E1B1B] text-[#EDE6D9] cursor-pointer'
                              : 'border-[#EDE6D9]/20 text-[#EDE6D9] hover:border-[#B08D57] cursor-pointer'
                          }`}
                        >
                          {slot} {available ? '' : '(Booked)'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs text-[#CFC6B8]">Full Name *</span>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#CFC6B8]">Email *</span>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="you@email.com"
                      className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#CFC6B8]">WhatsApp / Phone *</span>
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs text-[#CFC6B8]">Idea Notes & Reminder Channel</span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Placement notes, questions for your artist, or first-timer preferences"
                    className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                </label>

                <div className="flex flex-wrap gap-3 text-xs text-[#CFC6B8]">
                  <span>Reminders:</span>
                  {(
                    [
                      { id: 'email_whatsapp', label: 'Email + WhatsApp' },
                      { id: 'whatsapp', label: 'WhatsApp only' },
                      { id: 'email', label: 'Email only' },
                    ] as const
                  ).map((ch) => (
                    <label key={ch.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="reminder"
                        checked={reminderChannel === ch.id}
                        onChange={() => setReminderChannel(ch.id)}
                      />
                      {ch.label}
                    </label>
                  ))}
                </div>

                {/* Digital Consent & Health Form (18+) */}
                {!isConsult && (
                  <div className="p-4 bg-[#0B0B0B] border border-[#EDE6D9]/15 space-y-3">
                    <p className="text-xs tracking-wider text-[#B08D57]">
                      Private Digital Consent & Health Form (18+ Required)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-[#9E968A]">Date of Birth</span>
                        <input
                          type="date"
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className="w-full bg-[#141312] border border-[#EDE6D9]/20 px-2.5 py-1.5 text-[#EDE6D9]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[#9E968A]">Emergency Contact / Allergies</span>
                        <input
                          type="text"
                          value={allergies}
                          onChange={(e) => setAllergies(e.target.value)}
                          placeholder="None, or latex / adhesive note"
                          className="w-full bg-[#141312] border border-[#EDE6D9]/20 px-2.5 py-1.5 text-[#EDE6D9]"
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#CFC6B8]">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={bloodThinners}
                          onChange={(e) => setBloodThinners(e.target.checked)}
                        />
                        Taking blood thinners
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={skinConditions}
                          onChange={(e) => setSkinConditions(e.target.checked)}
                        />
                        Active skin condition at site
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer text-[#EDE6D9]">
                        <input
                          type="checkbox"
                          checked={ageConfirmed18Plus}
                          onChange={(e) => setAgeConfirmed18Plus(e.target.checked)}
                        />
                        I confirm I am 18+ years old with valid ID *
                      </label>
                    </div>
                    <input
                      type="text"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      placeholder="Emergency contact name & phone (optional for consult)"
                      className="w-full bg-[#141312] border border-[#EDE6D9]/15 px-2.5 py-1.5 text-xs text-[#EDE6D9]"
                    />
                  </div>
                )}

                {/* Deposit Summary & Refund Policy */}
                <div className="p-4 bg-[#0E0D0C] border border-[#EDE6D9]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#EDE6D9] font-mono tabular-nums">
                      Deposit Due (Demo Razorpay / UPI Checkout):{' '}
                      <strong className="text-[#B08D57]">{formatInr(est.depositRs)}</strong>
                    </p>
                    <p className="text-[11px] text-[#9E968A] max-w-md">
                      Refund policy: Free reschedule once with 48+ hrs notice. Deposits are credited toward your final session price and are non-refundable for no-shows or late cancellations.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-xs font-medium tracking-wider cursor-pointer whitespace-nowrap"
                  >
                    {est.depositRs > 0 ? 'Confirm & Reserve (Demo)' : 'Confirm Consultation'}
                  </button>
                </div>
              </form>
            )}

            {tab === 'enquiry' && (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your name *"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Your email *"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="text"
                    value={enqPlacement}
                    onChange={(e) => setEnqPlacement(e.target.value)}
                    placeholder="Placement (e.g. Forearm)"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="text"
                    value={enqSize}
                    onChange={(e) => setEnqSize(e.target.value)}
                    placeholder="Approx size (e.g. 15 cm)"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <select
                    value={enqInk}
                    onChange={(e) => setEnqInk(e.target.value as 'black' | 'color' | 'black_and_red')}
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  >
                    <option value="black">Black & Grey</option>
                    <option value="black_and_red">Black + Crimson Accent</option>
                    <option value="color">Full Color</option>
                  </select>
                  <input
                    type="text"
                    value={enqBudget}
                    onChange={(e) => setEnqBudget(e.target.value)}
                    placeholder="Budget range in Rs"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={enqIdea}
                  onChange={(e) => setEnqIdea(e.target.value)}
                  placeholder="Describe your tattoo concept or cover-up area *"
                  className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                />
                <label className="inline-block px-4 py-2 border border-[#EDE6D9]/20 text-xs text-[#CFC6B8] cursor-pointer hover:border-[#B08D57]">
                  {enqRefName ? `Attached: ${enqRefName}` : 'Attach reference image (kept local)'}
                  <input type="file" accept="image/*" onChange={handleEnquiryUpload} className="sr-only" />
                </label>
                <div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#9E1B1B] text-[#EDE6D9] text-xs font-medium tracking-wider cursor-pointer"
                  >
                    Submit Enquiry
                  </button>
                </div>
              </form>
            )}

            {tab === 'giftcard' && (
              <form onSubmit={handleGiftSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={giftRecipient}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    placeholder="Recipient Name *"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="email"
                    value={giftEmail}
                    onChange={(e) => setGiftEmail(e.target.value)}
                    placeholder="Recipient Email *"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="text"
                    value={giftSender}
                    onChange={(e) => setGiftSender(e.target.value)}
                    placeholder="From (Your name)"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <select
                    value={giftAmount}
                    onChange={(e) => setGiftAmount(Number(e.target.value))}
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  >
                    <option value={2500}>₹2,500</option>
                    <option value={5000}>₹5,000</option>
                    <option value={10000}>₹10,000</option>
                    <option value={15000}>₹15,000</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={giftMsg}
                  onChange={(e) => setGiftMsg(e.target.value)}
                  placeholder="Optional personal note"
                  className="w-full bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#9E1B1B] text-[#EDE6D9] text-xs font-medium tracking-wider cursor-pointer"
                >
                  Issue Gift Voucher (Demo)
                </button>
              </form>
            )}

            {tab === 'waitlist' && (
              <form onSubmit={handleWaitlistSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={waitName}
                    onChange={(e) => setWaitName(e.target.value)}
                    placeholder="Your name *"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="text"
                    value={waitContact}
                    onChange={(e) => setWaitContact(e.target.value)}
                    placeholder="WhatsApp or email *"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <select
                    value={artistId}
                    onChange={(e) => setArtistId(e.target.value)}
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  >
                    {artists.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={waitWindow}
                    onChange={(e) => setWaitWindow(e.target.value)}
                    placeholder="Preferred window"
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#9E1B1B] text-[#EDE6D9] text-xs font-medium tracking-wider cursor-pointer"
                >
                  Join Priority Waitlist
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
