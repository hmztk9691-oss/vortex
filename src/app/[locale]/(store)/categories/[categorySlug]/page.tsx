import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { ArrowLeft, ArrowUpRight, Gamepad2, Layers3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type Listing = {
  id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  listing_type: string;
  games: { name: string; slug: string } | null;
  categories: { name: string; slug: string } | null;
};

const labels = {
  en: {
    'digital-accounts': ['Digital accounts', 'Browse active account listings from marketplace sellers.'],
    'top-ups': ['Top-ups & gift cards', 'Browse active game currency and digital balance offers.'],
    'gaming-services': ['Gaming services', 'Browse active services with seller-defined fulfilment terms.'],
    items: ['Items & collectibles', 'Browse active in-game item and collectible listings.'],
  },
  ar: {
    'digital-accounts': ['الحسابات الرقمية', 'تصفح عروض الحسابات النشطة من بائعي السوق.'],
    'top-ups': ['الشحن وبطاقات الهدايا', 'تصفح عروض شحن الألعاب والأرصدة الرقمية النشطة.'],
    'gaming-services': ['خدمات الألعاب', 'تصفح الخدمات النشطة وشروط التنفيذ التي يحددها البائع.'],
    items: ['العناصر والمقتنيات', 'تصفح عروض العناصر والمقتنيات داخل الألعاب.'],
  },
} as const;

function price(value: number, currency: string, ar: boolean) {
  return new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export default async function CategoryListingsPage({
  params,
}: {
  params: Promise<{ locale: string; categorySlug: string }>;
}) {
  const { locale, categorySlug } = await params;
  const ar = locale === 'ar';
  const category = labels[ar ? 'ar' : 'en'][categorySlug as keyof typeof labels.en];
  if (!category) notFound();

  let listings: Listing[] = [];
  let failed = false;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('listings')
      .select('id, title, description, price_minor, currency, listing_type, games!inner(name, slug, is_active), categories!inner(name, slug, is_active)')
      .eq('status', 'ACTIVE')
      .eq('games.is_active', true)
      .eq('categories.is_active', true)
      .eq('categories.slug', categorySlug)
      .order('created_at', { ascending: false })
      .limit(48);

    if (error) {
      failed = true;
      console.error('[category.listings] query failed', { code: error.code });
    } else {
      listings = (data ?? []) as unknown as Listing[];
    }
  } else {
    failed = true;
  }

  return (
    <main className="min-h-[70vh]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-white/[0.06] bg-vortex-black">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dots opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <Link
            href="/categories"
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-vortex-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {ar ? 'كل التصنيفات' : 'All categories'}
          </Link>

          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-vortex-red" aria-hidden="true" />
            <p className="tech-label text-vortex-red">VORTEX / {ar ? 'نتائج التصنيف' : 'CATEGORY RESULTS'}</p>
          </div>
          <h1 className="vortex-section-title mt-4 text-4xl font-black text-white md:text-6xl">{category[0]}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{category[1]}</p>
        </div>
      </section>

      {/* Results */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-14 lg:px-8">
        {failed ? (
          <div role="alert" className="vortex-card p-8 text-center text-sm text-vortex-muted">
            {ar ? 'تعذر تحميل العروض حالياً.' : 'Listings could not be loaded right now.'}
          </div>
        ) : listings.length === 0 ? (
          <div className="vortex-card flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-vortex-red/25 bg-vortex-red/10">
              <Layers3 className="h-5 w-5 text-vortex-red" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-base font-bold text-white">
              {ar ? 'لا توجد عروض منشورة في هذا التصنيف' : 'No published listings in this category'}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-vortex-muted">
              {ar
                ? 'ستظهر العروض هنا بعد اعتمادها ونشرها من البائعين.'
                : 'Seller offers will appear here after review and publication.'}
            </p>
            <Link href="/games" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-vortex-red hover:text-white">
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              {ar ? 'استكشف الألعاب' : 'Explore games'}
              <ArrowUpRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <Link
                key={item.id}
                href={\`/products/\${item.id}\`}
                className="vortex-card group flex flex-col p-5 transition-colors hover:border-vortex-red/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate rounded-full border border-vortex-red/25 bg-vortex-red/[0.07] px-2.5 py-1 text-[10px] font-semibold text-vortex-red">
                    {item.games?.name}
                  </span>
                  <span className="truncate text-[10px] text-vortex-muted">{item.categories?.name}</span>
                </div>
                <h3 className="mt-5 line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-vortex-red">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-vortex-muted">{item.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <span className="text-sm font-black text-white">{price(item.price_minor, item.currency, ar)}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-vortex-red">
                    {ar ? 'التفاصيل' : 'Details'} <ArrowUpRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}