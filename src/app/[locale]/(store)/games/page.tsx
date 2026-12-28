import { Search, Gamepad2, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games, popularGameSlugs, type GameSeed } from '@/lib/mock-data';
import { attachGameArtwork } from '@/lib/game-artwork';
import { GameCard } from '@/components/marketplace/game-card';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default async function GamesDirectoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const fallbackBySlug = new Map(games.map((game) => [game.slug, game]));
  let directory: GameSeed[] = popularGameSlugs
    .map((slug) => fallbackBySlug.get(slug))
    .filter((game): game is GameSeed => Boolean(game));

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('games')
        .select('id, slug, name')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) {
        console.error('[games.directory] query failed; using curated fallback', { code: error.code });
      } else if (data?.length) {
        const databaseBySlug = new Map(data.map((game) => [game.slug, game]));
        directory = popularGameSlugs.flatMap((slug) => {
          const databaseGame = databaseBySlug.get(slug);
          const fallbackGame = fallbackBySlug.get(slug);
          if (databaseGame) return [{ ...databaseGame, imageUrl: fallbackGame?.imageUrl ?? '' }];
          return fallbackGame ? [fallbackGame] : [];
        });
      }
    } catch (error) {
      console.error('[games.directory] request failed; using curated fallback', {
        name: error instanceof Error ? error.name : 'UnknownError',
      });
    }
  }

  const gamesWithArtwork = await attachGameArtwork(directory);

  return (
    <main className="min-h-[70vh] bg-vortex-black">
      <section className="relative overflow-hidden border-b border-vortex-border bg-vortex-black-2">
        <div aria-hidden="true" className="pointer-events-none absolute end-0 top-0 h-full w-[34%] border-s border-vortex-border bg-vortex-black-3" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-vortex-yellow">VORTEX / {ar ? 'دليل الألعاب' : 'GAME DIRECTORY'}</p>
              <div className="mt-5 flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-vortex-border-strong bg-vortex-black-3 text-vortex-white"><Gamepad2 className="h-6 w-6" /></span><span className="font-mono text-xs font-bold tracking-[0.15em] text-vortex-red">{ar ? 'اختر عالمك' : 'CHOOSE YOUR WORLD'}</span></div>
              <h1 className="vortex-section-title mt-5 text-4xl font-black text-vortex-white md:text-6xl">{ar ? 'كل ألعابك في مكان واحد' : 'Your games. One universe.'}</h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-vortex-muted md:text-base">{ar ? 'افتح صفحة لعبتك للوصول إلى التصنيفات والعروض المنشورة الخاصة بها. مجموعة مختارة بعناية وسهلة التصفح.' : 'Open a game hub to discover its categories and published offers. A curated directory built to be easy to explore.'}</p>
            </div>
            <div className="w-full rounded-2xl border border-vortex-border bg-vortex-black-2 p-4 lg:w-[340px]">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-vortex-white">{ar ? 'بحث سريع' : 'QUICK SEARCH'}</p>
              <form action={`/${locale}/search`} method="get" className="mt-3 flex gap-2">
                <label className="relative min-w-0 flex-1"><span className="sr-only">{ar ? 'ابحث عن لعبة' : 'Search games'}</span><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vortex-red/70" /><input name="q" maxLength={80} placeholder={ar ? 'ابحث عن لعبة...' : 'Search games...'} className="h-11 w-full rounded-lg border border-vortex-border bg-vortex-black ps-10 pe-3 text-sm text-vortex-white outline-none placeholder:text-vortex-muted focus:border-vortex-red" /></label>
                <button type="submit" aria-label={ar ? 'بحث' : 'Search'} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-vortex-red/40 bg-vortex-red text-vortex-black"><ArrowRight className="h-4 w-4 rtl:rotate-180" /></button>
              </form>
              <div className="mt-4 flex items-center justify-between border-t border-vortex-border pt-3"><span className="text-xs text-vortex-muted">{ar ? 'ألعاب الدليل' : 'Games in directory'}</span><span className="font-mono text-sm font-black text-vortex-yellow">{gamesWithArtwork.length.toString().padStart(2, '0')}</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><div className="flex items-center gap-2 text-vortex-red"><Sparkles className="h-4 w-4" /><span className="font-mono text-[10px] font-bold tracking-[0.18em]">{ar ? 'قائمة مختارة' : 'CURATED SELECTION'}</span></div><h2 className="mt-2 text-2xl font-black text-vortex-white">{ar ? 'تصفح حسب اللعبة' : 'Browse by game'}</h2><p className="mt-1 text-xs text-vortex-muted">{ar ? 'مجموعة مختارة من أشهر الألعاب' : 'A curated selection of popular games'}</p></div>
          <Link href="/marketplace" className="hidden items-center gap-2 rounded-xl border border-vortex-border bg-vortex-black-2 px-3 py-2 text-xs font-bold text-vortex-white transition-colors hover:border-vortex-red sm:inline-flex">{ar ? 'العودة للسوق' : 'Back to marketplace'} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></Link>
        </div>
        {gamesWithArtwork.length === 0 ? (
          <div className="rounded-2xl border border-vortex-border bg-vortex-black-2 p-9 text-center"><Gamepad2 className="mx-auto h-8 w-8 text-vortex-red" /><h2 className="mt-4 text-base font-bold text-vortex-white">{ar ? 'لا توجد ألعاب في الدليل' : 'No games in the directory'}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{ar ? 'سيظهر دليل الألعاب هنا قريباً.' : 'The game directory will appear here soon.'}</p></div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{gamesWithArtwork.map((game) => <GameCard key={game.id} game={game} />)}</div>
        )}
      </section>
    </main>
  );
}
