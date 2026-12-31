import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { MessageCircle, Phone } from 'lucide-react';
import Header from './components/Header';
import InkLoader from './components/InkLoader';
import InkCursorTrail from './components/InkCursorTrail';
import TattooMachineScene from './components/three/TattooMachineScene';
import InkStorySection from './components/InkStorySection';
import StylesGallery from './components/StylesGallery';
import ArtistsSection from './components/ArtistsSection';
import InkLabSection from './components/InkLabSection';
import ProcessHygieneSection from './components/ProcessHygieneSection';
import ReviewsHealedSection from './components/ReviewsHealedSection';
import StudioCareAndBooking from './components/StudioCareAndBooking';
import BookingModal, { type BookingModalTab } from './components/BookingModal';
import PortalAndAdminModal from './components/PortalAndAdminModal';
import { DEFAULT_STUDIO_STATE } from './data/studioData';
import { machineBuzz } from './utils/audioBuzz';
import { prefersReducedMotion } from './utils/webgl';
import type {
  BookingRecord,
  EnquiryRecord,
  FlashDesign,
  GiftCardRecord,
  InkLabPayload,
  ReviewItem,
  StudioState,
  TattooStyleId,
  WaitlistEntry,
} from './types/studio';

const STORAGE_KEY = 'tribal_tattoo_mysuru_state_v3';

function loadStudioState(): StudioState {
  if (typeof window === 'undefined') return DEFAULT_STUDIO_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    return {
      ...DEFAULT_STUDIO_STATE,
      ...parsed,
      artists: parsed.artists?.length ? parsed.artists : DEFAULT_STUDIO_STATE.artists,
      reviews: parsed.reviews?.length ? parsed.reviews : DEFAULT_STUDIO_STATE.reviews,
    };
  } catch {
    return DEFAULT_STUDIO_STATE;
  }
}

