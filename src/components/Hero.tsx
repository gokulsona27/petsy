import { ArrowRight } from 'lucide-react';
import { MEDIA, STUDIO_INFO } from '../data/petsyData';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onBookNow: () => void;
}

export function Hero({ onBookNow }: HeroProps) {
  return (
    <section id="top" className="border-b border-hairline">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-center lg:py-8">
            <p className="text-sm text-ink-muted mb-5">
              Willowbrook neighborhood salon <span aria-hidden="true">·</span> Pet apothecary
            </p>
            <h1
              className="font-serif font-normal text-ink leading-[1.08] tracking-[-0.02em] max-w-[16ch]"
              style={{ fontSize: 'clamp(2.5rem, 4.4vw, 3.85rem)' }}
            >
              Calm, thoughtful grooming for pets you adore.
            </h1>
            <p className="mt-6 text-base md:text-[17px] leading-[1.65] text-ink-muted max-w-[46ch]">
              One-on-one botanical bathing, quiet cat suites, and small-batch home goods curated inside a sunlit neighborhood studio.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <button
                type="button"
                onClick={onBookNow}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book a Grooming Visit
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#shop"
                className="text-sm font-medium text-ink underline underline-offset-8 decoration-hairline-strong hover:decoration-clay transition-colors whitespace-nowrap shrink-0 py-2"
              >
                Explore the Shop
              </a>
            </div>
          </div>

          {/* Right photography focal anchor */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] sm:min-h-[400px] lg:min-h-[480px] rounded-[24px] overflow-hidden bg-blush">
              <SafeImage
                src={MEDIA.heroDog}
                alt="Freshly groomed cream cavapoo dog sitting calmly on a pale oak table wrapped in a soft blush waffle towel at petsy"
                fallbackLabel="petsy Grooming Studio"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column studio promise & hours strip */}
        <div className="mt-12 lg:mt-16 pt-8 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-1.5">Opening Hours</p>
            <p className="text-sm font-medium text-ink tabular-nums">{STUDIO_INFO.hoursShort}</p>
            <p className="text-sm text-ink-muted mt-0.5">{STUDIO_INFO.hoursDetail}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-1.5">Visit Us</p>
            <p className="text-sm font-medium text-ink">{STUDIO_INFO.address}</p>
            <p className="text-sm text-ink-muted mt-0.5 tabular-nums">{STUDIO_INFO.phone}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-1.5">Handling Promise</p>
            <p className="text-sm font-medium text-ink">Cage-free, one pet at a time</p>
            <p className="text-sm text-ink-muted mt-0.5">Unhurried pace with rest breaks</p>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-1.5">Botanical Formulas</p>
            <p className="text-sm font-medium text-ink">Oat, aloe &amp; chamomile washes</p>
            <p className="text-sm text-ink-muted mt-0.5">Safe for puppies and sensitive skin</p>
          </div>
        </div>
      </div>
    </section>
  );
}
