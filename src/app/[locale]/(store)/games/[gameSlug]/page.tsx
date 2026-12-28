import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Layers3, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { games, popularGameSlugs, type GameSeed } from '@/lib/mock-data';
import { attachGameArtwork } from '@/lib/game-artwork';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type CategoryRow = { id: string; slug: string; name: string };
type ListingRow = {
  id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  listing_type: string;
  category_id: string;
};

function formatPrice(value: number, currency: string, locale: 'ar' | 'en') {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

function ErrorPanel({ title, description, href, ar }: { title: string; description: string; href: string; ar: boolean }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
      <section role="alert" className="vortex-card w-full p-8 text-center">
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-vortex-muted">{description}</p>
        <Link href={href} className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">
          {ar ? 'العودة للألعاب' : 'Back to games'}
        </Link>
      </section>
    </main>
  );
}

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ locale: string; gameSlug: string }>;
}) {
  const { locale, gameSlug } = await params;
  const lang = locale === 'ar' ? 'ar' : 'en';
  const ar = lang === 'ar';
  if (!popularGameSlugs.includes(gameSlug as (typeof popularGameSlugs)[number])) notFound();

  if (!isSupabaseConfigured()) {
    return (
      <ErrorPanel
        ar={ar}
        href="/games"
        title={ar ? 'السوق غير متاح حالياً' : 'Marketplace unavailable'}
        description={ar ? 'قاعدة بيانات الألعاب غير متصلة حالياً.' : 'The game catalogue database is not connected.'}
      />
    );
  }

  const supabase = await createClient();
  const { data: gameRow, error: gameError } = await supabase
    .from('games')
    .select('id, slug, name')
    .eq('slug', gameSlug)
    .eq('is_active', true)
    .maybeSingle();

  if (gameError) {
    console.error('[game.detail] game query failed', { code: gameError.code });
    return (
      <ErrorPanel
        ar={ar}
        href="/games"
        title={ar ? 'تعذر تحميل اللعبة' : 'Unable to load this game'}
        description={ar ? 'حدثت مشكلة أثناء الاتصال بقاعدة البيانات. حاول مرة أخرى لاحقاً.' : 'A database error prevented this game from loading. Please try again later.'}
      />
    );
  }
  if (!gameRow) notFound();

  const [
    { data: categoryRows, error: categoryError },
    { data: listingRows, error: listingError },
  ] = await Promise.all([
    supabase
      .from('categories')
      .select('id, slug, name')
      .eq('game_id', gameRow.id)
      .eq('is_active', true)
      .order('name', { ascending: true }),
    supabase
      .from('listings')
      .select('id, title, description, price_minor, currency, listing_type, category_id, categories!inner(is_active)')
      .eq('game_id', gameRow.id)
      .eq('status', 'ACTIVE')
      .eq('categories.is_active', true)
      .order('created_at', { ascending: false })
      .limit(48),
  ]);

  if (listingError) {
    console.error('[game.detail] listings query failed', { code: listingError.code });
  }
  if (categoryError || listingError) {
    return (
      <ErrorPanel
        ar={ar}
        href="/games"
        title={ar ? 'تعذر تحميل محتوى اللعبة' : 'Unable to load game content'}
        description={ar ? 'تعذر تحميل التصنيفات أو العروض. بيانات السوق لم تُعرض كأنها فارغة.' : 'Categories or listings could not be loaded. The page is not treating a database failure as an empty catalogue.'}
      />
    );
  }

  const categoryList = (categoryRows ?? []) as CategoryRow[];
  const listings = (listingRows ?? []) as ListingRow[];
  const categoryCounts = new Map<string, number>();
  for (const listing of listings) {
    categoryCounts.set(listing.category_id, (categoryCounts.get(listing.category_id) ?? 0) + 1);
  }

  const seed: GameSeed = {
    id: gameRow.id,
    slug: gameRow.slug,
    name: gameRow.name,
    imageUrl: games.find((item) => item.slug === gameRow.slug)?.imageUrl ?? '',
  };
  const [game] = await attachGameArtwork([seed]);

  const categoryNames = new Map(categoryList.map((category) => [category.id, category.name]));
  const listingTypeLabel = (type: string) => {
    if (type === 'GAME_TOPUP') return ar ? 'شحن ألعاب' : 'Game top-up';
    if (type === 'DIGITAL_ITEM') return ar ? 'عنصر رقمي' : 'Digital item';
    return ar ? 'خدمة ألعاب' : 'Gaming service';
  };

  return (
    <main className="min-h-[70vh]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-white/[0.06] bg-vortex-black">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dots opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <Link
            href="/games"
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-vortex-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {ar ? 'كل الألعاب' : 'All games'}
          </Link>

          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-vortex-red" aria-hidden="true" />
                <p className="tech-label text-vortex-red">VORTEX / {ar ? 'مركز اللعبة' : 'GAME HUB'}</p>
              </div>
              <h1 className="vortex-section-title mt-4 text-4xl font-black text-white md:text-6xl">{game.name}</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">
                {ar
                  ? 'استكشف تصنيفات اللعبة والعروض المنشورة من البائعين. الأسعار المعروضة يحددها البائعون.'
                  : "Explore this game's categories and seller-published offers. Sellers set the displayed prices."}
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs text-vortex-muted">
                <span className="rounded-full border border-white/10 px-3 py-1.5">
                  {ar ? \`\${categoryList.length} تصنيفات\` : \`\${categoryList.length} categories\`}
                </span>
                <span className="rounded-full border border-vortex-red/25 bg-vortex-red/[0.07] px-3 py-1.5 text-vortex-red">
                  {ar ? \`\${listings.length} عروض منشورة\` : \`\${listings.length} published offers\`}
                </span>
              </div>
            </div>

            {game.imageUrl ? (
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-vortex-black-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={game.imageUrl}
                  alt={game.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 md:py-16 lg:px-8">
        {/* Categories */}
        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="tech-label text-vortex-red">{ar ? 'تصفح حسب النوع' : 'BROWSE BY TYPE'}</p>
              <h2 className="mt-3 text-xl font-bold text-white">{ar ? 'تصنيفات اللعبة' : 'Game categories'}</h2>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-vortex-muted">{categoryList.length}</span>
          </div>

          {categoryList.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {categoryList.map((category, index) => (
                <Link
                  key={category.id}
                  href={\`/games/\${game.slug}/\${category.slug}\`}
                  className="vortex-card group flex flex-col p-5 transition-colors hover:border-vortex-red/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-vortex-red/25 bg-vortex-red/10 text-vortex-red">
                      <Layers3 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-display text-xs font-bold text-white/25">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-6 text-sm font-bold text-white transition-colors group-hover:text-vortex-red">{category.name}</h3>
                  <p className="mt-2 text-xs text-vortex-muted">
                    {ar
                      ? \`\${categoryCounts.get(category.id) ?? 0} عروض منشورة\`
                      : \`\${categoryCounts.get(category.id) ?? 0} published offers\`}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold text-vortex-red">
                    {ar ? 'استكشف' : 'Explore'} <ArrowUpRight className="h-3 w-3 rtl:rotate-180" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="vortex-card px-6 py-10 text-center text-sm text-vortex-muted">
              {ar ? 'لا توجد تصنيفات نشطة لهذه اللعبة حالياً.' : 'There are no active categories for this game yet.'}
            </div>
          )}
        </section>

        {/* Listings */}
        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="tech-label text-vortex-red">{ar ? 'عروض البائعين' : 'SELLER LISTINGS'}</p>
              <h2 className="mt-3 text-xl font-bold text-white">{ar ? 'العروض المتاحة' : 'Available offers'}</h2>
              <p className="mt-2 text-xs text-vortex-muted">
                {ar ? 'الأسعار بالجنيه المصري ويحددها كل بائع.' : 'Prices are in EGP and are set by each seller.'}
              </p>
            </div>
            <ShieldCheck className="hidden h-5 w-5 shrink-0 text-vortex-red sm:block" aria-hidden="true" />
          </div>

          {listings.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <Link
                  key={listing.id}
                  href={\`/products/\${listing.id}\`}
                  className="vortex-card group flex flex-col p-5 transition-colors hover:border-vortex-red/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-vortex-red/25 bg-vortex-red/[0.07] px-2.5 py-1 text-[10px] font-semibold text-vortex-red">
                      {listingTypeLabel(listing.listing_type)}
                    </span>
                    <span className="truncate text-[11px] text-vortex-muted">
                      {categoryNames.get(listing.category_id) ?? (ar ? 'اللعبة' : 'Game')}
                    </span>
                  </div>
                  <h3 className="mt-5 line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-vortex-red">
                    {listing.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-vortex-muted">{listing.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                    <span className="text-sm font-black text-white">{formatPrice(listing.price_minor, listing.currency, lang)}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-vortex-red">
                      {ar ? 'التفاصيل' : 'Details'} <ArrowUpRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="vortex-card flex flex-col items-center px-6 py-12 text-center">
              <p className="text-sm font-semibold text-white">
                {ar ? 'لا توجد عروض منشورة لهذه اللعبة حتى الآن' : 'No published offers for this game yet'}
              </p>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-vortex-muted">
                {ar
                  ? 'ستظهر عروض البائعين بعد مراجعتها واعتماد نشرها. لن نعرض أسعاراً أو منتجات تجريبية.'
                  : 'Seller offers will appear after review and approval. No sample products or prices are shown.'}
              </p>
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
          <p className="max-w-xl text-xs leading-6 text-vortex-muted">
            {ar
              ? 'يتم عرض العروض النشطة فقط، وتظل الأسعار كما حددها البائع وقت العرض.'
              : 'Only active listings are shown; each price is the one set by its seller.'}
          </p>
          <Link
            href="/games"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white transition-colors hover:text-vortex-red"
          >
            {ar ? 'العودة إلى دليل الألعاب' : 'Back to games'} <ArrowUpRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </main>
  );
}