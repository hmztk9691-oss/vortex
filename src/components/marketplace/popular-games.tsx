import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games, type GameSeed } from '@/lib/mock-data';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { GameCard } from './game-card';

export async function PopularGames() {
  const t = await getTranslations('home.popularGames');
  let featuredGames: GameSeed[] = games.slice(0, 8);
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('games')
        .select('id, slug, name')
        .eq('is_active', true);
      if (!error && data) {
        const bySlug = new Map(data.map(game => [game.slug, game]));
        featuredGames = games
          .filter(game => bySlug.has(game.slug))
          .slice(0, 8)
          .map(game => ({ ...bySlug.get(game.slug)!, imageUrl: game.imageUrl }));
      } else if (error) {
        console.error('[home.games] query failed', { code: error.code });
      }
    } catch (error) {
      console.error('[home.games] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    }
  }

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
          {featuredGames.map((game) => (
            <GameCard key={game.id} game={game} label={t('exploreGame')} />
          ))}
        </div>
      </div>
    </section>
  );
}
