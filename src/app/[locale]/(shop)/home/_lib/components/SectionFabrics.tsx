import { useTranslations } from 'next-intl';

import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { Reveal } from '@/shared/components/Reveal';

/** Section 2: fabric and colour, introduced in general terms — no fabric is named until real fabric data exists. */
export function SectionFabrics(): React.JSX.Element {
  const t = useTranslations('home.fabrics');

  return (
    <section id="fabrics" aria-labelledby="fabrics-title" className="border-border bg-muted/35 scroll-mt-(--header-offset) border-y">
      <Reveal className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-[2fr_1fr] gap-4">
          <HomeVisual
            section="fabrics"
            src="/images/atelier/fabric-rolls.jpg"
            alt={t('imageAlt')}
            sizes="(max-width: 1024px) 66vw, 36vw"
            className="aspect-[4/5]"
          />
          <HomeVisual
            section="fabrics"
            src="/images/atelier/fabric-close-up.jpg"
            alt={t('detailImageAlt')}
            sizes="(max-width: 1024px) 33vw, 18vw"
            className="aspect-[2/5] self-end"
          />
        </div>
        <div>
          <HomeSectionHeading headingId="fabrics-title" eyebrow={t('eyebrow')} title={t('title')} />
          <p className="text-muted-foreground mt-6 max-w-md text-base leading-relaxed">{t('description')}</p>
        </div>
      </Reveal>
    </section>
  );
}
