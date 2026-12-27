import { Link } from '@/i18n/navigation';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import type { GameSeed } from '@/lib/mock-data';

export function GameCard({ game, label }: { game: GameSeed; label: string }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group vortex-card block overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-vortex-black-3">
        {game.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.imageUrl}
            alt={game.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.045]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_70%_20%,rgba(179,19,53,.28),transparent_55%),linear-gradient(145deg,#171D28,#080A0F)]">
            <Gamepad2 className="h-12 w-12 text-white/35" strokeWidth={1.25} />
          </div>
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" />
        <span className="absolute start-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-white/85 backdrop-blur-sm">
          VORTEX
        </span>
        <div className="absolute inset-x-3 bottom-3">
          <h3 className="truncate font-display text-base font-extrabold leading-tight text-white drop-shadow sm:text-lg">
            {game.name}
          </h3>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-3.5 py-3.5 sm:px-4">
        <span className="text-xs font-semibold text-vortex-platinum transition-colors group-hover:text-white">
          {label}
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] text-vortex-red transition-colors group-hover:border-vortex-red/40 group-hover:bg-vortex-red/10">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
