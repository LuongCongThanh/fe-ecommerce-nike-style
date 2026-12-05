import Link from 'next/link';

import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { Button } from '@/shared/components/Button';

/** Section 1: one still opening image (the LCP), the headline and the two ways in. No carousel, no autoplay. */
export function SectionOpening(): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('home.opening');

  return (
    <section id="opening" aria-labelledby="opening-title" className="bg-background scroll-mt-(--header-offset)">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:min-h-[calc(100dvh-var(--header-height))] lg:grid-cols-[1fr_1fr] lg:gap-16 lg:px-8 lg:py-16">
        <div className="flex flex-col items-start">
          <p className="text-muted-foreground text-xs font-semibold tracking-[0.18em] uppercase">{t('eyebrow')}</p>
          <h1
            id="opening-title"
            className="font-display text-foreground mt-5 max-w-xl text-4xl font-black -tracking-wider text-balance sm:text-5xl lg:text-6xl"
          >
            {t('title')}
          </h1>
          <p className="text-muted-foreground mt-6 max-w-md text-base leading-relaxed sm:text-lg">{t('subtitle')}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-none px-7 text-sm font-semibold">
              <a href="#tailoring-process">
                {t('exploreTailoring')}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 rounded-none px-7 text-sm font-semibold">
              <Link href={`/${locale}/products`}>
                {t('shopReadyToWear')}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
        <HomeVisual
          section="opening"
          src="/images/atelier/hero-three-piece-suit.jpg"
          alt={t('imageAlt')}
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
          className="aspect-[4/5] w-full lg:aspect-[4/5]"
        />
      </div>
    </section>
  );
}
