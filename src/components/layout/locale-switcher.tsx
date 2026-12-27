'use client';

import { useLocale } from 'next-intl';
import { useParams } from 'next/navigation';
import { Languages } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const otherLocale =
    routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  const languageLabel = otherLocale === 'en' ? 'الإنجليزية' : 'العربية';
  const ariaLabel = otherLocale === 'en' ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic';

  const onSwitch = () => {
    router.replace(
      // @ts-expect-error — next-intl expects dynamic params
      { pathname, params },
      { locale: otherLocale }
    );
  };

  return (
    <button
      type="button"
      onClick={onSwitch}
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1.5 h-9 px-2.5 text-vortex-muted hover:text-white transition-colors',
        className
      )}
    >
      <Languages className="h-4 w-4" />
      <span className="text-xs font-semibold uppercase tracking-wide">
        {languageLabel}
      </span>
    </button>
  );
}
