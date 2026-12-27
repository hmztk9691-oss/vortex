import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';
export function GameCard({ game }: { game: GameSeed }) {
  return (
    <Link href={"/games/" + game.slug} className="group vortex-game-card block overflow-hidden" aria-label={game.name}>
      <div className="relative aspect-[4/5] overflow-hidden bg-vortex-black-3">
        {game.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={game.imageUrl} alt={game.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#171D28]">
            <span className="text-4xl font-black tracking-tight text-white/25">V</span>
          </div>
        )}
      </div>
      <div className="flex min-h-12 items-center justify-center border-t border-white/[0.07] px-2.5 py-2">
        <h3 className="w-full truncate text-center text-xs font-bold text-white sm:text-sm">{game.name}</h3>
      </div>
    </Link>
  );
}
