import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';

export function GameCard({ game }: { game: GameSeed }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group glass rounded-xl overflow-hidden block card-hover"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-vortex-black-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={game.imageUrl}
          alt={game.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
          decoding="async"
        />
        {game.trending && (
          <div className="absolute top-2 start-2 px-2 py-0.5 bg-vortex-red text-white text-[10px] font-bold tracking-wider rounded">
            HOT
          </div>
        )}
      </div>
      <div className="p-3.5">
        <h3 className="font-semibold text-white text-sm truncate">
          {game.name}
        </h3>
        <p className="text-xs text-vortex-muted mt-1">
          {game.productCount}+ products
        </p>
      </div>
    </Link>
  );
}
