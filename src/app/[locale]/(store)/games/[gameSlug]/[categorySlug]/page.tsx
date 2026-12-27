import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Layers3 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { popularGameSlugs } from '@/lib/mock-data';

type ListingRow = {
  id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  listing_type: string;
};

function priceLabel(value: number, currency: string, ar: boolean) {
  return new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export default async function GameCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; gameSlug: string; categorySlug: string }>;
}) {
  const { locale, gameSlug, categorySlug } = await params;
  const ar = locale === 'ar';
  if (!popularGameSlugs.includes(gameSlug as (typeof popularGameSlugs)[number])) notFound();
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'السوق غير متاح حالياً' : 'Marketplace unavailable'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'قاعدة بيانات الألعاب غير متصلة حالياً.' : 'The game catalogue database is not connected.'}</p>
          <Link href="/games" className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة للألعاب' : 'Back to games'}</Link>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: game, error: gameError } = await supabase
    .from('games')
    .select('id, slug, name')
    .eq('slug', gameSlug)
    .eq('is_active', true)
    .maybeSingle();
  if (gameError) {
    console.error('[game.category] game query failed', { code: gameError.code });
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'تعذر تحميل اللعبة' : 'Unable to load this game'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'حدث خطأ أثناء الاتصال بقاعدة البيانات. حاول مرة أخرى لاحقاً.' : 'A database error prevented the game from loading. Please try again later.'}</p>
          <Link href="/games" className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة للألعاب' : 'Back to games'}</Link>
        </section>
      </main>
    );
  }
  if (!game) notFound();

  const { data: category, error: categoryError } = await supabase
    .from('categories')
    .select('id, slug, name')
    .eq('game_id', game.id)
    .eq('slug', categorySlug)
    .eq('is_active', true)
    .maybeSingle();
  if (categoryError) {
    console.error('[game.category] category query failed', { code: categoryError.code });
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'تعذر تحميل التصنيف' : 'Unable to load this category'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'تعذر تحميل بيانات التصنيف حالياً.' : 'The category data could not be loaded right now.'}</p>
          <Link href={`/games/${game.slug}`} className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة إلى اللعبة' : 'Back to game'}</Link>
        </section>
      </main>
    );
  }
  if (!category) notFound();

  const { data, error } = await supabase
    .from('listings')
    .select('id, title, description, price_minor, currency, listing_type')
    .eq('game_id', game.id)
    .eq('category_id', category.id)
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false })
    .limit(48);

  if (error) {
    console.error('[game.category] listings query failed', { code: error.code });
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
        <section role="alert" className="vortex-card w-full p-8 text-center">
          <h1 className="text-xl font-bold text-white">{ar ? 'تعذر تحميل العروض' : 'Unable to load listings'}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{ar ? 'لم نتمكن من تحميل العروض لهذا التصنيف. لم نعرضه كأنه فارغ.' : 'Listings could not be loaded for this category. The error is not being presented as an empty result.'}</p>
          <Link href={`/games/${game.slug}`} className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">{ar ? 'العودة إلى اللعبة' : 'Back to game'}</Link>
        </section>
      </main>
    );
  }
  const listings = (data ?? []) as ListingRow[];

  const typeLabel = (type: string) => type === 'GAME_TOPUP'
    ? (ar ? 'شحن ألعاب' : 'Game top-up')
    : type === 'DIGITAL_ITEM'
      ? (ar ? 'عنصر رقمي' : 'Digital item')
      : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 md:py-12 lg:px-8">
          <Link href={`/games/${game.slug}`} className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-vortex-muted hover:text-white">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {ar ? 'العودة إلى اللعبة' : `Back to ${game.name}`}
          </Link>
          <p className="tech-label text-vortex-red">VORTEX / {ar ? 'تصنيف اللعبة' : 'GAME CATEGORY'}</p>
          <h1 className="vortex-section-title mt-4 text-3xl font-black text-white md:text-5xl">{category.name}</h1>
          <p className="mt-3 text-sm text-vortex-muted">{game.name}</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">
            {ar ? 'العروض المنشورة والنشطة فقط تظهر هنا. يحدد كل بائع سعر عرضه.' : 'Only active, published listings appear here. Each seller sets their own listing price.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-vortex-red/25 bg-vortex-red/10">
              <Layers3 className="h-5 w-5 text-vortex-red" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{ar ? 'العروض المتاحة' : 'Available listings'}</h2>
              <p className="mt-1 text-xs text-vortex-muted">{ar ? `${listings.length} عرض منشور` : `${listings.length} published listings`}</p>
            </div>
          </div>
        </div>

        {listings.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <Link key={listing.id} href={`/products/${listing.id}`} className="vortex-card group block p-4 transition-colors hover:border-vortex-red/40">
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-vortex-muted">{typeLabel(listing.listing_type)}</span>
                <h3 className="mt-4 line-clamp-2 text-sm font-bold text-white group-hover:text-vortex-red">{listing.title}</h3>
                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-vortex-muted">{listing.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                  <span className="text-sm font-bold text-white">{priceLabel(listing.price_minor, listing.currency, ar)}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-vortex-red">{ar ? 'التفاصيل' : 'Details'} <ArrowUpRight className="h-3.5 w-3.5" /></span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="vortex-card px-5 py-12 text-center">
            <p className="text-sm font-semibold text-white">{ar ? 'لا توجد عروض منشورة في هذا التصنيف حالياً' : 'No published listings in this category yet'}</p>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-vortex-muted">
              {ar ? 'ستظهر عروض البائعين بعد مراجعتها واعتمادها. لن نعرض منتجات أو أسعاراً تجريبية.' : 'Seller offers will appear after review and approval. No sample products or prices are shown.'}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
