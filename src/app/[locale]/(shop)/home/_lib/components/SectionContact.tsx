import { useTranslations } from 'next-intl';

import { HomeSectionHeading } from '@/app/[locale]/(shop)/home/_lib/components/HomeSectionHeading';
import { HomeVisual } from '@/app/[locale]/(shop)/home/_lib/components/HomeVisual';
import { NewsletterForm } from '@/app/[locale]/(shop)/home/_lib/components/NewsletterForm';
import { Reveal } from '@/shared/components/Reveal';

// Cửa hàng chưa cung cấp số điện thoại, địa chỉ, giờ mở cửa: hiện rõ là chờ, không bịa dữ liệu.
// Ticket 70 thêm form "Yêu cầu tư vấn may đo" vào đây khi Backend có endpoint.
const CONTACT_FIELDS = ['phone', 'address', 'hours'] as const;

/** Section 6: how to reach the store for a tailoring consultation, and the newsletter sign-up. */
export function SectionContact(): React.JSX.Element {
  const t = useTranslations('home.contact');
  const tNewsletter = useTranslations('home.newsletter');

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-border bg-muted/35 scroll-mt-(--header-offset) border-t">
      <Reveal className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8 lg:py-24">
        <HomeVisual
          section="contact"
          src="/images/atelier/process-consultation.jpg"
          alt={t('imageAlt')}
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="aspect-[4/5] lg:aspect-auto lg:min-h-full"
        />
        <div className="flex flex-col gap-12">
          <div>
            <HomeSectionHeading headingId="contact-title" eyebrow={t('eyebrow')} title={t('title')} subtitle={t('subtitle')} />
            <div className="border-border bg-background mt-8 border p-6">
              <h3 className="text-foreground font-semibold">{t('pendingTitle')}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t('pendingDescription')}</p>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                {CONTACT_FIELDS.map((field) => (
                  <div key={field}>
                    <dt className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">{t(`fields.${field}`)}</dt>
                    <dd className="text-foreground mt-1">{t('pendingValue')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="border-border border-t pt-10">
            <h3 className="text-foreground text-xl font-semibold">{tNewsletter('title')}</h3>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{tNewsletter('subtitle')}</p>
            <div className="mt-6 max-w-xl">
              <NewsletterForm
                submitLabel={tNewsletter('submit')}
                emailLabel={tNewsletter('emailLabel')}
                placeholder={tNewsletter('placeholder')}
                invalidEmailMessage={tNewsletter('invalidEmail')}
                successTitle={tNewsletter('successTitle')}
                successDescription={tNewsletter('successDescription')}
              />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
