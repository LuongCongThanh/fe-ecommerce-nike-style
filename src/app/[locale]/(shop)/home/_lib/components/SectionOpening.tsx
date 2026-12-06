'use client';

import { useRef } from 'react';
import Link from 'next/link';

import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { gsap, SCROLL_MOTION_QUERY, useGSAP } from '@/app/[locale]/(shop)/home/_lib/motion/gsap';
import { Button } from '@/shared/components/Button';

/** Section 1: one still opening image (the LCP), the headline and the two ways in. No carousel, no autoplay. */
export function SectionOpening(): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('home.opening');
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);

  // Q29: khi cuộn qua mở màn, ảnh thu nhỏ nhẹ và chữ mờ dần. ADR 0009: chỉ chạy từ breakpoint của scene trở lên, tắt khi giảm chuyển động.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(SCROLL_MOTION_QUERY, () => {
        const scrollTrigger = { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(visualRef.current, { scale: 0.94, ease: 'none', scrollTrigger });
        gsap.to(copyRef.current, { opacity: 0, y: -48, ease: 'none', scrollTrigger });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="opening" aria-labelledby="opening-title" className="bg-background scroll-mt-(--header-offset)">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:min-h-[calc(100dvh-var(--header-height))] lg:grid-cols-[1fr_1fr] lg:gap-16 lg:px-8 lg:py-16">
        <div ref={copyRef} className="flex flex-col items-start">
          <p className="text-muted-foreground text-xs font-semibold tracking-[0.18em] uppercase">{t('eyebrow')}</p>
          <h1
            id="opening-title"
            className="font-display text-foreground mt-5 max-w-xl text-4xl/[1.15] font-black tracking-[-0.03em] text-balance sm:text-5xl/[1.12] lg:text-6xl/[1.1]"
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
        <div ref={visualRef} className="origin-center will-change-transform">
          <HomeVisual
            section="opening"
            src="/images/atelier/hero-three-piece-suit.jpg"
            alt={t('imageAlt')}
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
            className="aspect-[4/5] w-full lg:aspect-[4/5]"
          />
        </div>
      </div>
    </section>
  );
}
