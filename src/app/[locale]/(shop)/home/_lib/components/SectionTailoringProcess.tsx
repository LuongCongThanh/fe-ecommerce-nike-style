import { useTranslations } from 'next-intl';

import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { Reveal } from '@/shared/components/Reveal';

// Thứ tự cố định theo atelier-home.md; web không hứa số ngày may và không hiện giá phụ phí.
const STEPS = ['consult', 'measure', 'basteFitting', 'finalFitting', 'delivery'] as const;

/** Section 4: the tailoring process, the target of "Explore tailoring". */
export function SectionTailoringProcess(): React.JSX.Element {
  const t = useTranslations('home.process');

  return (
    <section
      id="tailoring-process"
      aria-labelledby="tailoring-process-title"
      className="bg-surface-inverse text-surface-inverse-foreground scroll-mt-(--header-offset)"
    >
      <Reveal className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-8">
          <div className="flex max-w-xl flex-col gap-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/65 uppercase">{t('eyebrow')}</p>
            <h2 id="tailoring-process-title" className="font-display text-3xl font-black tracking-[-0.04em] text-balance sm:text-4xl lg:text-5xl">
              {t('title')}
            </h2>
            <p className="text-base leading-relaxed text-white/70">{t('subtitle')}</p>
          </div>
          <HomeVisual
            section="tailoring-process"
            src="/images/atelier/process-cutting.jpg"
            alt={t('imageAlt')}
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="aspect-[4/3] bg-white/5"
          />
        </div>
        <ol className="flex flex-col border-t border-white/15">
          {STEPS.map((step, index) => (
            <li key={step} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-white/15 py-6">
              <span className="font-display text-2xl font-black text-white/45 tabular-nums" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{t(`steps.${step}.title`)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/70">{t(`steps.${step}.description`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
