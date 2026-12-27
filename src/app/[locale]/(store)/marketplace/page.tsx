import { Link } from '@/i18n/navigation';
import { ArrowUpRight, Search, ShieldCheck, Store } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type Listing = {
  id: string; title: string; description: string; price_minor: number; currency: string; listing_type: string;
  games: { name: string; slug: string } | null;
  categories: { name: string; slug: string } | null;
};

const categories = {
  en: [
    ['Digital accounts', 'digital-accounts', 'Accounts and digital access listings.'],
    ['Top-ups & gift cards', 'top-ups', 'Game currency and digital balance.'],
    ['Gaming services', 'gaming-services', 'Player services and fulfilment.'],
    ['Items & collectibles', 'items', 'In-game items and collectibles.'],
  ],
  ar: [
    ['الحسابات الرقمية', 'digital-accounts', 'حسابات ومنتجات الوصول الرقمي.'],
    ['الشحن وبطاقات الهدايا', 'top-ups', 'عملات الألعاب والأرصدة الرقمية.'],
    ['خدمات الألعاب', 'gaming-services', 'خدمات اللاعبين والتنفيذ.'],
    ['العناصر والمقتنيات', 'items', 'العناصر والمقتنيات داخل الألعاب.'],
  ],
};

function price(value: number, currency: string, ar: boolean) {
  return new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value / 100);
}

export default async function MarketplacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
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
      .order('created_at', { ascending: false })
      .limit(48);
    if (error) {
      failed = true;
      console.error('[marketplace.page] query failed', { code: error.code });
    } else {
      listings = (data ?? []) as unknown as Listing[];
    }
  } else {
    failed = true;
  }

  const type = (value: string) => value === 'GAME_TOPUP' ? (ar ? 'شحن ألعاب' : 'Game top-up') : value === 'DIGITAL_ITEM' ? (ar ? 'عنصر رقمي' : 'Digital item') : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="tech-label text-vortex-red">VORTEX / {ar ? 'السوق' : 'MARKETPLACE'}</p>
          <h1 className="vortex-section-title mt-3 text-3xl font-black text-white md:text-5xl">{ar ? 'سوق الألعاب' : 'Gaming marketplace'}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{ar ? 'تصفح العروض النشطة التي نشرها البائعون بعد المراجعة. كل سعر يحدده صاحبه.' : 'Browse active offers published by sellers after review. Every price is set by its seller.'}</p>
          <form action={`/${locale}/search`} method="get" className="mt-7 flex max-w-xl gap-2">
            <label className="relative min-w-0 flex-1"><span className="sr-only">{ar ? 'ابحث في السوق' : 'Search marketplace'}</span><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vortex-muted"/><input name="q" maxLength={80} placeholder={ar ? 'ابحث عن لعبة أو منتج...' : 'Search games or listings...'} className="h-12 w-full rounded-lg border border-white/10 bg-black/40 ps-10 pe-4 text-sm text-white outline-none focus:border-vortex-red"/></label>
            <button className="vortex-button-primary h-12 px-5 text-sm">{ar ? 'بحث' : 'Search'}</button>
          </form>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-9 px-4 py-9 sm:px-6 lg:px-8">
        <section>
          <div className="mb-5 flex items-end justify-between gap-4"><div><p className="tech-label text-vortex-red">{ar ? 'تصفح حسب النوع' : 'BROWSE BY TYPE'}</p><h2 className="mt-2 text-xl font-bold text-white">{ar ? 'التصنيفات' : 'Categories'}</h2></div><Link href="/categories" className="text-xs font-semibold text-vortex-red">{ar ? 'كل التصنيفات' : 'All categories'}</Link></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categories[ar ? 'ar' : 'en'].map(([name, slug, description], i) => <Link key={slug} href={`/categories/${slug}`} className="vortex-card group p-4 hover:border-vortex-red/40"><span className="font-display text-xs font-bold text-vortex-red">0{i + 1}</span><h3 className="mt-4 text-sm font-bold text-white group-hover:text-vortex-red">{name}</h3><p className="mt-2 text-xs leading-5 text-vortex-muted">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-vortex-red">{ar ? 'استكشف' : 'Explore'} <ArrowUpRight className="h-3 w-3"/></span></Link>)}</div>
        </section>
        <section>
          <div className="mb-5 flex items-end justify-between"><div><p className="tech-label text-vortex-red">{ar ? 'كتالوج البائعين' : 'SELLER CATALOGUE'}</p><h2 className="mt-2 text-xl font-bold text-white">{ar ? 'العروض المنشورة' : 'Published listings'}</h2></div><span className="text-xs text-vortex-muted">{listings.length}</span></div>
          {failed ? <div role="alert" className="vortex-card p-7 text-center text-sm text-vortex-muted">{ar ? 'تعذر تحميل السوق حالياً.' : 'The marketplace could not be loaded right now.'}</div> : listings.length === 0 ? <div className="vortex-card p-9 text-center"><Store className="mx-auto h-8 w-8 text-vortex-red"/><h3 className="mt-4 text-base font-bold text-white">{ar ? 'لا توجد عروض منشورة حالياً' : 'No published listings yet'}</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-vortex-muted">{ar ? 'ستظهر العروض هنا بعد اعتماد البائعين ونشر منتجاتهم. لن نعرض منتجات أو أسعاراً تجريبية.' : 'Listings will appear after seller approval and publication. No sample products or prices are shown.'}</p></div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{listings.map(item => <Link key={item.id} href={`/products/${item.id}`} className="vortex-card group p-4 hover:border-vortex-red/40"><div className="flex items-center justify-between gap-2"><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-vortex-muted">{type(item.listing_type)}</span><span className="text-[11px] text-vortex-muted">{item.games?.name}</span></div><h3 className="mt-4 line-clamp-2 text-sm font-bold text-white group-hover:text-vortex-red">{item.title}</h3><p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-vortex-muted">{item.description}</p><div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3"><span className="text-sm font-bold text-white">{price(item.price_minor, item.currency, ar)}</span><span className="text-[11px] font-semibold text-vortex-red">{ar ? 'التفاصيل' : 'Details'}</span></div></Link>)}</div>}
        </section>
        <div className="flex items-center gap-2 border-t border-white/[0.07] pt-5 text-xs leading-6 text-vortex-muted"><ShieldCheck className="h-4 w-4 shrink-0 text-vortex-red"/>{ar ? 'العروض النشطة فقط تظهر للمشترين. الأسعار لا يحددها الموقع.' : 'Only active listings are visible to buyers. Prices are not set by the platform.'}</div>
      </div>
    </main>
  );
}
