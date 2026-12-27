import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games } from '@/lib/mock-data';
import { GameCard } from './game-card';

export async function PopularGames() {
  const t = await getTranslations('home.popularGames');

  return (
    <section className="py-16 md:py-20 border-t border-white/[0.06]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="vortex-section-title font-display text-2xl md:text-3xl text-white">
              {t('title')}
            </h2>
            <p className="text-vortex-muted mt-1.5 text-sm">{t('subtitle')}</p>
          </div>
          <Link
            href="/games"
            className="hidden sm:inline-flex items-center gap-1 text-sm text-vortex-muted hover:text-white transition-colors"
          >
            {t('viewAll')}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        {/* No per-card Reveal — single parent reveal = smoother scroll */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {games.map((game) => (
            <GameCard key={game.id} game={game} label={t('exploreGame')} />
          ))}
        </div>
      </div>
    </section>
  );
}
