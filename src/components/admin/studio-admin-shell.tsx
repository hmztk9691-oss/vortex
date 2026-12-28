'use client';

import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import {
  Activity, AlertTriangle, BarChart3, CreditCard, FileText, Gamepad2,
  Headset, LayoutDashboard, Package, Percent, RotateCcw, ScrollText,
  Settings, ShieldCheck, ShoppingCart, Star, Store, Tags, Ticket, Users, Wallet,
} from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';

type Item = { key: string; href: string; icon: ComponentType<{ className?: string }> };
type Section = { group: string; items: Item[] };

const sections: Section[] = [
  { group: 'main', items: [
    { key: 'overview', href: '/admin/overview', icon: LayoutDashboard },
    { key: 'users', href: '/admin/users', icon: Users },
    { key: 'sellers', href: '/admin/sellers', icon: Store },
    { key: 'applications', href: '/admin/seller-applications', icon: FileText },
  ]},
  { group: 'marketplace', items: [
    { key: 'products', href: '/admin/products', icon: Package },
    { key: 'categories', href: '/admin/categories', icon: Tags },
    { key: 'games', href: '/admin/games', icon: Gamepad2 },
    { key: 'coupons', href: '/admin/coupons', icon: Ticket },
  ]},
  { group: 'transactions', items: [
    { key: 'orders', href: '/admin/orders', icon: ShoppingCart },
    { key: 'reviews', href: '/admin/reviews', icon: Star },
    { key: 'payments', href: '/admin/payments', icon: CreditCard },
    { key: 'refunds', href: '/admin/refunds', icon: RotateCcw },
    { key: 'disputes', href: '/admin/disputes', icon: AlertTriangle },
    { key: 'commissions', href: '/admin/commissions', icon: Percent },
    { key: 'payouts', href: '/admin/payouts', icon: Wallet },
  ]},
  { group: 'system', items: [
    { key: 'kyc', href: '/admin/kyc', icon: ShieldCheck },
    { key: 'support', href: '/admin/support', icon: Headset },
    { key: 'audit', href: '/admin/audit-logs', icon: ScrollText },
    { key: 'reports', href: '/admin/reports', icon: BarChart3 },
    { key: 'settings', href: '/admin/settings', icon: Settings },
  ]},
];

export function StudioAdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations('admin.nav');
  const locale = useLocale();
  const pathname = usePathname();
  const rtl = locale === 'ar';
  const groups: Record<string, string> = rtl
    ? { main: 'الرئيسية', marketplace: 'السوق', transactions: 'المعاملات', system: 'النظام' }
    : { main: 'Main', marketplace: 'Marketplace', transactions: 'Transactions', system: 'System' };

  return (
    <SidebarProvider
      style={{ '--sidebar-width': '17rem', '--sidebar-width-icon': '3.25rem' } as CSSProperties}
    >
      <Sidebar side={rtl ? 'right' : 'left'} variant="inset" collapsible="icon">
        <SidebarHeader className="px-4 py-4">
          <Link href="/admin/overview" className="flex items-center gap-3 rounded-lg px-2 py-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-black tracking-[0.18em]">VORTEX</span>
              <span className="block text-[10px] font-medium tracking-[0.16em] text-muted-foreground">CONTROL CENTER</span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent className="px-2">
          {sections.map((section) => (
            <SidebarGroup key={section.group} className="py-1">
              <SidebarGroupLabel className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {groups[section.group]}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href || pathname.startsWith(item.href + '/');
                    return (
                      <SidebarMenuItem key={item.key}>
                        <SidebarMenuButton
                          render={<Link href={item.href} aria-current={active ? 'page' : undefined} />}
                          isActive={active}
                          tooltip={t(item.key)}
                          className="h-10 rounded-lg px-3 data-[active]:bg-primary/12 data-[active]:text-primary"
                        >
                          <Icon className="size-4" />
                          <span>{t(item.key)}</span>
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
            <p className="text-xs font-semibold">VORTEX Operations</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Marketplace administration and platform monitoring.</p>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 overflow-x-clip bg-background">
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl md:px-6">
          <SidebarTrigger className="-ms-1" />
          <Separator orientation="vertical" className="h-5" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-wide">VORTEX / ADMINISTRATION</p>
          </div>
          <div className="ms-auto flex items-center gap-2">
            <span className="hidden rounded-full border border-border px-3 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground sm:inline-flex">SYSTEM CONTROL</span>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-6 xl:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
