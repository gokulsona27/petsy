import { STUDIO_INFO } from '../data/petsyData';

interface FooterProps {
  onOpenBookings: () => void;
  onBookNow: () => void;
}

export function Footer({ onOpenBookings, onBookNow }: FooterProps) {
  return (
    <footer className="bg-canvas text-ink">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-hairline">
          <div>
            <a href="#top" className="font-serif text-2xl font-medium tracking-tight text-ink">
              petsy
            </a>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed max-w-[26ch]">
              Calm, one-on-one grooming and thoughtful everyday goods for neighborhood dogs and cats.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-ink-subtle mb-3">Salon &amp; Shop</p>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <a href="#services" className="hover:text-ink transition-colors">
                  Grooming Menu
                </a>
              </li>
              <li>
                <a href="#shop" className="hover:text-ink transition-colors">
                  Boutique Shop
                </a>
              </li>
              <li>
                <a href="#studio" className="hover:text-ink transition-colors">
                  Our Studio
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBookings}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  My Bookings
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium text-ink-subtle mb-3">Visit Us</p>
            <p className="text-sm text-ink-muted leading-relaxed">
              {STUDIO_INFO.address}
              <br />
              <span className="tabular-nums">{STUDIO_INFO.hoursShort}</span>
              <br />
              {STUDIO_INFO.hoursDetail}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-ink-subtle mb-3">Contact</p>
            <p className="text-sm text-ink-muted leading-relaxed tabular-nums">
              {STUDIO_INFO.phone}
              <br />
              {STUDIO_INFO.email}
            </p>
            <button
              type="button"
              onClick={onBookNow}
              className="mt-4 text-sm font-medium text-clay hover:text-clay-hover underline underline-offset-4 cursor-pointer"
            >
              Book a Grooming Visit
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-ink-subtle">
          <p>© {new Date().getFullYear()} petsy. All rights reserved.</p>
          <p>Free rescheduling or cancellation up to 12 hours before your visit.</p>
        </div>
      </div>
    </footer>
  );
}
