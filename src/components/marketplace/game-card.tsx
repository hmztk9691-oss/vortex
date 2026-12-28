import { getLocale } from 'next-intl/server';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';
import { GameCardImage } from './game-card-image';

export async function GameCard({ game }: { game: GameSeed }) {
  const locale = await getLocale();
  const exploreLabel = locale === 'ar' ? 'استكشف اللعبة' : 'Explore game';
  const mobileLabel = locale === 'ar' ? 'لعبة' : 'GAME';

  return (
    <Link
      href={`/games/${game.slug}`}
      className="group vortex-card game-card block overflow-hidden rounded-2xl border border-white/10 text-start transition-colors duration-200 hover:border-cyan-300/50"
      aria-label={game.name}
    >
      <div className="game-card-art relative aspect-[16/10] overflow-hidden bg-[#101a27]">
        <div className="absolute inset-0 flex items-center justify-center bg-[#101a27]">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-300/20 bg-[#172b3b] text-cyan-200">
            <Gamepad2 className="h-7 w-7" aria-hidden="true" />
          </div>
        </div>
        {game.imageUrl ? (
          <GameCardImage src={game.imageUrl} alt={game.name} fit={game.imageFit} />
        ) : null}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-[#070b12]/70" />
        <span className="absolute start-3 top-3 rounded-md border border-white/15 bg-[#080d16]/85 px-2 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-cyan-100">
          {mobileLabel}
        </span>
        <span className="absolute bottom-3 end-3 rounded-lg border border-white/15 bg-[#080d16]/85 p-2 text-white">
          <ArrowUpRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </span>
      </div>
      <div className="flex min-h-[76px] items-center justify-between gap-3 px-3.5 py-3 sm:px-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-extrabold tracking-tight text-white transition-colors group-hover:text-cyan-200">
            {game.name}
          </h3>
          <p className="mt-1 text-[10px] font-semibold tracking-wide text-[#91a4b8]">{exploreLabel}</p>
        </div>
        <span className="h-8 w-1 shrink-0 rounded-full bg-violet-400/70 transition-colors group-hover:bg-lime-300" />
      </div>
    </Link>
  );
}
