import { getLocale } from 'next-intl/server';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';
import { GameCardImage } from './game-card-image';

export async function GameCard({ game }: { game: GameSeed }) {
  const locale = await getLocale();
  const isArabic = locale === 'ar';

  return (
    <Link
      href={`/games/${game.slug}`}
      aria-label={isArabic ? `استكشف ${game.name}` : `Explore ${game.name}`}
      className="game-card group relative block min-w-0 overflow-hidden rounded-2xl border border-vortex-border bg-vortex-black-2 text-start transition-colors duration-200 hover:border-vortex-red/60 focus-visible:outline-vortex-yellow"
    >
      <div className="game-card-art relative aspect-[4/3] overflow-hidden bg-vortex-black-3">
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center text-vortex-muted">
          <Gamepad2 className="h-9 w-9" />
        </div>
        {game.imageUrl ? (
          <GameCardImage src={game.imageUrl} alt={game.name} fit={game.imageFit} />
        ) : null}
        <span className="absolute start-3 top-3 z-10 rounded-md border border-white/15 bg-vortex-black/85 px-2 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-vortex-white">
          VORTEX / GAME
        </span>
        <span aria-hidden="true" className="absolute bottom-0 inset-x-0 h-14 bg-gradient-to-t from-black/65 to-transparent" />
      </div>

      <div className="flex min-h-[76px] items-center justify-between gap-3 border-t border-vortex-border px-3.5 py-3 sm:px-4">
        <div className="min-w-0">
          <h3 className="line-clamp-1 text-sm font-extrabold text-vortex-white transition-colors group-hover:text-vortex-red sm:text-[15px]">
            {game.name}
          </h3>
          <p className="mt-1 text-[11px] font-medium text-vortex-muted">
            {isArabic ? 'اكتشف العروض والتصنيفات' : 'Explore offers and categories'}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-vortex-border-strong bg-vortex-black-3 text-vortex-red transition-colors group-hover:border-vortex-red/50 group-hover:bg-vortex-red group-hover:text-vortex-black">
          <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}