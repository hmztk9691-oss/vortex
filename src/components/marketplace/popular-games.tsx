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
  const fallbackGames = popularGameSlugs
    .slice(0, 8)
    .map((slug) => games.find((game) => game.slug === slug))
    .filter((game): game is GameSeed => Boolean(game));
  let featuredGames: GameSeed[] = fallbackGames;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('games')
        .select('id, slug, name')
        .eq('is_active', true)
        .in('slug', [...popularGameSlugs.slice(0, 8)]);

      if (error) {
        console.error('[home.games] query failed; using curated fallback', { code: error.code });
      } else if (data?.length) {
        const imageBySlug = new Map(games.map((game) => [game.slug, game.imageUrl]));
        const activeBySlug = new Map(data.map((game) => [game.slug, game]));
        featuredGames = popularGameSlugs.slice(0, 8).flatMap((slug) => {
          const game = activeBySlug.get(slug);
          const fallback = games.find((item) => item.slug === slug);
          return game
            ? [{ ...game, imageUrl: imageBySlug.get(game.slug) ?? '' }]
            : fallback
              ? [fallback]
              : [];
        });
      }
    } catch (error) {
      console.error('[home.games] request failed; using curated fallback', {
        name: error instanceof Error ? error.name : 'UnknownError',
      });
    }
  }

  const gamesWithArtwork = await attachGameArtwork(featuredGames);

  return (
    <section className="border-y border-vortex-border bg-vortex-black-2 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-vortex-red">{'VORTEX / GAME SELECT'}</p>
            <h2 className="vortex-section-title mt-3 font-display text-3xl font-black text-white md:text-4xl">
              {t('title')}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-vortex-muted">{t('subtitle')}</p>
          </div>
          <Link
            href="/games"
            className="hidden items-center gap-2 rounded-lg border border-vortex-border-strong bg-vortex-black-3 px-4 py-2.5 text-xs font-bold text-vortex-white transition-colors hover:border-vortex-red/40 sm:inline-flex"
          >
            {t('viewAll')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        {gamesWithArtwork.length === 0 ? (
          <div className="rounded-2xl border border-vortex-border bg-vortex-black-2 p-8 text-center">
            <Gamepad2 className="mx-auto h-7 w-7 text-vortex-red" />
            <p className="mt-3 text-sm text-vortex-muted">{t('empty')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {gamesWithArtwork.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
        <Link
          href="/games"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-vortex-border-strong bg-vortex-black-3 px-4 py-3 text-xs font-bold text-vortex-white sm:hidden"
        >
          {t('viewAll')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}
