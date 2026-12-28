'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard, Users, Store, FileText, Package, Tags,
  Gamepad2, ShoppingCart, CreditCard, RotateCcw, AlertTriangle, Star,
  Percent, Wallet, Ticket, ShieldCheck, Headset, ScrollText,
  BarChart3, Settings,
} from 'lucide-react';

type AdminNavItem = { key: string; href: string; icon: LucideIcon };
type AdminNavSection = { group: string; items: AdminNavItem[] };

const sections: AdminNavSection[] = [
  {
    group: 'main',
    items: [
      { key: 'overview', href: '/admin/overview', icon: LayoutDashboard },
      { key: 'users', href: '/admin/users', icon: Users },
      { key: 'sellers', href: '/admin/sellers', icon: Store },
      { key: 'applications', href: '/admin/seller-applications', icon: FileText },
    ],
  },
  {
    group: 'marketplace',
    items: [
      { key: 'products', href: '/admin/products', icon: Package },
      { key: 'categories', href: '/admin/categories', icon: Tags },
      { key: 'games', href: '/admin/games', icon: Gamepad2 },
      { key: 'coupons', href: '/admin/coupons', icon: Ticket },
    ],
  },
  {
    group: 'transactions',
    items: [
      { key: 'orders', href: '/admin/orders', icon: ShoppingCart },
      { key: 'reviews', href: '/admin/reviews', icon: Star },
      { key: 'payments', href: '/admin/payments', icon: CreditCard },
      { key: 'refunds', href: '/admin/refunds', icon: RotateCcw },
      { key: 'disputes', href: '/admin/disputes', icon: AlertTriangle },
      { key: 'commissions', href: '/admin/commissions', icon: Percent },
      { key: 'payouts', href: '/admin/payouts', icon: Wallet },
    ],
  },
  {
    group: 'system',
    items: [
      { key: 'kyc', href: '/admin/kyc', icon: ShieldCheck },
      { key: 'support', href: '/admin/support', icon: Headset },
      { key: 'audit', href: '/admin/audit-logs', icon: ScrollText },
      { key: 'reports', href: '/admin/reports', icon: BarChart3 },
      { key: 'settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

export function AdminSidebar() {
  const t = useTranslations('admin.nav');
  const locale = useLocale();
  const ar = locale === 'ar';
  const pathname = usePathname();
  const groupLabels: Record<string, string> = ar
    ? { main: 'الرئيسية', marketplace: 'السوق', transactions: 'المعاملات', system: 'النظام' }
    : { main: 'Main', marketplace: 'Marketplace', transactions: 'Transactions', system: 'System' };

  return (
    <>
      <aside className="vortex-desktop-nav hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:top-16 border-e">
        <nav aria-label={ar ? "قائمة الإدارة" : "Administration menu"} className="flex-1 overflow-y-auto py-6 px-3">
          {sections.map((section) => (
            <div key={section.group} className="mb-6">
              <div className="px-3 mb-2">
                <span className="tech-label text-vortex-muted">{groupLabels[section.group]}</span>
              </div>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + '/');
                  const Icon = item.icon;
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                          active
                            ? 'bg-vortex-red/15 text-white border border-vortex-red/30'
                            : 'text-vortex-muted hover:text-white hover:bg-white/[0.03] border border-transparent'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{t(item.key)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <nav aria-label={ar ? "التنقل الإداري" : "Administration navigation"} className="vortex-mobile-nav fixed inset-x-0 bottom-0 z-50 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <ul className="mx-auto flex max-w-full snap-x snap-mandatory gap-1 overflow-x-auto">
          {sections.flatMap((section) => section.items).map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <li key={item.key} className="shrink-0 snap-start">
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-w-[4.5rem] flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[10px] transition-colors' , active ? 'border-vortex-red/30 bg-vortex-red/15 text-white' : 'border-transparent text-vortex-muted'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t(item.key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
