import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';

export function GameCard({ game }: { game: GameSeed }) {
  const initials = game.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  return (
    <Link href={"/games/" + game.slug} className="group vortex-card overflow-hidden block card-hover">
      <div className="relative aspect-[16/9] overflow-hidden bg-vortex-black-3">
        {game.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={game.imageUrl} alt={game.name} className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#10090B]">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-vortex-red/30 bg-black/40 font-display text-2xl font-black text-vortex-red">{initials}</div>
          </div>
        )}
      </div>
      <div className="p-3.5">
        <h3 className="truncate text-sm font-bold text-white">{game.name}</h3>
      </div>
    </Link>
  );
}
