'use client';

import { useCallback, useEffect, useState } from 'react';

import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { cn } from '@/shared/styles/cn';

interface HomeCarouselProps {
  /** Accessible name of the carousel region. */
  readonly label: string;
  readonly previousLabel: string;
  readonly nextLabel: string;
  /** Builds each slide's accessible name, e.g. "2 / 5". */
  readonly slideLabel: (index: number, total: number) => string;
  /** Width of one slide, as Tailwind `basis-*` classes per breakpoint. */
  readonly slideClassName: string;
  readonly slides: ReadonlyArray<{ readonly id: string; readonly content: React.ReactNode }>;
  readonly className?: string;
}

/**
 * A buyer-driven slider for the home page (decision Q25): swipe, drag or the arrow buttons. It never
 * moves by itself.
 */
export function HomeCarousel({
  label,
  previousLabel,
  nextLabel,
  slideLabel,
  slideClassName,
  slides,
  className,
}: HomeCarouselProps): React.JSX.Element {
  const [viewportRef, embla] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps', dragFree: false });
  const [canGoPrevious, setCanGoPrevious] = useState(false);
  const [canGoNext, setCanGoNext] = useState(false);

  useEffect(() => {
    if (embla === undefined) return undefined;
    const update = (): void => {
      setCanGoPrevious(embla.canScrollPrev());
      setCanGoNext(embla.canScrollNext());
    };
    update();
    embla.on('select', update).on('reInit', update);
    return () => {
      embla.off('select', update).off('reInit', update);
    };
  }, [embla]);

  const handlePrevious = useCallback((): void => {
    embla?.scrollPrev();
  }, [embla]);

  const handleNext = useCallback((): void => {
    embla?.scrollNext();
  }, [embla]);

  const buttonClassName =
    'border-border text-foreground hover:bg-foreground hover:text-background focus-visible:ring-ring inline-flex size-11 items-center justify-center border transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30';

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={cn('flex flex-col gap-6', className)}>
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClassName} onClick={handlePrevious} disabled={!canGoPrevious} aria-label={previousLabel}>
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className={buttonClassName} onClick={handleNext} disabled={!canGoNext} aria-label={nextLabel}>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div ref={viewportRef} className="overflow-hidden">
        <ul className="-ml-4 flex touch-pan-y lg:-ml-6">
          {slides.map((slide, index) => (
            <li
              key={slide.id}
              aria-roledescription="slide"
              aria-label={slideLabel(index + 1, slides.length)}
              className={cn('min-w-0 shrink-0 grow-0 pl-4 lg:pl-6', slideClassName)}
            >
              {slide.content}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
