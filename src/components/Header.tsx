import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  bookingCount: number;
  onOpenBookings: () => void;
  onNavigateBooking: () => void;
}

export function Header({ bookingCount, onOpenBookings, onNavigateBooking }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMobileAction = (action: () => void) => {
    setMobileOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/92 backdrop-blur-md border-b border-hairline">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 md:h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Single brand wordmark */}
        <a
          href="#top"
          className="font-serif text-2xl font-medium tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          petsy
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm text-ink-muted">
          <a
            href="#services"
            className="hover:text-ink underline-offset-8 hover:underline decoration-hairline-strong transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#shop"
            className="hover:text-ink underline-offset-8 hover:underline decoration-hairline-strong transition-colors whitespace-nowrap shrink-0"
          >
            Shop
          </a>
          <a
            href="#studio"
            className="hover:text-ink underline-offset-8 hover:underline decoration-hairline-strong transition-colors whitespace-nowrap shrink-0"
          >
            Our Studio
          </a>
          <button
            type="button"
            onClick={onOpenBookings}
            className="hover:text-ink underline-offset-8 hover:underline decoration-hairline-strong transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            {bookingCount > 0 ? `My Bookings (${bookingCount})` : 'My Bookings'}
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateBooking}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Grooming
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-ink hover:bg-blush transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen ? (
        <div className="md:hidden border-t border-hairline bg-canvas px-6 py-5 animate-soft-in">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <a
              href="#services"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base text-ink border-b border-hairline/70"
            >
              Services
            </a>
            <a
              href="#shop"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base text-ink border-b border-hairline/70"
            >
              Shop
            </a>
            <a
              href="#studio"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base text-ink border-b border-hairline/70"
            >
              Our Studio
            </a>
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenBookings)}
              className="py-3 text-left text-base text-ink border-b border-hairline/70 tabular-nums cursor-pointer"
            >
              {bookingCount > 0 ? `My Bookings (${bookingCount})` : 'My Bookings'}
            </button>
            <button
              type="button"
              onClick={() => handleMobileAction(onNavigateBooking)}
              className="mt-4 w-full py-3 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
            >
              Book Grooming
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
