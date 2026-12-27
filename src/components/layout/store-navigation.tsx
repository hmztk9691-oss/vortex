'use client';

import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import {
  Home, Store, Gamepad2, Grid2X2, BadgePercent, Users,
  ShoppingBag, Heart, LayoutDashboard, Headset, UserRound
} from 'lucide-react';

const groups = [
  {
    en: 'DISCOVER', ar: 'اكتشف',
    items: [
      { href: '/', en: 'Home', ar: 'الرئيسية', icon: Home },
      { href: '/marketplace', en: 'Marketplace', ar: 'السوق', icon: Store },
      { href: '/games', en: 'Games', ar: 'الألعاب', icon: Gamepad2 },
      { href: '/categories', en: 'Categories', ar: 'التصنيفات', icon: Grid2X2 },
      { href: '/offers', en: 'Offers', ar: 'العروض', icon: BadgePercent },
      { href: '/community', en: 'Community', ar: 'المجتمع', icon: Users },
    ],
  },
  {
    en: 'YOUR SPACE', ar: 'حسابك',
    items: [
      { href: '/dashboard', en: 'Dashboard', ar: 'لوحة التحكم', icon: LayoutDashboard },
      { href: '/orders', en: 'My orders', ar: 'طلباتي', icon: ShoppingBag },
      { href: '/wishlist', en: 'Saved items', ar: 'المحفوظات', icon: Heart },
      { href: '/profile', en: 'Profile', ar: 'الملف الشخصي', icon: UserRound },
      { href: '/help', en: 'Help center', ar: 'مركز المساعدة', icon: Headset },
    ],
  },
  {
    en: 'SELLER CENTER', ar: 'مركز البائع',
    items: [
      { href: '/seller/dashboard', en: 'Seller dashboard', ar: 'لوحة البائع', icon: Store },
      { href: '/seller/products', en: 'My listings', ar: 'منتجاتي', icon: Grid2X2 },
      { href: '/seller/orders', en: 'Seller orders', ar: 'طلبات البيع', icon: ShoppingBag },
      { href: '/seller/earnings', en: 'Earnings', ar: 'الأرباح', icon: BadgePercent },
      { href: '/seller/payouts', en: 'Payouts', ar: 'المستحقات', icon: UserRound },
    ],
  },
];

const mobileItems = [
  { href: '/', en: 'Home', ar: 'الرئيسية', icon: Home },
  { href: '/marketplace', en: 'Explore', ar: 'استكشف', icon: Store },
  { href: '/games', en: 'Games', ar: 'الألعاب', icon: Gamepad2 },
  { href: '/orders', en: 'Orders', ar: 'طلباتي', icon: ShoppingBag },
  { href: '/dashboard', en: 'Account', ar: 'حسابي', icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}

export function StoreNavigation() {
  const locale = useLocale();
  const pathname = usePathname();
  const isArabic = locale === 'ar';

  return (
    <>
      <aside className="fixed inset-y-16 start-0 z-40 hidden w-60 border-e border-white/[0.07] bg-vortex-black lg:block">
        <nav aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'} className="h-full overflow-y-auto px-3 py-6">
          {groups.map((group) => (
            <section key={group.en} className="mb-7">
              <h2 className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-vortex-muted">
                {isArabic ? group.ar : group.en}
              </h2>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 text-sm transition-colors ${active ? 'border-vortex-red/30 bg-vortex-red/15 text-white' : 'border-transparent text-vortex-muted hover:bg-white/[0.04] hover:text-white'}`}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        <span>{isArabic ? item.ar : item.en}</span>
                        {active && <span className="ms-auto h-1.5 w-1.5 rounded-full bg-vortex-red" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>
      </aside>

      <nav
        aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.09] bg-[#0A0A0A]/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {mobileItems.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition-colors ${active ? 'text-white' : 'text-vortex-muted'}`}
                >
                  <span className={`flex h-8 w-10 items-center justify-center rounded-xl ${active ? 'bg-vortex-red/20' : ''}`}>
                    <Icon className={`h-[19px] w-[19px] ${active ? 'text-vortex-red' : ''}`} />
                  </span>
                  <span>{isArabic ? item.ar : item.en}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
