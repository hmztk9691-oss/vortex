'use client';

import { useEffect } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[store.error-boundary]', { message: error.message, digest: error.digest });
  }, [error]);

  const locale = useLocale();
  const ar = locale === 'ar';

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center px-4 py-16">
      <section role="alert" className="vortex-card w-full p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-vortex-red/25 bg-vortex-red/10">
          <AlertTriangle className="h-6 w-6 text-vortex-red" />
        </div>
        <h1 className="mt-6 text-2xl font-black text-white">{ar ? 'حدث خطأ غير متوقع' : 'Something went wrong'}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-vortex-muted">{ar ? 'لم نتمكن من عرض هذه الصفحة. يمكنك إعادة المحاولة أو العودة للسوق.' : 'This page could not be displayed. You can retry or return to the marketplace.'}</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => reset()} className="vortex-button-primary inline-flex h-11 items-center justify-center gap-2 px-5 text-sm"><RefreshCw className="h-4 w-4" />{ar ? 'إعادة المحاولة' : 'Try again'}</button>
          <Link href="/" className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 px-5 text-sm text-white">{ar ? 'الرئيسية' : 'Home'}</Link>
        </div>
      </section>
    </main>
  );
}
