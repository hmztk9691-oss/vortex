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

function ErrorPanel({ ar, title, description, href, action }: { ar: boolean; title: string; description: string; href: string; action: string }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-16">
      <section role="alert" className="vortex-card w-full p-8 text-center">
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-vortex-muted">{description}</p>
        <Link href={href} className="vortex-button-primary mt-6 inline-flex h-11 items-center justify-center px-5 text-sm">
          {action}
        </Link>
      </section>
    </main>
  );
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
      <ErrorPanel
        ar={ar}
        href="/games"
        action={ar ? 'العودة للألعاب' : 'Back to games'}
        title={ar ? 'السوق غير متاح حالياً' : 'Marketplace unavailable'}
        description={ar ? 'قاعدة بيانات الألعاب غير متصلة حالياً.' : 'The game catalogue database is not connected.'}
      />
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
      <ErrorPanel
        ar={ar}
        href="/games"
        action={ar ? 'العودة للألعاب' : 'Back to games'}
        title={ar ? 'تعذر تحميل اللعبة' : 'Unable to load this game'}
        description={ar ? 'حدث خطأ أثناء الاتصال بقاعدة البيانات. حاول مرة أخرى لاحقاً.' : 'A database error prevented the game from loading. Please try again later.'}
      />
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
      <ErrorPanel
        ar={ar}
        href={\`/games/\${game.slug}\`}
        action={ar ? 'العودة إلى اللعبة' : 'Back to game'}
        title={ar ? 'تعذر تحميل التصنيف' : 'Unable to load this category'}
        description={ar ? 'تعذر تحميل بيانات التصنيف حالياً.' : 'The category data could not be loaded right now.'}
      />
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
      <ErrorPanel
        ar={ar}
        href={\`/games/\${game.slug}\`}
        action={ar ? 'العودة إلى اللعبة' : 'Back to game'}
        title={ar ? 'تعذر تحميل العروض' : 'Unable to load listings'}
        description={ar ? 'لم نتمكن من تحميل العروض لهذا التصنيف. لم نعرضه كأنه فارغ.' : 'Listings could not be loaded for this category. The error is not being presented as an empty result.'}
      />
    );
  }
  const listings = (data ?? []) as ListingRow[];

  const typeLabel = (type: string) =>
    type === 'GAME_TOPUP'
      ? (ar ? 'شحن ألعاب' : 'Game top-up')
      : type === 'DIGITAL_ITEM'
        ? (ar ? 'عنصر رقمي' : 'Digital item')
        : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-white/[0.06] bg-vortex-black">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dots opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <Link
            href={\`/games/\${game.slug}\`}
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-vortex-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {ar ? 'العودة إلى اللعبة' : \`Back to \${game.name}\`}
          </Link>

          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-vortex-red" aria-hidden="true" />
            <p className="tech-label text-vortex-red">VORTEX / {ar ? 'تصنيف اللعبة' : 'GAME CATEGORY'}</p>
          </div>
          <h1 className="vortex-section-title mt-4 text-4xl font-black text-white md:text-6xl">{category.name}</h1>
          <p className="mt-3 text-sm font-semibold text-vortex-red">{game.name}</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">
            {ar
              ? 'العروض المنشورة والنشطة فقط تظهر هنا. يحدد كل بائع سعر عرضه.'
              : 'Only active, published listings appear here. Each seller sets their own listing price.'}
          </p>
        </div>
      </section>

      {/* Listings */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-14 lg:px-8">
        <div className="mb-8 flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-vortex-red/25 bg-vortex-red/10">
            <Layers3 className="h-5 w-5 text-vortex-red" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-white">{ar ? 'العروض المتاحة' : 'Available listings'}</h2>
            <p className="mt-1 text-xs text-vortex-muted">
              {ar ? \`\${listings.length} عرض منشور\` : \`\${listings.length} published listings\`}
            </p>
          </div>
        </div>

        {listings.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <Link
                key={listing.id}
                href={\`/products/\${listing.id}\`}
                className="vortex-card group flex flex-col p-5 transition-colors hover:border-vortex-red/40"
              >
                <span className="w-fit rounded-full border border-vortex-red/25 bg-vortex-red/[0.07] px-2.5 py-1 text-[10px] font-semibold text-vortex-red">
                  {typeLabel(listing.listing_type)}
                </span>
                <h3 className="mt-5 line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-vortex-red">
                  {listing.title}
                </h3>
                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-vortex-muted">{listing.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <span className="text-sm font-black text-white">{priceLabel(listing.price_minor, listing.currency, ar)}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-vortex-red">
                    {ar ? 'التفاصيل' : 'Details'} <ArrowUpRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="vortex-card flex flex-col items-center px-6 py-14 text-center">
            <p className="text-sm font-semibold text-white">
              {ar ? 'لا توجد عروض منشورة في هذا التصنيف حالياً' : 'No published listings in this category yet'}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-vortex-muted">
              {ar
                ? 'ستظهر عروض البائعين بعد مراجعتها واعتمادها. لن نعرض منتجات أو أسعاراً تجريبية.'
                : 'Seller offers will appear after review and approval. No sample products or prices are shown.'}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}