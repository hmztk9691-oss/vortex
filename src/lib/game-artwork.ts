import type { GameSeed } from '@/lib/mock-data';

const steamAppIds: Record<string, string> = {
  'efootball': '1665460', 'stumble-guys': '1677740', 'counter-strike-2': '730',
  'grand-theft-auto-v': '271590', 'pubg-battlegrounds': '578080', 'among-us': '945360',
  'apex-legends': '1172470', 'rocket-league': '252950', 'dota-2': '570', 'marvel-rivals': '2767030',
};
const googlePlayPackages: Record<string, string> = {
  'pubg-mobile': 'com.tencent.ig', 'free-fire': 'com.dts.freefireth',
  'mobile-legends': 'com.mobile.legends', 'call-of-duty-mobile': 'com.activision.callofduty.shooter',
  'roblox': 'com.roblox.client', 'minecraft': 'com.mojang.minecraftpe',
  'ea-sports-fc-mobile': 'com.ea.gp.fifamobile', 'clash-of-clans': 'com.supercell.clashofclans',
  'clash-royale': 'com.supercell.clashroyale', 'brawl-stars': 'com.supercell.brawlstars',
  '8-ball-pool': 'com.miniclip.eightballpool', 'genshin-impact': 'com.miHoYo.GenshinImpact',
  'delta-force': 'com.proximabeta.df', 'arena-breakout': 'com.proximabeta.mf.uamo',
  'honor-of-kings': 'com.levelinfinite.sgameGlobal', 'pokemon-go': 'com.nianticlabs.pokemongo',
  'subway-surfers': 'com.kiloo.subwaysurf',
};
async function fetchGooglePlayArtwork(packageName: string): Promise<string> {
  try {
    const response = await fetch("https://play.google.com/store/apps/details?id=" + encodeURIComponent(packageName) + "&hl=en&gl=US", {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VORTEXCatalog/1.0)' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return '';
    const html = await response.text();
    const match = html.match(/<meta property="og:image" content="([^"]+)"/i)
      ?? html.match(/<meta content="([^"]+)" property="og:image"/i);
    return match?.[1]?.replace(/&amp;/g, '&') ?? '';
  } catch { return ''; }
}
export async function attachGameArtwork(items: GameSeed[]): Promise<GameSeed[]> {
  const lookups = await Promise.all(items.map(async (game) => {
    const packageName = googlePlayPackages[game.slug];
    if (packageName) {
      const image = await fetchGooglePlayArtwork(packageName);
      if (image) return [game.slug, image] as const;
    }
    const appId = steamAppIds[game.slug];
    if (appId) return [game.slug, "https://cdn.cloudflare.steamstatic.com/steam/apps/" + appId + "/library_600x900.jpg"] as const;
    return [game.slug, game.imageUrl || ''] as const;
  }));
  const imageBySlug = new Map(lookups);
  return items.map((game) => ({ ...game, imageUrl: imageBySlug.get(game.slug) || game.imageUrl || '' }));
}
