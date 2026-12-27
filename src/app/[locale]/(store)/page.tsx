import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/marketplace/hero';
import { PopularGames } from '@/components/marketplace/popular-games';
import { HomeSections } from '@/components/marketplace/home-sections';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <PopularGames />
      <HomeSections locale={locale} />
    </>
  );
}
