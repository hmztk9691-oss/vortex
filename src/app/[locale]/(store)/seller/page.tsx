import { SellerCenterPage } from '@/components/pages/seller-center-page';

export default async function SellerHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SellerCenterPage locale={locale} />;
}
