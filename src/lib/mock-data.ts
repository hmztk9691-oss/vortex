export type GameSeed = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  productCount: number;
  trending?: boolean;
};

export const games: GameSeed[] = [
  {
    id: '1',
    slug: 'cs2',
    name: 'Counter-Strike 2',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg',
    productCount: 245,
    trending: true,
  },
  {
    id: '2',
    slug: 'dota-2',
    name: 'Dota 2',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/570/header.jpg',
    productCount: 189,
    trending: true,
  },
  {
    id: '3',
    slug: 'apex-legends',
    name: 'Apex Legends',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg',
    productCount: 312,
    trending: true,
  },
  {
    id: '4',
    slug: 'pubg',
    name: 'PUBG: Battlegrounds',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/578080/header.jpg',
    productCount: 156,
    trending: true,
  },
  {
    id: '5',
    slug: 'gta-v',
    name: 'Grand Theft Auto V',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg',
    productCount: 98,
  },
  {
    id: '6',
    slug: 'rust',
    name: 'Rust',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/252490/header.jpg',
    productCount: 134,
  },
  {
    id: '7',
    slug: 'rocket-league',
    name: 'Rocket League',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/252950/header.jpg',
    productCount: 201,
  },
  {
    id: '8',
    slug: 'rdr2',
    name: 'Red Dead Redemption 2',
    imageUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/header.jpg',
    productCount: 178,
  },
];
