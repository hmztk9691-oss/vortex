import { Link } from '@/i18n/navigation';
import { ArrowUpRight } from 'lucide-react';
import type { GameSeed } from '@/lib/mock-data';

export function GameCard({ game, label }: { game: GameSeed; label: string }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group vortex-card overflow-hidden block card-hover"
    >
      {game.imageUrl ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-vortex-black-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={game.imageUrl}
            alt={game.name}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}
      <div className="p-3.5">
        <h3 className="font-display text-sm font-bold text-white truncate">
          {game.name}
        </h3>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px] font-semibold text-vortex-muted transition-colors group-hover:text-vortex-yellow">
          <span>{label}</span>
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>
    </Link>
  );
}
