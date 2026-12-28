import { getLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';
import { GameCardImage } from './game-card-image';

export async function GameCard({ game }: { game: GameSeed }) {
  const locale = await getLocale();
  const exploreLabel = locale === 'ar' ? 'استكشف اللعبة' : 'Explore game';

  return (
    <Link
      href={`/games/${game.slug}`}
      className="group vortex-card overflow-hidden block card-hover"
      aria-label={game.name}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-vortex-black-3">
        <div className="absolute inset-0 flex items-center justify-center bg-vortex-black-3">
          <span className="font-display text-2xl font-bold tracking-wide text-white/25">
            {game.name}
          </span>
        </div>
        {game.imageUrl ? (
          <GameCardImage src={game.imageUrl} alt={game.name} fit={game.imageFit} />
        ) : null}
      </div>
      <div className="p-3.5">
        <h3 className="truncate font-display text-sm font-bold text-white">
          {game.name}
        </h3>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px] font-semibold text-vortex-muted transition-colors group-hover:text-vortex-yellow">
          <span>{exploreLabel}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
