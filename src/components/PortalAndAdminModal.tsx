import { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { SUPABASE_SCHEMA_SQL } from '../data/studioData';
import { STUDIO_TIME_SLOTS, formatInr } from '../utils/studioLogic';
import type { Artist, BookingRecord, InkLabPayload, ReviewItem, StudioState } from '../types/studio';

interface PortalAndAdminModalProps {
  open: boolean;
  initialTab: 'client' | 'admin';
  state: StudioState;
  onClose: () => void;
  onSignIn: (name: string, email: string, role: 'client' | 'admin') => void;
  onSignOut: () => void;
  onCancelBooking: (bookingId: string) => void;
  onRescheduleBooking: (bookingId: string, newDate: string, newSlot: string) => void;
  onToggleBlockSlot: (artistId: string, date: string, timeSlot: string) => void;
  onAddReview: (rev: ReviewItem) => void;
  onToggleArtistActive: (artistId: string) => void;
}

export default function PortalAndAdminModal({
  open,
  initialTab,
  state,
  onClose,
  onSignIn,
  onSignOut,
  onCancelBooking,
  onRescheduleBooking,
  onToggleBlockSlot,
  onAddReview,
  onToggleArtistActive,
}: PortalAndAdminModalProps) {
  const [tab, setTab] = useState<'client' | 'admin' | 'schema'>(initialTab);
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [blockDate, setBlockDate] = useState('2027-01-06');
  const [blockArtist, setBlockArtist] = useState(state.artists[0]?.id || 'artist-pravin');
  const [newRevQuote, setNewRevQuote] = useState('');
  const [newRevStyle, setNewRevStyle] = useState('Blackwork Piece');
  const [copiedSql, setCopiedSql] = useState(false);

  if (!open) return null;

  const findArtistName = (id: string) =>
    state.artists.find((a: Artist) => a.id === id)?.name || id;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 1800);
    } catch {
      // clipboard fallback
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tribal Tattoo Mysore Client Portal and Admin Console"
      className="fixed inset-0 z-[80] bg-black/85 flex items-start md:items-center justify-center p-3 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#141312] border border-[#EDE6D9]/20 p-5 md:p-8 my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close portal"
          className="absolute top-4 right-4 w-10 h-10 border border-[#EDE6D9]/20 hover:border-[#B08D57] text-[#EDE6D9] flex items-center justify-center cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="pr-12 mb-5">
          <p className="text-xs tracking-[0.2em] text-[#B08D57]">
            Local Demo Persistence · Replace with Supabase Auth & RLS
          </p>
          <h2 className="font-display text-2xl md:text-3xl text-[#EDE6D9] mt-1">
            Studio Hub
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#EDE6D9]/12 pb-4 mb-6">
          {(
            [
              { id: 'client', label: 'Client Portal' },
              { id: 'admin', label: 'Admin Dashboard' },
              { id: 'schema', label: 'Supabase SQL Schema' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs border cursor-pointer ${
                tab === item.id
                  ? 'bg-[#9E1B1B] border-[#9E1B1B] text-[#EDE6D9]'
                  : 'border-[#EDE6D9]/15 text-[#CFC6B8] hover:text-[#EDE6D9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'client' && (
          <div className="space-y-6">
            {!state.clientProfile ? (
              <div className="bg-[#0B0B0B] border border-[#EDE6D9]/15 p-5 space-y-4">
                <p className="text-sm text-[#EDE6D9]">
                  Sign in (demo session) to manage your bookings and saved Ink Lab designs.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="Your name"
                    className="bg-[#141312] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Your email"
                    className="bg-[#141312] border border-[#EDE6D9]/20 px-3 py-2 text-sm text-[#EDE6D9]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSignIn(
                      loginName.trim() || 'Guest Client',
                      loginEmail.trim() || 'guest@tribaltattoo.local',
                      'client'
                    )
                  }
                  className="px-5 py-2.5 bg-[#9E1B1B] text-[#EDE6D9] text-xs cursor-pointer"
                >
                  Continue as Client
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-[#0B0B0B] border border-[#EDE6D9]/15 p-4 text-xs">
                <span>
                  Signed in as <strong>{state.clientProfile.name}</strong> ({state.clientProfile.email})
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="text-[#B08D57] underline cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}

            <div>
              <h3 className="font-display text-lg text-[#EDE6D9] mb-3">
                Appointments ({state.bookings.length})
              </h3>
              <div className="space-y-3">
                {state.bookings.map((b: BookingRecord) => (
                  <div
                    key={b.id}
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="text-[#EDE6D9] font-medium">
                        {b.id} · {b.service} ·{' '}
                        <span className="font-mono text-[#B08D57]">{b.status.replace('_', ' ')}</span>
                      </p>
                      <p className="text-[#9E968A]">
                        {findArtistName(b.artistId)} · {b.date} at {b.timeSlot} · Deposit{' '}
                        {formatInr(b.depositRs)}
                      </p>
                      {b.inkLabPayload && (
                        <p className="text-[#CFC6B8]">
                          Ink Lab Design: {b.inkLabPayload.designName} ({b.inkLabPayload.placement})
                        </p>
                      )}
                    </div>
                    {b.status !== 'cancelled' && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRescheduleBooking(b.id, '2027-01-12', '15:30')}
                          className="px-3 py-1.5 border border-[#B08D57]/50 text-[#EDE6D9] text-xs cursor-pointer"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(b.id)}
                          className="px-3 py-1.5 border border-[#9E1B1B]/60 text-[#EDE6D9] text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {state.clientProfile && state.clientProfile.savedDesigns.length > 0 && (
              <div>
                <h3 className="font-display text-lg text-[#EDE6D9] mb-2">
                  Saved Ink Lab Designs ({state.clientProfile.savedDesigns.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.clientProfile.savedDesigns.map((d: InkLabPayload, i: number) => (
                    <div
                      key={`${d.designId}-${i}`}
                      className="p-3 bg-[#0B0B0B] border border-[#EDE6D9]/12 text-xs text-[#CFC6B8]"
                    >
                      <p className="text-[#EDE6D9]">{d.designName}</p>
                      <p className="text-[#9E968A] mt-0.5">
                        {d.placement.replace('_', ' ')} · {Math.round(d.scale * 100)}% scale · {d.ageYears} yr view
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'admin' && (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4">
                <p className="text-[#9E968A]">Bookings</p>
                <p className="font-mono tabular-nums text-2xl text-[#EDE6D9] mt-1">
                  {state.bookings.length}
                </p>
              </div>
              <div className="bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4">
                <p className="text-[#9E968A]">Enquiries</p>
                <p className="font-mono tabular-nums text-2xl text-[#EDE6D9] mt-1">
                  {state.enquiries.length}
                </p>
              </div>
              <div className="bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4">
                <p className="text-[#9E968A]">Waitlist</p>
                <p className="font-mono tabular-nums text-2xl text-[#EDE6D9] mt-1">
                  {state.waitlist.length}
                </p>
              </div>
              <div className="bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4">
                <p className="text-[#9E968A]">Gift Cards</p>
                <p className="font-mono tabular-nums text-2xl text-[#EDE6D9] mt-1">
                  {state.giftCards.length}
                </p>
              </div>
            </div>

            {/* Artist Roster */}
            <div className="space-y-2">
              <h3 className="font-display text-base text-[#EDE6D9]">Manage Artists</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {state.artists.map((a) => (
                  <div
                    key={a.id}
                    className="bg-[#0B0B0B] border border-[#EDE6D9]/12 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-[#EDE6D9]">{a.name}</p>
                      <p className="text-[#9E968A]">{a.active ? 'Visible' : 'Hidden'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleArtistActive(a.id)}
                      className="px-2.5 py-1 border border-[#EDE6D9]/20 text-[#CFC6B8] cursor-pointer"
                    >
                      {a.active ? 'Hide' : 'Show'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Slot Blocker */}
            <div className="space-y-2 bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4">
              <h3 className="font-display text-base text-[#EDE6D9]">Block / Unlock Time Slots</h3>
              <div className="flex flex-wrap gap-3 items-center pt-1">
                <select
                  value={blockArtist}
                  onChange={(e) => setBlockArtist(e.target.value)}
                  className="bg-[#141312] border border-[#EDE6D9]/20 px-2.5 py-1.5 text-[#EDE6D9]"
                >
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="bg-[#141312] border border-[#EDE6D9]/20 px-2.5 py-1.5 text-[#EDE6D9]"
                />
                {STUDIO_TIME_SLOTS.map((slot) => {
                  const isBlocked = state.blockedSlots.some(
                    (s) => s.artistId === blockArtist && s.date === blockDate && s.timeSlot === slot
                  );
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onToggleBlockSlot(blockArtist, blockDate, slot)}
                      className={`px-3 py-1.5 font-mono border cursor-pointer ${
                        isBlocked
                          ? 'bg-[#9E1B1B]/30 border-[#9E1B1B] text-[#EDE6D9]'
                          : 'border-[#EDE6D9]/20 text-[#CFC6B8]'
                      }`}
                    >
                      {slot} {isBlocked ? 'Locked' : 'Open'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add Review */}
            <div className="space-y-2 bg-[#0B0B0B] border border-[#EDE6D9]/12 p-4">
              <h3 className="font-display text-base text-[#EDE6D9]">Publish Client Review</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newRevStyle}
                  onChange={(e) => setNewRevStyle(e.target.value)}
                  placeholder="Piece style"
                  className="bg-[#141312] border border-[#EDE6D9]/20 px-2.5 py-2 text-[#EDE6D9]"
                />
                <input
                  type="text"
                  value={newRevQuote}
                  onChange={(e) => setNewRevQuote(e.target.value)}
                  placeholder="Verified review quote"
                  className="bg-[#141312] border border-[#EDE6D9]/20 px-2.5 py-2 text-[#EDE6D9] sm:col-span-2"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!newRevQuote.trim()) return;
                  onAddReview({
                    id: `rev-${Date.now()}`,
                    clientLabel: 'Verified Client [Admin Entry]',
                    pieceStyle: newRevStyle,
                    artistId: blockArtist,
                    rating: 5,
                    quote: newRevQuote.trim(),
                    healedMonths: 3,
                    verifiedSample: false,
                  });
                  setNewRevQuote('');
                }}
                className="px-4 py-2 bg-[#9E1B1B] text-[#EDE6D9] cursor-pointer"
              >
                Add Review
              </button>
            </div>
          </div>
        )}

        {tab === 'schema' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-[#CFC6B8]">
                Phase 1 Deliverable: Supabase PostgreSQL schema with unique anti-double-booking constraint & private RLS on health consent forms.
              </p>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#B08D57]/50 text-[#EDE6D9] text-xs cursor-pointer whitespace-nowrap"
              >
                {copiedSql ? <Check size={13} /> : <Copy size={13} />}
                {copiedSql ? 'Copied' : 'Copy SQL'}
              </button>
            </div>
            <pre className="max-h-[380px] overflow-auto bg-[#0B0B0B] border border-[#EDE6D9]/15 p-4 text-[11px] font-mono text-[#CFC6B8] leading-relaxed">
              {SUPABASE_SCHEMA_SQL}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
