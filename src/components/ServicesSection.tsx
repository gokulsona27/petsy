import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  GROOMING_SERVICES,
  MEDIA,
  formatCurrency,
  type GroomingService,
  type ServiceFilter,
} from '../data/petsyData';
import { SafeImage } from './SafeImage';

interface ServicesSectionProps {
  onSelectService: (service: GroomingService) => void;
}

const FILTER_OPTIONS: Array<{ value: ServiceFilter; label: string }> = [
  { value: 'all', label: 'All Pets' },
  { value: 'dog', label: 'Dogs' },
  { value: 'cat', label: 'Cats' },
  { value: 'puppy', label: 'Puppy First' },
];

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const [filter, setFilter] = useState<ServiceFilter>('all');

  const filteredServices = GROOMING_SERVICES.filter((service) => {
    if (filter === 'all') return true;
    if (filter === 'puppy') return service.category === 'puppy';
    return service.petTypes.includes(filter);
  });

  return (
    <section id="services" className="border-b border-hairline bg-canvas-elevated">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-24">
        {/* Section header + interactive segmented filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-hairline">
          <div className="max-w-xl">
            <p className="text-sm text-ink-subtle mb-2.5">Grooming Menu</p>
            <h2 className="font-serif font-normal text-3xl md:text-4xl text-ink tracking-[-0.015em]">
              Gentle sessions paced to your pet.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter grooming services by pet"
            className="inline-flex items-center gap-1 p-1 bg-blush rounded-full self-start md:self-auto"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.value)}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-canvas-elevated text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline-divided catalog paired with calm cat suite visual */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10">
          <div className="lg:col-span-8 divide-y divide-hairline">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="py-7 first:pt-2 flex flex-col sm:flex-row sm:items-start justify-between gap-6 group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-3">
                    <span className="text-sm text-ink-subtle tabular-nums shrink-0">
                      {service.number}.
                    </span>
                    <h3 className="font-serif text-xl md:text-[22px] font-normal text-ink">
                      {service.name}
                    </h3>
                  </div>

                  <p className="mt-2 text-sm md:text-[15px] leading-relaxed text-ink-muted max-w-[54ch] sm:pl-7">
                    {service.summary}
                  </p>

                  <p className="mt-3 text-xs text-ink-subtle sm:pl-7 leading-relaxed">
                    {service.includes.join(' · ')}
                  </p>
                </div>

                <div className="sm:pl-4 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    <p className="text-base font-medium text-ink tabular-nums">
                      From {formatCurrency(service.prices.small)}
                    </p>
                    <p className="text-xs text-ink-subtle tabular-nums mt-0.5">
                      Approx. {service.durationMinutes} min
                      {service.featuredNote ? ` · ${service.featuredNote}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-ink bg-blush-soft hover:bg-clay hover:text-white rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Select &amp; Book
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Right quiet spotlight card */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-sage-tint rounded-[24px] p-5 flex flex-col gap-5 sticky top-24">
              <div className="aspect-[4/3] rounded-[18px] overflow-hidden bg-blush">
                <SafeImage
                  src={MEDIA.catGroom}
                  alt="Calm fluffy cream British Shorthair cat resting on an oat linen cushion beside a wooden grooming brush"
                  fallbackLabel="Quiet Cat Suite"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-1 pb-1">
                <p className="text-xs font-medium text-sage mb-1.5">Separate Feline Suite</p>
                <h3 className="font-serif text-xl font-normal text-ink">
                  A hushed room designed solely for cats.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  Tucked away from dryers and dogs, our acoustic-lined cat room uses warm towels, pheromone diffusers, and feather-light brushing.
                </p>
                <div className="mt-5 pt-4 border-t border-ink/10 flex items-center justify-between text-xs text-ink-muted tabular-nums">
                  <span>Small · Medium · Large</span>
                  <span>$64 / $74 / $88</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
