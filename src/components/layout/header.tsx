import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from './locale-switcher';
import { Search, ShoppingCart, UserRound, Store } from 'lucide-react';

export async function Header() {
  const locale = await getLocale();
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-vortex-black/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="h-6 w-1.5 bg-vortex-red" />
            <span className="brand-wordmark text-xl text-white">VORTEX</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link href="/search" aria-label={tc('search')} className="inline-flex h-9 w-9 items-center justify-center text-vortex-muted transition-colors hover:text-white">
              <Search className="h-4 w-4" />
            </Link>
            <Link href="/cart" aria-label={tc('cart')} className="inline-flex h-9 w-9 items-center justify-center text-vortex-muted transition-colors hover:text-white">
              <ShoppingCart className="h-4 w-4" />
            </Link>
            <LocaleSwitcher className="px-1.5 sm:px-2.5 [&>span]:hidden sm:[&>span]:inline" />
            <Link href="/login" aria-label={t('login')} className="inline-flex h-9 w-9 items-center justify-center text-vortex-muted transition-colors hover:text-white sm:w-auto sm:px-3">
              <UserRound className="h-4 w-4 sm:hidden" />
              <span className="hidden text-sm font-medium sm:inline">{t('login')}</span>
            </Link>
            <Link href="/become-seller" aria-label={locale === 'ar' ? 'ابدأ البيع' : 'Sell on VORTEX'} className="vortex-button-primary inline-flex h-9 w-9 items-center justify-center sm:w-auto sm:px-4">
              <Store className="h-4 w-4 sm:hidden" />
              <span className="hidden text-xs sm:inline sm:text-sm">{locale === 'ar' ? 'ابدأ البيع' : 'Sell on VORTEX'}</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
