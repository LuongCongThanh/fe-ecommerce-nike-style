'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { HomeCarousel } from '@/app/[locale]/(shop)/home/_lib/components/HomeCarousel';
import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { Reveal } from '@/shared/components/Reveal';

type SuitStyleId = 'classic' | 'italian' | 'doubleBreasted' | 'mandarin' | 'long';

interface SuitStyle {
  readonly id: SuitStyleId;
  readonly image: string;
  /** The shop's tailor confirmed they make this style (docs/canonical/business/tailoring.md#kiểu-vest). */
  readonly isConfirmed: boolean;
}

// Kiểu vest theo tailoring.md; "kiểu chưa xác nhận không hiện trên web", nên chỉ bật isConfirmed khi
// tailoring.md ghi thợ đã xác nhận kiểu đó. Ảnh Pexels chỉ minh họa (CREDITS.md); ảnh Vest dài cần thay
// trước khi bật, vì đang là áo khoác dài.
const SUIT_STYLES: readonly SuitStyle[] = [
  { id: 'classic', image: '/images/atelier/style-modern.jpg', isConfirmed: false },
  { id: 'italian', image: '/images/atelier/style-youthful.jpg', isConfirmed: false },
  { id: 'doubleBreasted', image: '/images/atelier/suit-style-double-breasted.jpg', isConfirmed: false },
  { id: 'mandarin', image: '/images/atelier/suit-style-mandarin-grey.jpg', isConfirmed: false },
  { id: 'long', image: '/images/atelier/suit-style-long.jpg', isConfirmed: false },
];

const LINK_CLASS_NAME =
  'text-foreground border-foreground hover:text-muted-foreground focus-visible:ring-ring inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none';

/**
 * Section 3: the Kiểu vest the tailor has confirmed, as a buyer-driven slider; each card leads to the
 * tailoring process (there is no Kiểu vest filter yet). Until a style is confirmed the section keeps its
 * place, which the 3D scene measures, and says the styles come after the tailor's confirmation.
 */
export function SectionSuitStyles(): React.JSX.Element {
  const t = useTranslations('home.suitStyles');
  const confirmedStyles = SUIT_STYLES.filter((style) => style.isConfirmed);

  const slides = confirmedStyles.map((style) => ({
    id: style.id,
    content: (
      <article className="flex flex-col">
        <HomeVisual
          section="styles"
          src={style.image}
          alt={t(`items.${style.id}.imageAlt`)}
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 30vw"
          className="aspect-[3/4]"
        />
        <h3 className="text-foreground mt-5 text-lg font-semibold">{t(`items.${style.id}.title`)}</h3>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t(`items.${style.id}.feature`)}</p>
        <a href="#tailoring-process" className={`${LINK_CLASS_NAME} mt-4`}>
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
        {slides.length === 0 ? (
          <div className="mt-8 grid items-end gap-8 md:grid-cols-[1fr_1.2fr]">
            <div className="flex flex-col gap-4">
              <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">{t('pendingDescription')}</p>
              <a href="#tailoring-process" className={LINK_CLASS_NAME}>
                {t('cta')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
            <HomeVisual
              section="styles"
              src="/images/atelier/process-cutting.jpg"
              alt={t('pendingImageAlt')}
              sizes="(max-width: 768px) 100vw, 55vw"
              className="aspect-[3/2]"
            />
          </div>
        ) : (
          <>
            <p className="text-muted-foreground mt-4 text-xs">{t('photoNote')}</p>
            <HomeCarousel
              className="mt-8"
              label={t('carouselLabel')}
              previousLabel={t('previous')}
              nextLabel={t('next')}
              slideLabel={(index, total) => t('slideLabel', { index, total })}
              slideClassName="basis-[80%] sm:basis-[45%] lg:basis-[30%]"
              slides={slides}
            />
          </>
        )}
      </Reveal>
    </section>
  );
}
