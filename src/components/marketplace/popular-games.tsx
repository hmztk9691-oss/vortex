import { getTranslations } from 'next-intl/server';
import { ArrowRight, Gamepad2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games, popularGameSlugs, type GameSeed } from '@/lib/mock-data';
import { attachGameArtwork } from '@/lib/game-artwork';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { GameCard } from './game-card';

export async function PopularGames() {
  const t = await getTranslations('home.popularGames');
  const databaseConfigured = isSupabaseConfigured();
  let featuredGames: GameSeed[] = databaseConfigured
    ? []
    : popularGameSlugs.slice(0, 8).map((slug) => games.find((game) => game.slug === slug)).filter((game): game is GameSeed => Boolean(game));
  let failed = false;

  if (databaseConfigured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('games')
        .select('id, slug, name')
        .eq('is_active', true)
        .in('slug', [...popularGameSlugs.slice(0, 8)]);

      if (error) {
        failed = true;
        console.error('[home.games] query failed', { code: error.code });
      } else {
        const imageBySlug = new Map(games.map((game) => [game.slug, game.imageUrl]));
        const activeBySlug = new Map((data ?? []).map((game) => [game.slug, game]));
        featuredGames = popularGameSlugs.slice(0, 8).flatMap((slug) => {
          const game = activeBySlug.get(slug);
          return game
            ? [{ ...game, imageUrl: imageBySlug.get(game.slug) ?? '' }]
            : [];
        });
      }
    } catch (error) {
      failed = true;
      console.error('[home.games] request failed', {
        name: error instanceof Error ? error.name : 'UnknownError',
      });
    }
  }

  const gamesWithArtwork = failed
    ? []
    : await attachGameArtwork(featuredGames);

  return (
    <section className="page-section border-t border-white/[0.06]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="page-section-heading flex items-end justify-between gap-4">
          <div>
            <h2 className="vortex-section-title font-display text-3xl text-white md:text-4xl">
              {t('title')}
            </h2>
            <p className="mt-1.5 text-sm text-vortex-muted">{t('subtitle')}</p>
          </div>
          <Link
            href="/games"
            className="hidden items-center gap-1 text-sm text-vortex-muted transition-colors hover:text-white sm:inline-flex"
          >
            {t('viewAll')}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        {failed ? (
          <div role="alert" className="vortex-card p-6 text-center text-sm leading-6 text-vortex-muted">
            {t('loadError')}
          </div>
        ) : gamesWithArtwork.length === 0 ? (
          <div className="vortex-card p-8 text-center">
            <Gamepad2 className="mx-auto h-7 w-7 text-vortex-red" />
            <p className="mt-3 text-sm text-vortex-muted">{t('empty')}</p>
          </div>
        ) : (
          /* No per-card Reveal — keep scrolling smooth on mobile. */
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {gamesWithArtwork.map((game) => (
              <GameCard key={game.id} game={game} label={t('exploreGame')} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
