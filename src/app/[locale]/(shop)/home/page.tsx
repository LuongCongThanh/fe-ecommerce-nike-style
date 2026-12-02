import { HydrationBoundary } from '@tanstack/react-query';

import { SectionEditorialCollection } from '@/app/[locale]/(shop)/home/_lib/components/SectionEditorialCollection';
import { SectionFeaturedCategories } from '@/app/[locale]/(shop)/home/_lib/components/SectionFeaturedCategories';
import { SectionHero } from '@/app/[locale]/(shop)/home/_lib/components/SectionHero';
import { SectionNewArrivals } from '@/app/[locale]/(shop)/home/_lib/components/SectionNewArrivals';
import { SectionNewsletter } from '@/app/[locale]/(shop)/home/_lib/components/SectionNewsletter';
import { SectionWhyChooseUs } from '@/app/[locale]/(shop)/home/_lib/components/SectionWhyChooseUs';
import { prefetchHome } from '@/app/[locale]/(shop)/products/_lib/server/prefetchCatalog';

export default async function HomePage() {
  const dehydratedState = await prefetchHome();

  return (
    <HydrationBoundary state={dehydratedState}>
      <SectionHero />
      <SectionFeaturedCategories />
      <SectionEditorialCollection />
      <SectionNewArrivals />
      <SectionWhyChooseUs />
      <SectionNewsletter />
    </HydrationBoundary>
  );
}
