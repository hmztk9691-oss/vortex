import { getLocale, getTranslations } from 'next-intl/server';
import { Search, ShieldCheck, Zap } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games } from '@/lib/mock-data';

const SHOWCASE = ['elden-ring', 'cyberpunk-2077', 'apex-legends'];

export async function Hero() {
  const locale = await getLocale();
  const t = await getTranslations('home');
  const tc = await getTranslations('common');
  const art = SHOWCASE.flatMap((slug) => games.filter((g) => g.slug === slug && g.imageUrl));

  return (
    <section className="border-b border-vortex-border bg-vortex-black">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-14">
        <div className="min-w-0">
          <p className="mb-3 text-sm font-bold text-vortex-yellow">{t('heroBadge')}</p>
          <h1 className="font-display text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">{t('heroTitle')}</h1>
          <p className="mt-4 max-w-xl text-base text-vortex-muted">{t('heroSubtitle')}</p>

          <form action={\`/\${locale}/search\`} method="get" className="mt-6 flex max-w-xl items-center gap-2 rounded-2xl border border-vortex-border-strong bg-vortex-black-2 p-1.5 focus-within:border-vortex-yellow">
            <Search className="ms-2 h-5 w-5 shrink-0 text-vortex-muted" aria-hidden="true" />
            <input type="search" name="q" placeholder={t('heroSearchPlaceholder')} aria-label={t('heroSearchPlaceholder')} className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none" />
            <button type="submit" className="vortex-button-primary h-11 px-5 text-sm">{tc('search')}</button>
          </form>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
            <Link href="/marketplace" className="py-2 text-vortex-red underline underline-offset-8">{t('browseMarketplace')}</Link>
            <Link href="/games" className="py-2 underline underline-offset-8">{t('heroExploreGames')}</Link>
            <Link href="/become-seller" className="py-2 underline underline-offset-8">{t('becomeSeller')}</Link>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-3">
          {art.map((game, index) => (
            <Link key={game.slug} href={\`/games/\${game.slug}\`} className={\`relative block overflow-hidden rounded-2xl border border-vortex-border hover:border-vortex-red \${index === 0 ? 'col-span-2' : ''}\`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={game.imageUrl} alt={game.name} width={460} height={215} className="aspect-[460/215] w-full object-cover" />
              <span className="absolute bottom-2 start-2 rounded-lg bg-vortex-black/90 px-2.5 py-1 text-xs font-bold">{game.name}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-4 border-t border-vortex-border px-4 py-5 sm:grid-cols-2 sm:px-6 lg:px-8">
        {[
          { Icon: ShieldCheck, title: t('heroTrustTitle'), text: t('heroTrustDescription') },
          { Icon: Zap, title: t('heroBuiltTitle'), text: t('heroBuiltDescription') },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="flex gap-3">
            <Icon className="mt-1 h-5 w-5 shrink-0 text-vortex-yellow" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold">{title}</p>
              <p className="text-xs text-vortex-muted">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}