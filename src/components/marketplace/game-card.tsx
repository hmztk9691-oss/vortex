import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';

export function GameCard({ game }: { game: GameSeed }) {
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
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.imageUrl}
            alt={game.name}
            className={`absolute inset-0 h-full w-full transition-transform duration-200 group-hover:scale-[1.02] ${game.imageFit === 'contain' ? 'object-contain p-3' : 'object-cover'}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : null}
      </div>
      <div className="p-3.5">
        <h3 className="truncate font-display text-sm font-bold text-white">
          {game.name}
        </h3>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px] font-semibold text-vortex-muted transition-colors group-hover:text-vortex-yellow">
          <span>Explore game</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