export default function App() {
  const autoStart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [showLoader, setShowLoader] = useState(!autoStart);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [explodeOverride, setExplodeOverride] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(false);

  const [state, setState] = useState<StudioState>(() => loadStudioState());

  // Booking modal context
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTab, setBookingTab] = useState<BookingModalTab>('book');
  const [preselectedArtistId, setPreselectedArtistId] = useState<string | null>(null);
  const [attachedInkLab, setAttachedInkLab] = useState<InkLabPayload | null>(null);
  const [attachedFlash, setAttachedFlash] = useState<FlashDesign | null>(null);
  const [prefillNotes, setPrefillNotes] = useState<string>('');
  const [preferredLabStyle, setPreferredLabStyle] = useState<TattooStyleId | null>(null);

  // Portal & Admin modal
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalTab, setPortalTab] = useState<'client' | 'admin'>('client');

  // Persist changes to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota ignore
    }
  }, [state]);

  // Lenis smooth scroll (disabled under reduced motion)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Track Hero scroll progress (0..1) for 3D tattoo machine explode & reassemble
  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById('hero');
      const h = hero?.offsetHeight || window.innerHeight || 900;
      const p = Math.max(0, Math.min(1, window.scrollY / (h * 0.92)));
      setHeroScrollProgress(p);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      machineBuzz.stop();
    };
  }, []);

  const handleToggleSound = () => {
    if (soundOn) {
      machineBuzz.stop();
      setSoundOn(false);
    } else {
      machineBuzz.start();
      setSoundOn(true);
    }
  };

  const openBooking = (opts?: {
    tab?: BookingModalTab;
    artistId?: string | null;
    inkLab?: InkLabPayload | null;
    flash?: FlashDesign | null;
    notes?: string;
  }) => {
    setBookingTab(opts?.tab || 'book');
    setPreselectedArtistId(opts?.artistId ?? null);
    setAttachedInkLab(opts?.inkLab ?? null);
    setAttachedFlash(opts?.flash ?? null);
    setPrefillNotes(opts?.notes || '');
    setBookingOpen(true);
  };

  const handleSaveDesign = (payload: InkLabPayload) => {
    setState((prev) => {
      const profile = prev.clientProfile || {
        name: 'Guest Client',
        email: 'guest@tribaltattoo.local',
        phone: '',
        role: 'client' as const,
        savedDesigns: [],
      };
      return {
        ...prev,
        clientProfile: {
          ...profile,
          savedDesigns: [payload, ...profile.savedDesigns].slice(0, 12),
        },
      };
    });
  };

  const handleCreateBooking = (booking: BookingRecord) => {
    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
      flashReservedIds: booking.flashDesignId
        ? Array.from(new Set([...prev.flashReservedIds, booking.flashDesignId]))
        : prev.flashReservedIds,
    }));
  };

  const handleCreateEnquiry = (enquiry: EnquiryRecord) => {
    setState((prev) => ({ ...prev, enquiries: [enquiry, ...prev.enquiries] }));
  };

  const handleCreateGiftCard = (card: GiftCardRecord) => {
    setState((prev) => ({ ...prev, giftCards: [card, ...prev.giftCards] }));
  };

  const handleCreateWaitlist = (entry: WaitlistEntry) => {
    setState((prev) => ({ ...prev, waitlist: [entry, ...prev.waitlist] }));
  };

  const handleCancelBooking = (bookingId: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      ),
    }));
  };

  const handleRescheduleBooking = (bookingId: string, newDate: string, newSlot: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, date: newDate, timeSlot: newSlot, status: 'rescheduled' }
          : b
      ),
    }));
  };

  const handleToggleBlockSlot = (artistId: string, date: string, timeSlot: string) => {
    setState((prev) => {
      const exists = prev.blockedSlots.some(
        (s) => s.artistId === artistId && s.date === date && s.timeSlot === timeSlot
      );
      return {
        ...prev,
        blockedSlots: exists
          ? prev.blockedSlots.filter(
              (s) => !(s.artistId === artistId && s.date === date && s.timeSlot === timeSlot)
            )
          : [...prev.blockedSlots, { artistId, date, timeSlot }],
      };
    });
  };

  const handleAddReview = (rev: ReviewItem) => {
    setState((prev) => ({ ...prev, reviews: [rev, ...prev.reviews] }));
  };

  const handleToggleArtistActive = (artistId: string) => {
    setState((prev) => ({
      ...prev,
      artists: prev.artists.map((a) =>
        a.id === artistId ? { ...a, active: !a.active } : a
      ),
    }));
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#EDE6D9] relative">
      {showLoader && <InkLoader onDone={() => setShowLoader(false)} />}
      <InkCursorTrail />

      <Header
        onBookClick={() => openBooking({ tab: 'book' })}
        onOpenPortal={(tab) => {
          setPortalTab(tab);
          setPortalOpen(true);
        }}
      />

      <main className="pb-16 sm:pb-0">
        <TattooMachineScene
          scrollProgress={heroScrollProgress}
          explodeOverride={explodeOverride}
          onExplodeChange={setExplodeOverride}
          onBookClick={() => openBooking({ tab: 'book' })}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
        />

        <InkStorySection />

        <StylesGallery
          onTryStyleInLab={(style) => {
            setPreferredLabStyle(style);
            document.getElementById('ink-lab')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onBookStyle={(style) =>
            openBooking({
              tab: 'book',
              notes: `Interested in ${style} piece.`,
            })
          }
        />

        <ArtistsSection
          artists={state.artists}
          onBookWithArtist={(artistId) => openBooking({ tab: 'book', artistId })}
        />

        <InkLabSection
          preferredStyle={preferredLabStyle}
          onSendToArtist={(payload) =>
            openBooking({
              tab: 'book',
              inkLab: payload,
              notes: `Ink Lab attachment: ${payload.designName} on ${payload.placement.replace(
                '_',
                ' '
              )} (${Math.round(payload.scale * 100)}% scale, ${payload.ageYears} yr view).`,
            })
          }
          onSaveDesign={handleSaveDesign}
        />

        <ProcessHygieneSection />

        <ReviewsHealedSection reviews={state.reviews} />

        <StudioCareAndBooking
          reservedFlashIds={state.flashReservedIds}
          onReserveFlash={(flash) =>
            openBooking({
              tab: 'book',
              flash,
              artistId: flash.artistId,
              notes: `Flash reservation: ${flash.title} (${flash.sizeCm}).`,
            })
          }
          onOpenBookingTab={(tab, notes) => openBooking({ tab, notes })}
          onOpenPortal={(tab) => {
            setPortalTab(tab);
            setPortalOpen(true);
          }}
        />
      </main>

      <footer className="bg-[#0B0B0B] border-t border-[#EDE6D9]/12 py-10 px-6 md:px-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9E968A]">
          <p>
            <span className="font-display tracking-[0.18em] text-[#EDE6D9] mr-3">TRIBAL TATTOO</span>
            #142, Kalidasa Rd, near Chandrakala Hospital, Jayalakshmipuram, Mysuru 570012 · 099023 64958 · 18+ Only
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setPortalTab('client');
                setPortalOpen(true);
              }}
              className="hover:text-[#EDE6D9] cursor-pointer"
            >
              Client Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setPortalTab('admin');
                setPortalOpen(true);
              }}
              className="hover:text-[#EDE6D9] cursor-pointer"
            >
              Admin & SQL Schema
            </button>
          </div>
        </div>
      </footer>

      {/* Floating desktop WhatsApp & Call quick dock (styled in studio obsidian/gold/crimson) */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-40 flex-col gap-2.5">
        <a
          href="https://wa.me/919902364958"
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp with Tribal Tattoo Mysore"
          className="group relative w-11 h-11 rounded-full bg-[#141312]/92 border border-[#B08D57]/55 hover:border-[#B08D57] hover:bg-[#9E1B1B] text-[#EDE6D9] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition-all duration-200 hover:-translate-y-0.5"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-[#B08D57]/40 animate-ping opacity-30 group-hover:opacity-0"
          />
          <MessageCircle size={18} />
        </a>
        <a
          href="tel:+919902364958"
          aria-label="Call Tribal Tattoo Mysore at 099023 64958"
          className="w-11 h-11 rounded-full bg-[#141312]/92 border border-[#EDE6D9]/25 hover:border-[#B08D57] hover:bg-[#B08D57] hover:text-[#0B0B0B] text-[#EDE6D9] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition-all duration-200 hover:-translate-y-0.5"
        >
          <Phone size={17} />
        </a>
      </div>

      {/* Compact mobile 1-tap sticky booking button (keeps header + CTA well under 15% of mobile viewport) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0B0B0B]/95 border-t border-[#EDE6D9]/15 px-4 py-2.5 flex items-center justify-between gap-3">
        <a href="tel:+919902364958" className="text-xs text-[#CFC6B8] truncate font-mono">
          099023 64958
        </a>
        <button
          type="button"
          onClick={() => openBooking({ tab: 'book' })}
          className="px-5 py-2 bg-[#9E1B1B] text-[#EDE6D9] text-xs font-medium tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
        >
          Book Your Ink
        </button>
      </div>

      {bookingOpen && (
        <BookingModal
          key={`${bookingTab}-${preselectedArtistId || ''}-${attachedFlash?.id || ''}-${
            attachedInkLab?.createdAt || ''
          }`}
          open={bookingOpen}
          initialTab={bookingTab}
          artists={state.artists}
          bookings={state.bookings}
          blockedSlots={state.blockedSlots}
          preselectedArtistId={preselectedArtistId}
          attachedInkLab={attachedInkLab}
          attachedFlash={attachedFlash}
          prefillNotes={prefillNotes}
          onClose={() => setBookingOpen(false)}
          onCreateBooking={handleCreateBooking}
          onCreateEnquiry={handleCreateEnquiry}
          onCreateGiftCard={handleCreateGiftCard}
          onCreateWaitlist={handleCreateWaitlist}
        />
      )}

      {portalOpen && (
        <PortalAndAdminModal
          open={portalOpen}
          initialTab={portalTab}
          state={state}
          onClose={() => setPortalOpen(false)}
          onSignIn={(name, email, role) =>
            setState((prev) => ({
              ...prev,
              clientProfile: {
                name,
                email,
                phone: '',
                role,
                savedDesigns: prev.clientProfile?.savedDesigns || [],
              },
            }))
          }
          onSignOut={() => setState((prev) => ({ ...prev, clientProfile: null }))}
          onCancelBooking={handleCancelBooking}
          onRescheduleBooking={handleRescheduleBooking}
          onToggleBlockSlot={handleToggleBlockSlot}
          onAddReview={handleAddReview}
          onToggleArtistActive={handleToggleArtistActive}
        />
      )}
    </div>
  );
}
