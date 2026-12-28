'use client';

import type { CSSProperties } from 'react';
import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import {
  Home, Store, Gamepad2, ShoppingBag, Heart, LayoutDashboard,
  Headset, UserRound, Package, Tags, ChevronRight,
} from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider,
} from '@/components/ui/sidebar';

type StoreNavItem = { href: string; en: string; ar: string; icon: typeof Home };
type StoreNavGroup = { en: string; ar: string; items: StoreNavItem[] };

const groups: StoreNavGroup[] = [
  { en: 'DISCOVER', ar: 'اكتشف', items: [
    { href: '/', en: 'Home', ar: 'الرئيسية', icon: Home },
    { href: '/marketplace', en: 'Marketplace', ar: 'السوق', icon: Store },
    { href: '/games', en: 'Games', ar: 'الألعاب', icon: Gamepad2 },
    { href: '/categories', en: 'Categories', ar: 'التصنيفات', icon: Tags },
  ]},
  { en: 'YOUR ACCOUNT', ar: 'حسابك', items: [
    { href: '/dashboard', en: 'Overview', ar: 'نظرة عامة', icon: LayoutDashboard },
    { href: '/orders', en: 'My orders', ar: 'طلباتي', icon: ShoppingBag },
    { href: '/wishlist', en: 'Saved items', ar: 'المحفوظات', icon: Heart },
    { href: '/profile', en: 'Profile', ar: 'الملف الشخصي', icon: UserRound },
  ]},
  { en: 'SELLER CENTER', ar: 'مركز البائع', items: [
    { href: '/seller', en: 'Seller dashboard', ar: 'لوحة البائع', icon: Package },
    { href: '/become-seller', en: 'Become a seller', ar: 'ابدأ البيع', icon: Store },
  ]},
  { en: 'SUPPORT', ar: 'الدعم', items: [
    { href: '/help', en: 'Help center', ar: 'مركز المساعدة', icon: Headset },
  ]},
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

export function StoreSidebarProvider({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider style={{ '--sidebar-width': '17rem', '--sidebar-width-icon': '3.25rem' } as CSSProperties}>
      {children}
    </SidebarProvider>
  );
}

export function StoreNavigation() {
  const locale = useLocale();
  const pathname = usePathname();
  const isArabic = locale === 'ar';
  const rtl = isArabic;

  return (
    <>
      <Sidebar side={rtl ? 'right' : 'left'} variant="inset" collapsible="icon">
        <SidebarHeader className="px-4 py-4">
          <Link href="/" className="flex items-center gap-3 rounded-lg px-2 py-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Gamepad2 className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-black tracking-[0.18em]">VORTEX</span>
              <span className="block text-[10px] font-medium tracking-[0.16em] text-muted-foreground">
                {isArabic ? 'سوق الألعاب' : 'GAMING MARKETPLACE'}
              </span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent className="px-2">
          {groups.map((group) => (
            <SidebarGroup key={group.en} className="py-1">
              <SidebarGroupLabel className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {isArabic ? group.ar : group.en}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(pathname, item.href);
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          render={<Link href={item.href} aria-current={active ? 'page' : undefined} />}
                          isActive={active}
                          tooltip={isArabic ? item.ar : item.en}
                          className="h-10 rounded-lg px-3 data-[active]:bg-primary/12 data-[active]:text-primary"
                        >
                          <Icon className="size-4" />
                          <span>{isArabic ? item.ar : item.en}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border p-3">
          <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3">
            <p className="text-xs font-semibold">VORTEX</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              {isArabic ? 'اكتشف الألعاب والعروض والخدمات من البائعين.' : 'Discover games, offers, and services from sellers.'}
            </p>
          </div>
        </SidebarFooter>
      </Sidebar>

      <nav
        aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}
        className="vortex-mobile-nav fixed inset-x-0 bottom-0 z-50 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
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
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition-colors ${active ? 'text-white' : 'text-vortex-muted hover:text-vortex-white'}`}
                >
                  <span className={`flex h-8 w-10 items-center justify-center rounded-xl ${active ? 'bg-[#3B1924]' : 'bg-transparent'}`}>
                    <Icon className={`h-[19px] w-[19px] ${active ? 'text-[#FF6B85]' : ''}`} />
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
