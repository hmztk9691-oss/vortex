import { StoreSectionPage } from '@/components/pages/store-section-page';

export default async function StoreCatchAll({
  params,
}: {
  params: Promise<{ locale: string; slug?: string[] }>;
}) {
  const { locale, slug = [] } = await params;
  return <StoreSectionPage locale={locale} segments={slug} />;
}
