export type NavItem = {
  key: string;
  href: string;
  icon?: string;
};

export const mainNav: NavItem[] = [
  { key: 'home', href: '/' },
  { key: 'marketplace', href: '/marketplace' },
  { key: 'games', href: '/games' },
  { key: 'community', href: '/community' },
];

export const accountNav: NavItem[] = [
  { key: 'dashboard', href: '/dashboard' },
];

export const footerNav: { titleKey: string; items: NavItem[] }[] = [
  {
    titleKey: 'marketplace',
    items: [
      { key: 'games', href: '/games' },
      { key: 'categories', href: '/categories' },
      { key: 'offers', href: '/offers' },
      { key: 'becomeSeller', href: '/become-seller' },
    ],
  },
  {
    titleKey: 'company',
    items: [
      { key: 'about', href: '/about' },
      { key: 'contact', href: '/contact' },
    ],
  },
  {
    titleKey: 'legal',
    items: [
      { key: 'terms', href: '/terms' },
      { key: 'privacy', href: '/privacy' },
    ],
  },
];
