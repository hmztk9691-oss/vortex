import { Link } from '@/i18n/navigation';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import type { GameSeed } from '@/lib/mock-data';

const gameAccent: Record<string, string> = {\n  'pubg-mobile': '#D12D4B', 'free-fire': '#F2A65A', 'mobile-legends': '#A78BFA',\n  'call-of-duty-mobile': '#6F9CFF', roblox: '#D5DCE7', fortnite: '#45C6C0',\n  minecraft: '#55C58A', 'ea-sports-fc-mobile': '#55C58A', efootball: '#45C6C0',\n  'clash-of-clans': '#F2A65A', 'clash-royale': '#F2C66D', 'brawl-stars': '#F2A65A',\n  'stumble-guys': '#A78BFA', '8-ball-pool': '#45C6C0', valorant: '#D12D4B',\n  'league-of-legends': '#F2C66D', 'counter-strike-2': '#F2A65A',\n};\n\nexport function GameCard({ game, label }: { game: GameSeed; label: string }) {\n  const accent = gameAccent[game.slug] ?? '#6F9CFF';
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
          <div className="absolute inset-0 flex items-center justify-center bg-[#121722]">
            <Gamepad2 className="h-12 w-12" style={{ color: accent }} strokeWidth={1.25} />
          </div>
        )}
        
        <span className="absolute start-3 top-3 rounded-md border bg-[#090B10]/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-white/90" style={{ borderColor: `${accent}88` }}>
          VORTEX
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-[#090B10]/90 px-3 py-2.5">
          <h3 className="truncate font-display text-base font-extrabold leading-tight text-white drop-shadow sm:text-lg">
            {game.name}
          </h3>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-3.5 py-3.5 sm:px-4">
        <span className="text-xs font-semibold text-vortex-platinum transition-colors group-hover:text-white">
          {label}
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-[#1B2431] transition-colors" style={{ color: accent, borderColor: `${accent}66` }}>
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
