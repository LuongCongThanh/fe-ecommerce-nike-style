'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';

import { useTranslations } from 'next-intl';

import { gsap, SCROLL_MOTION_QUERY, ScrollTrigger, useGSAP } from '@/app/[locale]/(shop)/home/_lib/motion/gsap';
import type { ProcessStepId } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';
import { PROCESS_STEP_COUNT, PROCESS_STEPS, processStepAt, sceneSignals } from '@/app/[locale]/(shop)/home/_lib/motion/sceneSignals';
import { cn } from '@/shared/styles/cn';

// Thứ tự bước ở PROCESS_STEPS (theo atelier-home.md); web không hứa số ngày may và không hiện giá phụ phí.
const STEP_IMAGES: Record<ProcessStepId, string> = {
  consult: '/images/atelier/process-consultation.jpg',
  measure: '/images/atelier/process-measure.jpg',
  basteFitting: '/images/atelier/process-baste-fitting.jpg',
  finalFitting: '/images/atelier/process-final-fitting.jpg',
  delivery: '/images/atelier/process-delivery.jpg',
};

/** Scroll distance per step while pinned, as a share of the viewport height. */
const SCROLL_PER_STEP = 0.8;

function headerHeight(): number {
  return document.querySelector('header')?.getBoundingClientRect().height ?? 0;
}

/**
 * Section 4: the tailoring process, the target of "Explore tailoring". On a desktop with motion allowed
 * the section pins and the buyer scrolls through the five steps (Q27): the current step lights up, its
 * photo shows, and the 3D cloth behind the page takes the step's state. Elsewhere it is a plain list with
 * a photo per step.
 */
export function SectionTailoringProcess(): React.JSX.Element {
  const t = useTranslations('home.process');
  const sectionRef = useRef<HTMLElement>(null);
  const activeStepRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
  const [isPinned, setIsPinned] = useState(false);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(SCROLL_MOTION_QUERY, () => {
        setIsPinned(true);
        const trigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: () => `top ${headerHeight().toString()}px`,
          end: () => `+=${(window.innerHeight * SCROLL_PER_STEP * PROCESS_STEP_COUNT).toString()}`,
          pin: true,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            sceneSignals.isProcessActive = self.isActive;
          },
          onUpdate: (self) => {
            sceneSignals.processProgress = self.progress;
            const step = processStepAt(self.progress);
            if (step !== activeStepRef.current) {
              activeStepRef.current = step;
              setActiveStep(step);
            }
          },
        });
        return () => {
          trigger.kill();
          sceneSignals.isProcessActive = false;
          sceneSignals.processProgress = 0;
          setIsPinned(false);
        };
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="tailoring-process"
      aria-labelledby="tailoring-process-title"
      className="bg-surface-inverse text-surface-inverse-foreground scroll-mt-(--header-offset)"
    >
      <div
        className={cn(
          'mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:py-24',
          isPinned && 'lg:h-[calc(100dvh-var(--header-height))] lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:py-10',
        )}
      >
        {/* Không ghim (cảm ứng ≥1024px, giảm chuyển động): phần mở đầu dính ở cột trái, các bước ở cột phải, để cột phải không bị trống. */}
        <div className={cn('flex flex-col gap-8', !isPinned && 'lg:contents')}>
          <div className={cn('flex max-w-xl flex-col gap-4', !isPinned && 'lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:self-start')}>
            <p className="text-xs font-semibold tracking-[0.18em] text-white/65 uppercase">{t('eyebrow')}</p>
            <h2
              id="tailoring-process-title"
              className="font-display text-3xl/[1.15] font-black -tracking-wide text-balance sm:text-4xl lg:text-5xl/[1.12]"
            >
              {t('title')}
            </h2>
            <p className="text-base leading-relaxed text-white/70">{t('subtitle')}</p>
          </div>
          <ol className="flex flex-col border-t border-white/15">
            {PROCESS_STEPS.map((step, index) => {
              const isDimmed = isPinned && index !== activeStep;
              return (
                <li
                  key={step}
                  aria-current={isPinned && index === activeStep ? 'step' : undefined}
                  className={cn(
                    'grid grid-cols-[3rem_1fr] gap-4 border-b border-white/15 py-5 transition-opacity duration-300 motion-reduce:transition-none',
                    isDimmed ? 'opacity-35' : 'opacity-100',
                  )}
                >
                  <span className="font-display text-2xl font-black text-white/45 tabular-nums" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{t(`steps.${step}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/70">{t(`steps.${step}.description`)}</p>
                    {!isPinned && (
                      <div className="relative mt-4 aspect-[4/3] overflow-hidden bg-white/5" data-home-visual="tailoring-process">
                        <Image
                          src={STEP_IMAGES[step]}
                          alt={t(`steps.${step}.imageAlt`)}
                          fill
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {isPinned ? (
            <div className="flex items-center gap-4" aria-hidden="true">
              <div className="h-px flex-1 bg-white/15">
                <div
                  className="h-px bg-white transition-[width] duration-300"
                  style={{ width: `${(((activeStep + 1) / PROCESS_STEP_COUNT) * 100).toString()}%` }}
                />
              </div>
              <span className="text-xs text-white/65 tabular-nums">{t('progressLabel', { current: activeStep + 1, total: PROCESS_STEP_COUNT })}</span>
            </div>
          ) : null}
        </div>
        {isPinned ? (
          // Ảnh của bước hiện tại phủ cột phải; khi scene 3D chạy, globals.css thu ảnh thành thẻ nhỏ ở góc để lộ tấm vải (ADR 0006).
          <div className="relative h-full">
            <div className="process-step-photo absolute inset-0 overflow-hidden bg-white/5 ring-1 ring-white/15" data-home-visual="tailoring-process">
              {PROCESS_STEPS.map((step, index) => (
                <Image
                  key={step}
                  src={STEP_IMAGES[step]}
                  alt={index === activeStep ? t(`steps.${step}.imageAlt`) : ''}
                  aria-hidden={index === activeStep ? undefined : true}
                  fill
                  sizes="50vw"
                  className={cn('object-cover transition-opacity duration-500', index === activeStep ? 'opacity-100' : 'opacity-0')}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
