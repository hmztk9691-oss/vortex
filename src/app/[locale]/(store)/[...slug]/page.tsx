import { StoreSectionPage } from '@/components/pages/store-section-page';

export default async function StoreCatchAll({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug?: string[] }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ locale, slug = [] }, query] = await Promise.all([params, searchParams]);
  const searchQuery = Array.isArray(query.q) ? query.q[0] ?? '' : query.q ?? '';
  return <StoreSectionPage locale={locale} segments={slug} searchQuery={searchQuery} />;
}
