import { notFound } from 'next/navigation';
import { ArrowLeft, BadgeCheck, Gamepad2, Layers3, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type ListingRow = {
  id: string;
  game_id: string;
  category_id: string;
  seller_id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  listing_type: string;
  status: string;
  created_at: string;
};

function formatPrice(value: number, currency: string, locale: 'ar' | 'en') {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; listingId: string }>;
}) {
  const { locale, listingId } = await params;
  const ar = locale === 'ar';
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'السوق غير متاح حالياً' : 'Marketplace unavailable'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'قاعدة بيانات السوق غير متصلة حالياً.' : 'The marketplace database is not connected.'}</p>
          <Link href="/marketplace" className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة للسوق' : 'Back to marketplace'}</Link>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: listing, error } = await supabase
    .from('listings')
    .select('id, game_id, category_id, seller_id, title, description, price_minor, currency, listing_type, status, created_at')
    .eq('id', listingId)
    .eq('status', 'ACTIVE')
    .maybeSingle();

  if (error) {
    console.error('[product.detail] listing query failed', { code: error.code });
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'تعذر تحميل العرض' : 'Unable to load listing'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'حدث خطأ أثناء تحميل بيانات العرض. حاول مرة أخرى لاحقاً.' : 'A database error prevented this listing from loading. Please try again later.'}</p>
          <Link href="/marketplace" className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة للسوق' : 'Back to marketplace'}</Link>
        </section>
      </main>
    );
  }
  if (!listing) notFound();

  const row = listing as ListingRow;
  const [{ data: game, error: gameError }, { data: category, error: categoryError }] = await Promise.all([
    supabase.from('games').select('slug, name').eq('id', row.game_id).eq('is_active', true).maybeSingle(),
    supabase.from('categories').select('slug, name').eq('id', row.category_id).eq('game_id', row.game_id).eq('is_active', true).maybeSingle(),
  ]);

  if (gameError || categoryError) {
    console.error('[product.detail] related record query failed', { gameCode: gameError?.code, categoryCode: categoryError?.code });
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'تعذر تحميل تفاصيل العرض' : 'Unable to load listing details'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'تعذر تحميل بيانات اللعبة أو التصنيف المرتبط بالعرض.' : 'The related game or category data could not be loaded.'}</p>
          <Link href="/marketplace" className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة للسوق' : 'Back to marketplace'}</Link>
        </section>
      </main>
    );
  }
  if (!game || !category) notFound();

  const typeLabel = row.listing_type === 'GAME_TOPUP'
    ? (ar ? 'شحن ألعاب' : 'Game top-up')
    : row.listing_type === 'DIGITAL_ITEM'
      ? (ar ? 'عنصر رقمي' : 'Digital item')
      : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <nav aria-label={ar ? 'مسار الصفحة' : 'Breadcrumb'} className="mb-7 flex flex-wrap items-center gap-2 text-xs text-vortex-muted">
            <Link href="/games" className="hover:text-white">{ar ? 'الألعاب' : 'Games'}</Link>
            <span>/</span>
            <Link href={`/games/${game.slug}`} className="hover:text-white">{game.name}</Link>
            <span>/</span>
            <Link href={`/games/${game.slug}/${category.slug}`} className="hover:text-white">{category.name}</Link>
          </nav>
          <Link href={`/games/${game.slug}/${category.slug}`} className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-vortex-muted hover:text-white">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {ar ? 'العودة للعروض' : 'Back to listings'}
          </Link>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-vortex-red/30 bg-vortex-red/10 px-3 py-1.5 text-[11px] font-semibold text-vortex-red">{typeLabel}</span>
                <span className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-vortex-muted">{game.name}</span>
                <span className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-vortex-muted">{category.name}</span>
              </div>
              <h1 className="vortex-section-title mt-5 max-w-3xl text-3xl font-black text-white md:text-5xl">{row.title}</h1>
              <p className="mt-6 whitespace-pre-line text-sm leading-8 text-vortex-muted">{row.description}</p>
            </div>

            <aside className="vortex-card h-fit p-5 sm:p-6">
              <p className="tech-label text-vortex-red">{ar ? 'سعر البائع' : 'SELLER PRICE'}</p>
              <p className="mt-3 text-3xl font-black text-white">{formatPrice(row.price_minor, row.currency, ar ? 'ar' : 'en')}</p>
              <p className="mt-2 text-xs leading-6 text-vortex-muted">
                {ar ? 'السعر يحدده البائع ويُحفظ مع الطلب عند إنشائه.' : 'The seller sets this price; it is snapshotted when an order is created.'}
              </p>
              <div className="my-5 border-t border-white/10" />
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red" />
                  <div>
                    <p className="text-xs font-semibold text-white">{ar ? 'عرض منشور ونشط' : 'Published active listing'}</p>
                    <p className="mt-1 text-[11px] leading-5 text-vortex-muted">{ar ? 'هذا العرض ظاهر بعد مراجعة واعتماد النشر.' : 'This listing is visible after review and publication approval.'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red" />
                  <div>
                    <p className="text-xs font-semibold text-white">{ar ? 'بيانات واضحة' : 'Clear listing details'}</p>
                    <p className="mt-1 text-[11px] leading-5 text-vortex-muted">{ar ? 'راجع الوصف والتصنيف قبل إتمام أي تعامل.' : 'Review the description and category before proceeding.'}</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <p className="text-xs font-semibold text-white">{ar ? 'إتمام الطلب' : 'Order placement'}</p>
                <p className="mt-2 text-xs leading-6 text-vortex-muted">
                  {ar
                    ? 'إتمام الطلب والدفع غير متاحين في هذه المرحلة. لن يتم تحصيل أي مبلغ من هذه الصفحة.'
                    : 'Order placement and payment are not enabled at this stage. This page will not collect a payment.'}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="vortex-card flex items-center gap-3 p-4">
            <Gamepad2 className="h-5 w-5 text-vortex-red" />
            <div><p className="text-[10px] text-vortex-muted">{ar ? 'اللعبة' : 'GAME'}</p><p className="mt-1 text-sm font-semibold text-white">{game.name}</p></div>
          </div>
          <div className="vortex-card flex items-center gap-3 p-4">
            <Layers3 className="h-5 w-5 text-vortex-red" />
            <div><p className="text-[10px] text-vortex-muted">{ar ? 'التصنيف' : 'CATEGORY'}</p><p className="mt-1 text-sm font-semibold text-white">{category.name}</p></div>
          </div>
          <div className="vortex-card flex items-center gap-3 p-4">
            <ShieldCheck className="h-5 w-5 text-vortex-red" />
            <div><p className="text-[10px] text-vortex-muted">{ar ? 'حالة العرض' : 'LISTING STATUS'}</p><p className="mt-1 text-sm font-semibold text-white">{ar ? 'نشط' : 'Active'}</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}
