import { CheckoutScreen } from '@/app/[locale]/(shop)/(protected)/checkout/_lib/components/checkout/CheckoutScreen';

export default async function CheckoutPage({ params }: { readonly params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return <CheckoutScreen locale={locale} />;
}
