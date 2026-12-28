import { notFound } from 'next/navigation';
import { ArrowLeft, BadgeCheck, Gamepad2, Layers3, ShieldCheck, Star, UserRound } from 'lucide-react';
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

function ErrorPanel({ ar, title, description }: { ar: boolean; title: string; description: string }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
      <section role="alert" className="vortex-card w-full p-8 text-center">
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-vortex-muted">{description}</p>
        <Link href="/marketplace" className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">
          {ar ? 'العودة للسوق' : 'Back to marketplace'}
        </Link>
      </section>
    </main>
  );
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
      <ErrorPanel
        ar={ar}
        title={ar ? 'السوق غير متاح حالياً' : 'Marketplace unavailable'}
        description={ar ? 'قاعدة بيانات السوق غير متصلة حالياً.' : 'The marketplace database is not connected.'}
      />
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
      <ErrorPanel
        ar={ar}
        title={ar ? 'تعذر تحميل العرض' : 'Unable to load listing'}
        description={ar ? 'حدث خطأ أثناء تحميل بيانات العرض. حاول مرة أخرى لاحقاً.' : 'A database error prevented this listing from loading. Please try again later.'}
      />
    );
  }
  if (!listing) notFound();

  const row = listing as ListingRow;
  const [{ data: game, error: gameError }, { data: category, error: categoryError }] = await Promise.all([
    supabase.from('games').select('slug, name').eq('id', row.game_id).eq('is_active', true).maybeSingle(),
    supabase
      .from('categories')
      .select('slug, name')
      .eq('id', row.category_id)
      .eq('game_id', row.game_id)
      .eq('is_active', true)
      .maybeSingle(),
  ]);

  if (gameError || categoryError) {
    console.error('[product.detail] related record query failed', {
      gameCode: gameError?.code,
      categoryCode: categoryError?.code,
    });
    return (
      <ErrorPanel
        ar={ar}
        title={ar ? 'تعذر تحميل تفاصيل العرض' : 'Unable to load listing details'}
        description={ar ? 'تعذر تحميل بيانات اللعبة أو التصنيف المرتبط بالعرض.' : 'The related game or category data could not be loaded.'}
      />
    );
  }
  if (!game || !category) notFound();

  const [{ count: reviewCount, error: reviewCountError }, { data: recentReviews, error: reviewsError }] = await Promise.all([
    supabase
      .from('reviews')
      .select('id', { count: 'exact', head: true })
      .eq('seller_id', row.seller_id)
      .eq('is_published', true),
    supabase
      .from('reviews')
      .select('id, rating, body, created_at')
      .eq('seller_id', row.seller_id)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  if (reviewCountError || reviewsError) {
    console.error('[product.detail] seller reviews query failed', {
      countCode: reviewCountError?.code,
      reviewsCode: reviewsError?.code,
    });
  }

  const publishedReviewCount = reviewCountError ? null : (reviewCount ?? 0);
  const sellerReviewRows = reviewsError ? [] : (recentReviews ?? []);

  const { data: sellerProfile, error: sellerProfileError } = await supabase
    .from('seller_public_profiles')
    .select('display_name, avatar_url')
    .eq('seller_id', row.seller_id)
    .maybeSingle();

  if (sellerProfileError) {
    console.error('[product.detail] seller profile query failed', { code: sellerProfileError.code });
  }

  const typeLabel =
    row.listing_type === 'GAME_TOPUP'
      ? (ar ? 'شحن ألعاب' : 'Game top-up')
      : row.listing_type === 'DIGITAL_ITEM'
        ? (ar ? 'عنصر رقمي' : 'Digital item')
        : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh]">
      {/* Header */}
      <section className="relative isolate border-b border-white/[0.06] bg-vortex-black">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dots opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
          <nav aria-label={ar ? 'مسار الصفحة' : 'Breadcrumb'} className="mb-6 flex flex-wrap items-center gap-2 text-xs text-vortex-muted">
            <Link href="/games" className="transition-colors hover:text-white">{ar ? 'الألعاب' : 'Games'}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/games/${game.slug}`} className="transition-colors hover:text-white">{game.name}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/games/${game.slug}/${category.slug}`} className="transition-colors hover:text-white">{category.name}</Link>
          </nav>

          <Link
            href={`/games/${game.slug}/${category.slug}`}
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-vortex-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {ar ? 'العودة للعروض' : 'Back to listings'}
          </Link>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-vortex-red/30 bg-vortex-red/10 px-3 py-1.5 text-[11px] font-semibold text-vortex-red">
                  {typeLabel}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-vortex-muted">{game.name}</span>
                <span className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-vortex-muted">{category.name}</span>
              </div>
              <h1 className="vortex-section-title mt-5 max-w-3xl break-words text-3xl text-white md:text-5xl">
                {row.title}
              </h1>
              <a href="#buy" className="mt-4 flex items-center justify-between rounded-xl border border-vortex-border-strong px-4 py-3 lg:hidden">
                <span className="text-xl font-black text-vortex-yellow">{formatPrice(row.price_minor, row.currency, ar ? 'ar' : 'en')}</span>
                <span className="text-sm font-bold text-vortex-red">{ar ? 'تفاصيل الشراء' : 'Purchase details'}</span>
              </a>
              <p className="vortex-card mt-6 max-w-3xl whitespace-pre-line break-words p-5 text-sm leading-8 text-vortex-muted">{row.description}</p>
            </div>

            <aside id="buy" className="vortex-card scroll-mt-24 border-t-4 border-t-vortex-red p-6 lg:sticky lg:top-24">
              <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-vortex-red/25 bg-vortex-red/10 text-vortex-red">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-vortex-muted">{ar ? 'البائع' : 'SELLER'}</p>
                  <p className="mt-1 truncate text-sm font-bold text-white">
                    {sellerProfile?.display_name ?? (ar ? 'بائع معتمد' : 'Verified seller')}
                  </p>
                </div>
                <span className="ms-auto rounded-full border border-vortex-red/25 px-2 py-1 text-[10px] font-semibold text-vortex-red">
                  {ar ? 'معتمد' : 'Verified'}
                </span>
              </div>
              <p className="tech-label text-vortex-red">{ar ? 'سعر البائع' : 'SELLER PRICE'}</p>
              <p className="mt-3 text-4xl font-black text-vortex-yellow">{formatPrice(row.price_minor, row.currency, ar ? 'ar' : 'en')}</p>
              <p className="mt-3 text-xs leading-6 text-vortex-muted">
                {ar
                  ? 'السعر يحدده البائع ويُحفظ مع الطلب عند إنشائه.'
                  : 'The seller sets this price; it is snapshotted when an order is created.'}
              </p>

              <div className="my-6 border-t border-white/10" />

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-white">{ar ? 'عرض منشور ونشط' : 'Published active listing'}</p>
                    <p className="mt-1 text-[11px] leading-5 text-vortex-muted">
                      {ar
                        ? 'هذا العرض ظاهر بعد مراجعة واعتماد النشر.'
                        : 'This listing is visible after review and publication approval.'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-white">{ar ? 'بيانات واضحة' : 'Clear listing details'}</p>
                    <p className="mt-1 text-[11px] leading-5 text-vortex-muted">
                      {ar
                        ? 'راجع الوصف والتصنيف قبل إتمام أي تعامل.'
                        : 'Review the description and category before proceeding.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-vortex-red/25 bg-vortex-red/[0.05] p-4">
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

      {/* Facts */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="vortex-card flex items-center gap-4 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-vortex-red">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.15em] text-vortex-muted">{ar ? 'اللعبة' : 'GAME'}</p>
              <p className="mt-1 text-sm font-semibold text-white">{game.name}</p>
            </div>
          </div>
          <div className="vortex-card flex items-center gap-4 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-vortex-red">
              <Layers3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.15em] text-vortex-muted">{ar ? 'التصنيف' : 'CATEGORY'}</p>
              <p className="mt-1 text-sm font-semibold text-white">{category.name}</p>
            </div>
          </div>
          <div className="vortex-card flex items-center gap-4 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-vortex-red">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.15em] text-vortex-muted">{ar ? 'حالة العرض' : 'LISTING STATUS'}</p>
              <p className="mt-1 text-sm font-semibold text-white">{ar ? 'نشط' : 'Active'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Seller feedback */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="vortex-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-5 sm:px-6">
            <div>
              <p className="tech-label text-vortex-red">{ar ? 'آراء المشترين' : 'CUSTOMER FEEDBACK'}</p>
              <h2 className="mt-2 text-xl font-bold text-white">{ar ? 'تقييمات البائع' : 'Seller reviews'}</h2>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-vortex-muted">
              {publishedReviewCount === null
                ? (ar ? 'التقييمات غير متاحة' : 'Reviews unavailable')
                : ar
                  ? `${publishedReviewCount} تقييم`
                  : `${publishedReviewCount} reviews`}
            </span>
          </div>

          {sellerReviewRows.length > 0 ? (
            <div className="divide-y divide-white/[0.06]">
              {sellerReviewRows.map((review) => (
                <article key={review.id} className="px-5 py-5 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-vortex-red" aria-label={ar ? `التقييم ${review.rating} من 5` : `Rating: ${review.rating} out of 5`}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          className={`h-3.5 w-3.5 ${index < review.rating ? 'fill-current' : 'text-white/20'}`}
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ml-1 text-xs font-semibold text-white">{review.rating}/5</span>
                    </div>
                    <time dateTime={review.created_at} className="text-[11px] text-vortex-muted">
                      {new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-EG', { dateStyle: 'medium' }).format(new Date(review.created_at))}
                    </time>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-vortex-muted">{review.body}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="px-5 py-10 text-center sm:px-6">
              <p className="text-sm font-semibold text-white">
                {reviewsError
                  ? (ar ? 'تعذر تحميل التقييمات حالياً' : 'Reviews could not be loaded')
                  : (ar ? 'لا توجد تقييمات منشورة بعد' : 'No published reviews yet')}
              </p>
              <p className="mt-2 text-xs leading-6 text-vortex-muted">
                {ar
                  ? 'تظهر هنا تقييمات المشترين بعد إتمام الطلبات ومراجعة نشرها.'
                  : 'Buyer feedback appears here after completed orders and publication review.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}