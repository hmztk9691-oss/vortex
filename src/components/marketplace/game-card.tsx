import { getLocale } from 'next-intl/server';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { GameSeed } from '@/lib/mock-data';
import { GameCardImage } from './game-card-image';

export async function GameCard({ game }: { game: GameSeed }) {
  const locale = await getLocale();
  const exploreLabel = locale === 'ar' ? 'استكشف اللعبة' : 'Explore game';

  return (
    <Link href={\`/games/\${game.slug}\`} aria-label={game.name} className="group vortex-card game-card block text-start">
      <div className="game-card-art relative aspect-[16/10] overflow-hidden">
        <div className="absolute inset-0 grid place-items-center text-vortex-muted">
          <Gamepad2 className="h-10 w-10" aria-hidden="true" />
        </div>
        {game.imageUrl ? <GameCardImage src={game.imageUrl} alt={game.name} fit={game.imageFit} /> : null}
      </div>
      <div className="flex min-h-[72px] items-center justify-between gap-2 border-t-2 border-vortex-red px-3 py-2">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm text-vortex-white">{game.name}</h3>
          <p className="text-xs text-vortex-muted">{exploreLabel}</p>
        </div>
        <ArrowUpRight className="h-5 w-5 shrink-0 text-vortex-red rtl:-scale-x-100" aria-hidden="true" />
      </div>
    </Link>
  );
}