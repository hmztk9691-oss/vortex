import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from './locale-switcher';
import { Search, ShoppingCart, UserRound, Store } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
export async function Header() {
  const locale = await getLocale();
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');
  return (
    <header className="vortex-topbar sticky top-0 z-50 border-b">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-8">
        <div className="flex h-[60px] items-center justify-between gap-2 sm:h-16 sm:gap-4">
          <div className="flex min-w-0 shrink-0 items-center gap-2.5">
            <SidebarTrigger className="lg:hidden" />
            <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
            <span className="h-6 w-1 rounded-full bg-vortex-red sm:h-7 sm:w-1.5" />
            <span className="brand-wordmark text-lg text-white sm:text-xl">VORTEX</span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link href="/search" aria-label={tc('search')} className="vortex-topbar-action"><Search className="h-[18px] w-[18px]" /></Link>
            <Link href="/cart" aria-label={tc('cart')} className="vortex-topbar-action"><ShoppingCart className="h-[18px] w-[18px]" /></Link>
            <span className="mx-0.5 hidden h-6 w-px bg-white/10 sm:block" />
            <LocaleSwitcher className="vortex-topbar-language [&>span]:hidden sm:[&>span]:inline" />
            <Link href="/login" aria-label={t('login')} className="vortex-topbar-action sm:w-auto sm:px-3">
              <UserRound className="h-[18px] w-[18px] sm:hidden" />
              <span className="hidden text-sm font-semibold sm:inline">{t('login')}</span>
            </Link>
            <Link href="/become-seller" aria-label={locale === 'ar' ? 'ابدأ البيع' : 'Sell on VORTEX'} className="vortex-button-primary !min-h-9 !rounded-lg !px-3 !text-xs sm:!px-4 sm:!text-sm">
              <Store className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">{locale === 'ar' ? 'ابدأ البيع' : 'Sell on VORTEX'}</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
