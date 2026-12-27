export const siteConfig = {
  name: 'VORTEX',
  tagline: 'THE ULTIMATE GAMING MARKETPLACE',
  description:
    'VORTEX is a multi-vendor gaming marketplace and community for buying and selling digital gaming goods, top-ups, accounts, gift cards, and gaming services.',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  locale: { default: 'ar', supported: ['ar', 'en'] as const },
  currency: { code: 'EGP', symbol: 'ج.م', locale: 'ar-EG' },
  contact: {
    email: 'lil7vmzv@gmail.com',
    phone: '01114590575',
    instapayUrl: 'https://ipn.eg/S/hamzakamel777/instapay/72AinE',
  },
  social: { twitter: '', instagram: '', youtube: '', discord: '' },
  links: { terms: '/terms', privacy: '/privacy', about: '/about', contact: '/contact' },
} as const;

export type SiteConfig = typeof siteConfig;