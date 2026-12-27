import { Search, Gamepad2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games, popularGameSlugs, type GameSeed } from '@/lib/mock-data';
import { attachGameArtwork } from '@/lib/game-artwork';
import { GameCard } from '@/components/marketplace/game-card';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default async function GamesDirectoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  let directory: GameSeed[] = isSupabaseConfigured() ? [] : games;
  let failed = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('games')
        .select('id, slug, name')
        .eq('is_active', true)
        .order('name', { ascending: true });
      if (!error && data) {
        const imageBySlug = new Map(games.map((game) => [game.slug, game.imageUrl]));
        directory = data.map((game) => ({
          ...game,
          imageUrl: imageBySlug.get(game.slug) ?? '',
        }));
      } else if (error) {
        failed = true;
        console.error('[games.directory] query failed', { code: error.code });
      }
    } catch (error) {
      failed = true;
      console.error('[games.directory] request failed', {
        name: error instanceof Error ? error.name : 'UnknownError',
      });
    }
  }

  const gamesBySlug = new Map(directory.map((game) => [game.slug, game]));
  const curatedDirectory = popularGameSlugs
    .map((slug) => gamesBySlug.get(slug))
    .filter((game): game is GameSeed => Boolean(game));
  const gamesWithArtwork = failed ? [] : await attachGameArtwork(curatedDirectory);

  return (
    <main className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="tech-label mb-3 text-vortex-red">VORTEX / {ar ? 'دليل الألعاب' : 'GAME DIRECTORY'}</p>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-vortex-red/25 bg-vortex-red/10">
                <Gamepad2 className="h-5 w-5 text-vortex-red" />
              </div>
              <h1 className="vortex-section-title font-display text-3xl font-black text-white md:text-5xl">
                {ar ? 'أشهر الألعاب' : 'Most popular games'}
              </h1>
              <p className="mt-4 text-sm leading-7 text-vortex-muted md:text-base">
                {ar
                  ? 'اختر من أشهر الألعاب للوصول إلى التصنيفات والعروض المنشورة الخاصة بها. نعرض مجموعة مختارة بعناية بدل قائمة طويلة.'
                  : 'Explore a focused selection of the most popular games and open each game to see its categories and published offers.'}
              </p>
              <p className="mt-3 text-xs text-vortex-muted">
                {ar ? `${gamesWithArtwork.length} لعبة في الدليل` : `${gamesWithArtwork.length} games in the directory`}
              </p>
            </div>
            <form action={`/${locale}/search`} method="get" className="flex w-full max-w-md gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">{ar ? 'ابحث عن لعبة' : 'Search games'}</span>
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vortex-muted" />
                <input
                  name="q"
                  maxLength={80}
                  placeholder={ar ? 'ابحث عن لعبة...' : 'Search games...'}
                  className="h-12 w-full rounded-lg border border-white/10 bg-black/40 ps-10 pe-4 text-sm text-white outline-none focus:border-vortex-red"
                />
              </label>
              <button type="submit" className="vortex-button-primary h-12 shrink-0 px-4 text-sm">
                {ar ? 'بحث' : 'Search'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">{ar ? 'تصفح حسب اللعبة' : 'Browse by game'}</h2>
            <p className="mt-1 text-xs text-vortex-muted">{ar ? 'مجموعة مختارة من 30 لعبة مشهورة' : 'A curated selection of 30 popular games'}</p>
          </div>
          <Link href="/marketplace" className="text-xs font-semibold text-vortex-red hover:text-white">
            {ar ? 'العودة للسوق' : 'Back to marketplace'}
          </Link>
        </div>
        {failed ? (
          <div role="alert" className="vortex-card p-7 text-center text-sm leading-6 text-vortex-muted">
            {ar ? 'تعذر تحميل دليل الألعاب من قاعدة البيانات. حاول مرة أخرى لاحقاً.' : 'The game directory could not be loaded from the database. Please try again later.'}
          </div>
        ) : gamesWithArtwork.length === 0 ? (
          <div className="vortex-card p-9 text-center">
            <Gamepad2 className="mx-auto h-8 w-8 text-vortex-red" />
            <h2 className="mt-4 text-base font-bold text-white">{ar ? 'لا توجد ألعاب نشطة حالياً' : 'No active games yet'}</h2>
            <p className="mt-2 text-sm leading-6 text-vortex-muted">{ar ? 'ستظهر الألعاب هنا بعد تفعيلها في لوحة الإدارة.' : 'Games will appear here when they are activated in the admin workspace.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {gamesWithArtwork.map((game) => (
              <GameCard key={game.id} game={game} label={ar ? 'استكشف اللعبة' : 'Explore game'} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
