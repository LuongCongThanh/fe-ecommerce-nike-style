'use client';

import { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import type { IllustrativeColorId } from '@/app/[locale]/(shop)/home/_lib/content/illustrative-colors';
import { ILLUSTRATIVE_COLORS } from '@/app/[locale]/(shop)/home/_lib/content/illustrative-colors';
import { sceneSignals } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';
import { Reveal } from '@/shared/components/Reveal';
import { cn } from '@/shared/styles/cn';

/**
 * Section 2: fabric and colour, introduced in general terms — no fabric is named until real fabric data
 * exists. The illustrative swatches (Q28) are DOM buttons: on desktop they recolour the 3D cloth behind
 * the page, and on every device they tint the close-up photo.
 */
export function SectionFabrics(): React.JSX.Element {
  const t = useTranslations('home.fabrics');
  const [selectedId, setSelectedId] = useState<IllustrativeColorId | null>(null);
  const selected = ILLUSTRATIVE_COLORS.find((color) => color.id === selectedId) ?? null;

  // Scene đọc màu đã chọn trong vòng vẽ; trả lại tông riêng của section khi rời trang.
  useEffect(() => {
    sceneSignals.swatch = selected?.hex ?? null;
    return () => {
      sceneSignals.swatch = null;
    };
  }, [selected]);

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
          <div className="relative aspect-[2/5] self-end">
            <HomeVisual
              section="fabrics"
              src="/images/atelier/fabric-close-up.jpg"
              alt={t('detailImageAlt')}
              sizes="(max-width: 1024px) 33vw, 18vw"
              className="h-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-multiply transition-[background-color,opacity] duration-500 motion-reduce:transition-none"
              style={{ backgroundColor: selected?.hex ?? 'transparent', opacity: selected === null ? 0 : 0.85 }}
            />
          </div>
        </div>
        <div>
          <HomeSectionHeading headingId="fabrics-title" eyebrow={t('eyebrow')} title={t('title')} />
          <p className="text-muted-foreground mt-6 max-w-md text-base leading-relaxed">{t('description')}</p>
          <fieldset className="mt-8">
            <legend className="text-foreground text-sm font-semibold">{t('swatchesLabel')}</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {ILLUSTRATIVE_COLORS.map((color) => {
                const isSelected = color.id === selectedId;
                return (
                  <button
                    key={color.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedId(isSelected ? null : color.id);
                    }}
                    className={cn(
                      'focus-visible:ring-ring flex items-center gap-2 border px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                      isSelected ? 'border-foreground text-foreground' : 'border-border text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span aria-hidden="true" className="size-4 rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />
                    {t(`swatches.${color.id}`)}
                  </button>
                );
              })}
            </div>
            <p className="text-muted-foreground mt-3 text-xs">{t('swatchesNote')}</p>
          </fieldset>
        </div>
      </Reveal>
    </section>
  );
}
