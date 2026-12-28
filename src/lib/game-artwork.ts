import type { GameSeed } from '@/lib/mock-data';

const steamAppIds: Record<string, string> = {
  'efootball': '1665460', 'stumble-guys': '1677740', 'counter-strike-2': '730',
  'grand-theft-auto-v': '271590', 'pubg-battlegrounds': '578080', 'among-us': '945360',
  'apex-legends': '1172470', 'rocket-league': '252950', 'dota-2': '570',
  'marvel-rivals': '2767030', 'red-dead-redemption-2': '1174180', 'rust': '252490',
  'warframe': '230410', 'the-elder-scrolls-online': '306130', 'war-thunder': '236390',
  'forza-horizon-5': '1551360', 'need-for-speed-heat': '1222680', 'the-sims-4': '1222670',
  'terraria': '105600', 'stardew-valley': '413150', 'dead-by-daylight': '381210',
  'phasmophobia': '739630', 'sea-of-thieves': '1172620', 'fall-guys': '1097150',
  'team-fortress-2': '440', 'euro-truck-simulator-2': '227300', 'the-forest': '242760',
  'sons-of-the-forest': '1326470', 'dont-starve-together': '322330', 'palworld': '1623730',
  'helldivers-2': '553850', 'brawlhalla': '291550', 'once-human': '2139460',
  'elden-ring': '1245620', 'cyberpunk-2077': '1091500', 'baldurs-gate-3': '1086940',
  'the-witcher-3': '292030',
};

const googlePlayPackages: Record<string, string> = {
  'pubg-mobile': 'com.tencent.ig',
  'free-fire': 'com.dts.freefireth',
  'mobile-legends': 'com.mobile.legends',
  'call-of-duty-mobile': 'com.activision.callofduty.shooter',
  'roblox': 'com.roblox.client',
  'minecraft': 'com.mojang.minecraftpe',
  'ea-sports-fc-mobile': 'com.ea.gp.fifamobile',
  'clash-of-clans': 'com.supercell.clashofclans',
  'clash-royale': 'com.supercell.clashroyale',
  'brawl-stars': 'com.supercell.brawlstars',
  '8-ball-pool': 'com.miniclip.eightballpool',
  'genshin-impact': 'com.miHoYo.GenshinImpact',
  'delta-force': 'com.proximabeta.df',
  'arena-breakout': 'com.proximabeta.mf.uamo',
  'honor-of-kings': 'com.levelinfinite.sgameGlobal',
  'pokemon-go': 'com.nianticlabs.pokemongo',
  'subway-surfers': 'com.kiloo.subwaysurf',
  'honkai-star-rail': 'com.HoYoverse.hkrpgoversea',
  'zenless-zone-zero': 'com.HoYoverse.Nap',
  'wuthering-waves': 'com.kurogame.wutheringwaves.global',
  'identity-v': 'com.netease.idv.googleplay',
  'lords-mobile': 'com.igg.android.lordsmobile',
  'rise-of-kingdoms': 'com.lilithgame.roc.gp',
  'whiteout-survival': 'com.gof.global',
  'afk-journey': 'com.farlightgames.igame.gp',
  'asphalt-legends-unite': 'com.gameloft.android.ANMP.GloftA9HM',
};

async function fetchGooglePlayArtwork(packageName: string): Promise<string> {
  try {
    const response = await fetch(
      'https://play.google.com/store/apps/details?id=' + encodeURIComponent(packageName) + '&hl=en&gl=US',
      {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VORTEXCatalog/1.0)' },
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) return '';
    const html = await response.text();
    const match = html.match(/<meta\\b[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
      ?? html.match(/<meta\\b[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)
      ?? html.match(/<meta\\b[^>]*name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i);
    const image = match?.[1]?.replace(/&amp;/g, '&').replace(/\\u0026/g, '&') ?? '';
    return image.startsWith('https://') ? image : '';
  } catch {
    return '';
  }
}

export async function attachGameArtwork(items: GameSeed[]): Promise<GameSeed[]> {
  const lookups = await Promise.all(items.map(async (game) => {
    const packageName = googlePlayPackages[game.slug];
    if (packageName) {
      const image = await fetchGooglePlayArtwork(packageName);
      if (image) return { slug: game.slug, imageUrl: image, imageFit: 'contain' as const };
    }

    const appId = steamAppIds[game.slug];
    if (appId) {
      return {
        slug: game.slug,
        imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/' + appId + '/header.jpg',
        imageFit: 'cover' as const,
      };
    }

    return {
      slug: game.slug,
      imageUrl: game.imageUrl || '',
      imageFit: game.imageFit ?? 'cover' as const,
    };
  }));

  const artworkBySlug = new Map(lookups.map((item) => [item.slug, item]));
  return items.map((game) => {
    const artwork = artworkBySlug.get(game.slug);
    return {
      ...game,
      imageUrl: artwork?.imageUrl || game.imageUrl || '',
      imageFit: artwork?.imageFit ?? game.imageFit ?? 'cover',
    };
  });
}
