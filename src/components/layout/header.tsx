import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from './locale-switcher';
import { Search, ShoppingCart } from 'lucide-react';

export async function Header() {
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-vortex-black/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="h-6 w-1.5 bg-vortex-red" />
            <span className="font-display text-xl font-black tracking-wider text-white">
              VORTEX
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href="/search"
              aria-label={tc('search')}
              className="inline-flex h-9 w-9 items-center justify-center text-vortex-muted transition-colors hover:text-white"
            >
              <Search className="h-4 w-4" />
            </Link>
            <Link
              href="/cart"
              aria-label="Cart"
              className="inline-flex h-9 w-9 items-center justify-center text-vortex-muted transition-colors hover:text-white"
            >
              <ShoppingCart className="h-4 w-4" />
            </Link>
            <LocaleSwitcher />
            <Link
              href="/login"
              className="hidden h-9 items-center px-3 text-sm font-medium text-vortex-muted transition-colors hover:text-white md:inline-flex"
            >
              {t('login')}
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center rounded-lg bg-vortex-red px-4 text-sm font-bold text-white transition-colors hover:bg-vortex-red-hover"
            >
              {t('register')}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
