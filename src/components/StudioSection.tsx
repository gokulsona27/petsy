import { CLIENT_STORIES, MEDIA, STUDIO_INFO } from '../data/petsyData';
import { SafeImage } from './SafeImage';

export function StudioSection() {
  return (
    <section id="studio" className="bg-canvas-elevated border-b border-hairline">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-24">
        {/* Interior spotlight split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <div className="aspect-[16/9] rounded-[24px] overflow-hidden bg-blush">
              <SafeImage
                src={MEDIA.studioInterior}
                alt="Sunlit interior of petsy grooming salon with arched limewash alcoves, travertine bath basin, pale oak styling desk, and folded sage and blush towels"
                fallbackLabel="Inside the Willowbrook Studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm text-ink-subtle mb-2.5">Our Studio</p>
            <h2 className="font-serif font-normal text-3xl md:text-4xl text-ink tracking-[-0.015em]">
              Built to feel like a living room, never a kennel.
            </h2>
            <p className="mt-5 text-base leading-[1.7] text-ink-muted">
              We designed Petsy around natural daylight, soft acoustics, and generous table time. No noisy assembly lines or holding crates—every dog and cat arrives straight to their dedicated stylist and goes home rested.
            </p>
            <div className="mt-7 pt-6 border-t border-hairline space-y-2 text-sm text-ink-muted">
              <p>
                <span className="font-medium text-ink">Address:</span> {STUDIO_INFO.address}
              </p>
              <p className="tabular-nums">
                <span className="font-medium text-ink">Hours:</span> {STUDIO_INFO.hoursShort}
              </p>
              <p className="tabular-nums">
                <span className="font-medium text-ink">Phone:</span> {STUDIO_INFO.phone}
              </p>
            </div>
          </div>
        </div>

        {/* Attributable neighborhood client stories */}
        <div className="mt-20 pt-14 border-t border-hairline">
          <p className="text-sm text-ink-subtle mb-8">Words from our Willowbrook regulars</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {CLIENT_STORIES.map((story) => (
              <figure key={story.name} className="flex flex-col justify-between h-full">
                <blockquote className="font-serif text-lg leading-[1.55] text-ink">
                  “{story.quote}”
                </blockquote>
                <figcaption className="mt-6 pt-4 border-t border-hairline text-sm">
                  <p className="font-medium text-ink">{story.name}</p>
                  <p className="text-xs text-ink-subtle mt-0.5">
                    {story.pet} <span aria-hidden="true">·</span> {story.service}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
