import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { mainNav } from '@/config/nav';
import { LocaleSwitcher } from './locale-switcher';
import { Search, ShoppingCart } from 'lucide-react';

export async function Header() {
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-vortex-black/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="h-6 w-1.5 bg-vortex-red" />
            <span className="font-display text-xl font-black tracking-wider text-white">
              VORTEX
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {mainNav.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="px-3 py-2 text-sm font-medium text-vortex-muted hover:text-white transition-colors"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={tc('search')}
              className="inline-flex items-center justify-center h-9 w-9 text-vortex-muted hover:text-white transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href="/cart"
              aria-label="Cart"
              className="inline-flex items-center justify-center h-9 w-9 text-vortex-muted hover:text-white transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
            </Link>

            <LocaleSwitcher />

            <Link
              href="/login"
              className="hidden md:inline-flex items-center h-9 px-3 text-sm font-medium text-vortex-muted hover:text-white transition-colors"
            >
              {t('login')}
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center h-9 px-4 text-sm font-bold text-white bg-vortex-red hover:bg-vortex-red-hover rounded-lg transition-colors"
            >
              {t('register')}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
