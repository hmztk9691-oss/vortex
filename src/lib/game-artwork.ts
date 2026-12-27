import type { GameSeed } from '@/lib/mock-data';

type WikipediaPage = {
  title?: string;
  thumbnail?: { source?: string };
};
type WikipediaResponse = {
  query?: {
    pages?: WikipediaPage[];
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
  };
  error?: { info?: string };
};

const titleAliases: Record<string, string> = {
  'pubg-mobile': 'PUBG Mobile',
  'clash-of-clans': 'Clash of Clans',
  'clash-royale': 'Clash Royale',
  'brawl-stars': 'Brawl Stars',
  'stumble-guys': 'Stumble Guys',
  '8-ball-pool': '8 Ball Pool',
  'genshin-impact': 'Genshin Impact',
  'delta-force': 'Delta Force',
  'arena-breakout': 'Arena Breakout',
  'honor-of-kings': 'Honor of Kings',
  'pokemon-go': 'Pokémon Go',
  'subway-surfers': 'Subway Surfers',
  'among-us': 'Among Us',
  'apex-legends': 'Apex Legends',
  'rocket-league': 'Rocket League',
  'dota-2': 'Dota 2',
  'free-fire': 'Garena Free Fire',
  'roblox': 'Roblox (platform)',
  'fortnite': 'Fortnite',
  'minecraft': 'Minecraft',
  'valorant': 'Valorant',
  'league-of-legends': 'League of Legends',
  'counter-strike-2': 'Counter-Strike 2',
  'mobile-legends': 'Mobile Legends: Bang Bang',
  'call-of-duty-mobile': 'Call of Duty: Mobile',
  'ea-sports-fc-mobile': 'EA Sports FC Mobile',
  'efootball': 'eFootball',
  'honkai-star-rail': 'Honkai: Star Rail',
  'zenless-zone-zero': 'Zenless Zone Zero',
  'league-of-legends-wild-rift': 'League of Legends: Wild Rift',
  'pubg-battlegrounds': 'PUBG: Battlegrounds',
  'grand-theft-auto-v': 'Grand Theft Auto V',
  'red-dead-redemption-2': 'Red Dead Redemption 2',
  'rainbow-six-siege': 'Tom Clancy\'s Rainbow Six Siege',
  'overwatch-2': 'Overwatch 2',
  'marvel-rivals': 'Marvel Rivals',
  'path-of-exile-2': 'Path of Exile 2',
  'world-of-warcraft': 'World of Warcraft',
  'the-elder-scrolls-online': 'The Elder Scrolls Online',
  'final-fantasy-xiv': 'Final Fantasy XIV',
  'war-thunder': 'War Thunder',
  'world-of-tanks': 'World of Tanks',
  'forza-horizon-5': 'Forza Horizon 5',
  'need-for-speed-heat': 'Need for Speed Heat',
  'dead-by-daylight': 'Dead by Daylight',
  'ark-survival-ascended': 'Ark: Survival Ascended',
  'sea-of-thieves': 'Sea of Thieves',
  'fall-guys': 'Fall Guys',
  'euro-truck-simulator-2': 'Euro Truck Simulator 2',
  'sons-of-the-forest': 'Sons of the Forest',
  'dont-starve-together': 'Don\'t Starve Together',
  'black-desert-online': 'Black Desert Online',
  'teamfight-tactics': 'Teamfight Tactics',
  'honkai-impact-3rd': 'Honkai Impact 3rd',
  'punishing-gray-raven': 'Punishing: Gray Raven',
  'solo-leveling-arise': 'Solo Leveling: Arise',
  'black-myth-wukong': 'Black Myth: Wukong',
  'baldurs-gate-3': 'Baldur\'s Gate 3',
  'the-witcher-3': 'The Witcher 3: Wild Hunt',
  'assassins-creed-shadows': 'Assassin\'s Creed Shadows',
};

const steamArtwork: Record<string, string> = {
  'efootball': 'https://cdn.cloudflare.steamstatic.com/steam/apps/1665460/header.jpg',
  'stumble-guys': 'https://cdn.cloudflare.steamstatic.com/steam/apps/1677740/header.jpg',
  'counter-strike-2': 'https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg',
  'grand-theft-auto-v': 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg',
  'pubg-battlegrounds': 'https://cdn.cloudflare.steamstatic.com/steam/apps/578080/header.jpg',
  'among-us': 'https://cdn.cloudflare.steamstatic.com/steam/apps/945360/header.jpg',
  'apex-legends': 'https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg',
  'rocket-league': 'https://cdn.cloudflare.steamstatic.com/steam/apps/252950/header.jpg',
  'dota-2': 'https://cdn.cloudflare.steamstatic.com/steam/apps/570/header.jpg',
  'marvel-rivals': 'https://cdn.cloudflare.steamstatic.com/steam/apps/2767030/header.jpg',
};

function normalizeTitle(value: string) {
  return value.toLocaleLowerCase('en').replace(/[^a-z0-9]+/g, ' ').trim();
}

async function fetchWikipediaBatch(titles: string[]): Promise<Map<string, string>> {
  if (!titles.length) return new Map();
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    redirects: '1',
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '640',
    titles: titles.join('|'),
  });
  try {
    const response = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`, {
      headers: { 'Api-User-Agent': 'VORTEXMarketplace/1.0 (game catalogue artwork)' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return new Map();
    const payload = await response.json() as WikipediaResponse;
    const result = new Map<string, string>();
    const canonicalTitles = new Map<string, string>();

    for (const item of [
      ...(payload.query?.normalized ?? []),
      ...(payload.query?.redirects ?? []),
    ]) {
      canonicalTitles.set(item.from, item.to);
    }

    for (const page of payload.query?.pages ?? []) {
      if (page.title && page.thumbnail?.source) {
        result.set(normalizeTitle(page.title), page.thumbnail.source);
      }
    }

    // MediaWiki may normalize a requested title and then redirect it to a
    // differently named article. Keep the requested title mapped to the
    // canonical page image so valid artwork is not lost on redirects.
    for (const requestedTitle of titles) {
      let canonicalTitle = requestedTitle;
      for (let depth = 0; depth < 8; depth += 1) {
        const nextTitle = canonicalTitles.get(canonicalTitle);
        if (!nextTitle || nextTitle === canonicalTitle) break;
        canonicalTitle = nextTitle;
      }

      const image = result.get(normalizeTitle(canonicalTitle));
      if (image) result.set(normalizeTitle(requestedTitle), image);
    }

    return result;
  } catch {
    return new Map();
  }
}

export async function attachGameArtwork(items: GameSeed[]): Promise<GameSeed[]> {
  const titles = items.map((game) => titleAliases[game.slug] ?? game.name);
  const uniqueTitles = [...new Set(titles)];
  const chunks: string[][] = [];
  for (let index = 0; index < uniqueTitles.length; index += 45) {
    chunks.push(uniqueTitles.slice(index, index + 45));
  }
  const batches = await Promise.all(chunks.map(fetchWikipediaBatch));
  const artwork = new Map<string, string>();
  for (const batch of batches) {
    for (const [title, url] of batch) artwork.set(title, url);
  }

  return items.map((game) => {
    const lookupTitle = titleAliases[game.slug] ?? game.name;
    const wikipediaImage = artwork.get(normalizeTitle(lookupTitle));
    return { ...game, imageUrl: wikipediaImage ?? steamArtwork[game.slug] ?? game.imageUrl ?? '' };
  });
}
