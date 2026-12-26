import { getTranslations, setRequestLocale } from 'next-intl/server';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tc = await getTranslations('common');

  return (
    <main className="min-h-screen bg-vortex-bg text-vortex-text flex flex-col items-center justify-center px-6">
      <div className="max-w-3xl text-center">
        <p className="text-vortex-gold text-sm tracking-[0.3em] uppercase mb-6 font-display">
          {tc('tagline')}
        </p>
        <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">
          {t('heroTitle')}
        </h1>
        <p className="text-vortex-muted text-lg mb-10">
          {t('heroSubtitle')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={`/${locale}/marketplace`}
            className="bg-vortex-brand hover:bg-vortex-brand/80 text-white px-8 py-3 font-medium transition-colors"
          >
            {t('browseMarketplace')}
          </a>
          <a
            href={`/${locale}/become-seller`}
            className="border border-vortex-gold text-vortex-gold hover:bg-vortex-gold hover:text-vortex-bg px-8 py-3 font-medium transition-colors"
          >
            {t('becomeSeller')}
          </a>
        </div>
      </div>
    </main>
  );
}
