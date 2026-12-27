import { SellerCenterPage } from '@/components/pages/seller-center-page';

export default async function SellerSection({ params }: { params: Promise<{ locale: string; section: string }> }) {
  const { locale, section } = await params;
  return <SellerCenterPage locale={locale} section={section} />;
}
