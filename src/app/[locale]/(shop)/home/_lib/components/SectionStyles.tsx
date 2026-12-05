import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { Reveal } from '@/shared/components/Reveal';

const STYLES = [
  { id: 'vintage', image: '/images/atelier/style-vintage.jpg' },
  { id: 'modern', image: '/images/atelier/style-modern.jpg' },
  { id: 'youthful', image: '/images/atelier/style-youthful.jpg' },
] as const;

/**
 * Section 3: the store's three curated styles, as static editorial copy. A card leads to the
 * contact section, never to a product filter: no style filter exists yet (atelier-home.md).
 */
export function SectionStyles(): React.JSX.Element {
  const t = useTranslations('home.styles');

  return (
    <section id="styles" aria-labelledby="styles-title" className="bg-background scroll-mt-(--header-offset)">
      <Reveal className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <HomeSectionHeading headingId="styles-title" eyebrow={t('eyebrow')} title={t('title')} subtitle={t('subtitle')} />
        <ul className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 lg:gap-10">
          {STYLES.map((style) => (
            <li key={style.id} className="flex flex-col">
              <HomeVisual
                section="styles"
                src={style.image}
                alt={t(`items.${style.id}.imageAlt`)}
                sizes="(max-width: 640px) 100vw, 33vw"
                className="aspect-[3/4]"
              />
              <h3 className="text-foreground mt-5 text-lg font-semibold">{t(`items.${style.id}.title`)}</h3>
              <p className="text-muted-foreground mt-2 flex-1 text-sm leading-relaxed">{t(`items.${style.id}.description`)}</p>
              <a
                href="#contact"
                className="text-foreground border-foreground hover:text-muted-foreground focus-visible:ring-ring mt-5 inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                {t('cta')}
                <span className="sr-only">: {t(`items.${style.id}.title`)}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
