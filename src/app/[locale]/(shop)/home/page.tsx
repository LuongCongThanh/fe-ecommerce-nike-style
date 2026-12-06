import { HydrationBoundary } from '@tanstack/react-query';

import { HomeScene } from '@/app/[locale]/(shop)/home/_lib/components/scene/HomeScene';
import { SectionContact } from '@/app/[locale]/(shop)/home/_lib/components/SectionContact';
import { SectionFabrics } from '@/app/[locale]/(shop)/home/_lib/components/SectionFabrics';
import { SectionOpening } from '@/app/[locale]/(shop)/home/_lib/components/SectionOpening';
import { SectionReadyToWear } from '@/app/[locale]/(shop)/home/_lib/components/SectionReadyToWear';
import { SectionSuitStyles } from '@/app/[locale]/(shop)/home/_lib/components/SectionSuitStyles';
import { SectionTailoringProcess } from '@/app/[locale]/(shop)/home/_lib/components/SectionTailoringProcess';
import { HomeSmoothScroll } from '@/app/[locale]/(shop)/home/_lib/motion/HomeSmoothScroll';
import { prefetchHome } from '@/app/[locale]/(shop)/products/_lib/server/prefetchCatalog';

/** The atelier home page: six sections in the order of docs/canonical/business/atelier-home.md. */
export default async function HomePage() {
  const dehydratedState = await prefetchHome();

  return (
    <HydrationBoundary state={dehydratedState}>
      <HomeSmoothScroll />
      <HomeScene />
      <SectionOpening />
      <SectionFabrics />
      <SectionSuitStyles />
      <SectionTailoringProcess />
      <SectionReadyToWear />
      <SectionContact />
    </HydrationBoundary>
  );
}
