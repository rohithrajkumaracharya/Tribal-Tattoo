import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onBookClick: () => void;
  onOpenPortal: (tab: 'client' | 'admin') => void;
}

const NAV_LINKS = [
  { href: '#ink-story', label: 'Story' },
  { href: '#styles', label: 'Styles' },
  { href: '#artists', label: 'Artists' },
  { href: '#ink-lab', label: 'Ink Lab' },
  { href: '#care', label: 'Care' },
];

export default function Header({ onBookClick, onOpenPortal }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.max(0, Math.min(100, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#0B0B0B]/92 backdrop-blur-sm border-b border-[#EDE6D9]/10">
      {/* Subtle gold-to-crimson scroll journey progress hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#9E1B1B] via-[#B08D57] to-[#EDE6D9] transition-[width] duration-75"
        style={{ width: `${scrollPct}%` }}
      />
      {/* Strict 3-zone Top Bar Contract: [Brand title] — [4-5 links] — [1 primary action] */}
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        <a
          href="#hero"
          className="font-display text-base md:text-lg font-semibold tracking-[0.2em] text-[#EDE6D9] whitespace-nowrap shrink-0"
        >
          TRIBAL TATTOO
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm text-[#CFC6B8]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-ink-link hover:text-[#EDE6D9] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-xs font-medium tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Book Your Ink
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#EDE6D9]/20 text-[#EDE6D9] cursor-pointer"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[#141312] border-b border-[#EDE6D9]/15 px-6 py-5 space-y-4">
          <nav className="flex flex-col space-y-3" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-base text-[#EDE6D9] py-1 border-b border-[#EDE6D9]/10"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenPortal('client');
              }}
              className="px-4 py-2 text-xs text-[#CFC6B8] border border-[#EDE6D9]/20 cursor-pointer"
            >
              Client Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenPortal('admin');
              }}
              className="px-4 py-2 text-xs text-[#B08D57] border border-[#B08D57]/35 cursor-pointer"
            >
              Admin Console
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
