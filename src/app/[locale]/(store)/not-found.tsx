import { Link } from '@/i18n/navigation';
import { getLocale } from 'next-intl/server';
import { ArrowLeft, SearchX } from 'lucide-react';

export default async function StoreNotFound() {
  const locale = await getLocale();
  const ar = locale === 'ar';
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center px-4 py-16">
      <section className="vortex-card w-full p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-vortex-red/25 bg-vortex-red/10">
          <SearchX className="h-6 w-6 text-vortex-red" />
        </div>
        <p className="tech-label mt-6 text-vortex-red">VORTEX / 404</p>
        <h1 className="mt-3 text-2xl font-black text-white sm:text-3xl">{ar ? 'الصفحة غير موجودة' : 'Page not found'}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-vortex-muted">{ar ? 'الرابط الذي فتحته غير صحيح أو أن الصفحة لم تعد متاحة.' : 'The link is invalid or the page is no longer available.'}</p>
        <Link href="/" className="vortex-button-primary mt-7 inline-flex h-11 items-center justify-center gap-2 px-5 text-sm">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {ar ? 'العودة للرئيسية' : 'Back to home'}
        </Link>
      </section>
    </main>
  );
}
