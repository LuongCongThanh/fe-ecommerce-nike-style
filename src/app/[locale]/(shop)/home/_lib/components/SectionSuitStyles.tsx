'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { HomeCarousel } from '@/app/[locale]/(shop)/home/_lib/components/HomeCarousel';
import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { Reveal } from '@/shared/components/Reveal';

// Kiểu vest theo docs/canonical/business/tailoring.md#kiểu-vest; `null` = chưa có ảnh có giấy phép.
const SUIT_STYLES = [
  { id: 'classic', image: '/images/atelier/style-modern.jpg' },
  { id: 'italian', image: '/images/atelier/style-youthful.jpg' },
  { id: 'doubleBreasted', image: null },
  { id: 'mandarin', image: null },
  { id: 'long', image: '/images/atelier/suit-style-long.jpg' },
] as const;

/**
 * Section 3: the five Kiểu vest as a buyer-driven slider. A card leads to the contact section; there
 * is no Kiểu vest filter yet.
 */
export function SectionSuitStyles(): React.JSX.Element {
  const t = useTranslations('home.suitStyles');

  const slides = SUIT_STYLES.map((style) => ({
    id: style.id,
    content: (
      <article className="flex flex-col">
        {style.image === null ? (
          <div className="bg-muted text-muted-foreground flex aspect-[3/4] items-center justify-center border border-dashed px-6 text-center text-sm">
            {t('pendingPhoto')}
          </div>
        ) : (
          <HomeVisual
            section="styles"
            src={style.image}
            alt={t(`items.${style.id}.imageAlt`)}
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 30vw"
            className="aspect-[3/4]"
          />
        )}
        <h3 className="text-foreground mt-5 text-lg font-semibold">{t(`items.${style.id}.title`)}</h3>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t(`items.${style.id}.feature`)}</p>
        <a
          href="#contact"
          className="text-foreground border-foreground hover:text-muted-foreground focus-visible:ring-ring mt-4 inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          {t('cta')}
          <span className="sr-only">: {t(`items.${style.id}.title`)}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </article>
    ),
  }));

  return (
    <section id="styles" aria-labelledby="styles-title" className="bg-background scroll-mt-(--header-offset)">
      <Reveal className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <HomeSectionHeading headingId="styles-title" eyebrow={t('eyebrow')} title={t('title')} subtitle={t('subtitle')} />
        <HomeCarousel
          className="mt-8"
          label={t('carouselLabel')}
          previousLabel={t('previous')}
          nextLabel={t('next')}
          slideLabel={(index, total) => t('slideLabel', { index, total })}
          slideClassName="basis-[80%] sm:basis-[45%] lg:basis-[30%]"
          slides={slides}
        />
      </Reveal>
    </section>
  );
}
