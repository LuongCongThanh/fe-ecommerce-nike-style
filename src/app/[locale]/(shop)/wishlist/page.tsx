import { WishlistClient } from '@/app/[locale]/(shop)/wishlist/_lib/components/WishlistClient';
import { PageShell } from '@/shared/components/PageShell';

interface WishlistPageProps {
  readonly params: Promise<{ locale: string }>;
}

export default async function WishlistPage({ params }: WishlistPageProps) {
  const { locale } = await params;

  return (
    <PageShell.Browse>
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Sản phẩm yêu thích</h1>
      <WishlistClient locale={locale} />
    </PageShell.Browse>
  );
}
