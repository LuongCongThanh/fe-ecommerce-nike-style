import { HydrationBoundary } from '@tanstack/react-query';

import { HomeScrollScene } from '@/app/[locale]/(shop)/home/_lib/components/homeScene/HomeScrollScene';
import { SectionContact } from '@/app/[locale]/(shop)/home/_lib/components/SectionContact';
import { SectionFabrics } from '@/app/[locale]/(shop)/home/_lib/components/SectionFabrics';
import { SectionOpening } from '@/app/[locale]/(shop)/home/_lib/components/SectionOpening';
import { SectionReadyToWear } from '@/app/[locale]/(shop)/home/_lib/components/SectionReadyToWear';
import { SectionStyles } from '@/app/[locale]/(shop)/home/_lib/components/SectionStyles';
import { SectionTailoringProcess } from '@/app/[locale]/(shop)/home/_lib/components/SectionTailoringProcess';
import { prefetchHome } from '@/app/[locale]/(shop)/products/_lib/server/prefetchCatalog';

/** The atelier home page: six sections in the order of docs/canonical/business/atelier-home.md. */
export default async function HomePage() {
  const dehydratedState = await prefetchHome();

  return (
    <HydrationBoundary state={dehydratedState}>
      <HomeScrollScene />
      <SectionOpening />
      <SectionFabrics />
      <SectionStyles />
      <SectionTailoringProcess />
      <SectionReadyToWear />
      <SectionContact />
    </HydrationBoundary>
  );
}
