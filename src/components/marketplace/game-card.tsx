import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';

export function GameCard({ game }: { game: GameSeed }) {
  const initials = game.name
    .split(/\\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const contained = game.imageFit === 'contain';

  return (
    <Link
      href={`/games/${game.slug}`}
      className="group vortex-card game-card block"
      aria-label={game.name}
    >
      <div className={`game-card-art relative aspect-[16/10] overflow-hidden ${contained ? 'game-card-art-contained' : ''}`}>
        {game.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.imageUrl}
            alt={game.name}
            className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.045] ${contained ? 'game-card-image-contain' : 'game-card-image-cover'}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="game-card-initials">{initials}</div>
          </div>
        )}
        <div className="game-card-art-shade" />
        <span className="game-card-kicker">VORTEX / GAME</span>
      </div>
      <div className="game-card-footer">
        <h3 className="min-w-0 truncate text-[13px] font-bold text-white sm:text-sm">{game.name}</h3>
        <span className="game-card-arrow" aria-hidden="true">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
