import { Link } from '@/i18n/navigation';
import { ArrowRight, ArrowUpRight, Search, ShieldCheck, Store, Gamepad2, Layers3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type Listing = {
  id: string; title: string; description: string; price_minor: number; currency: string; listing_type: string;
  games: { name: string; slug: string } | null;
  categories: { name: string; slug: string } | null;
};

const categories = {
  en: [
    ['Digital accounts', 'Accounts and digital access listings.', 'digital-accounts', 'cyan'],
    ['Top-ups & gift cards', 'Game currency and digital balance.', 'top-ups', 'lime'],
    ['Gaming services', 'Player services and fulfilment.', 'gaming-services', 'violet'],
    ['Items & collectibles', 'In-game items and collectibles.', 'items', 'coral'],
  ],
  ar: [
    ['الحسابات الرقمية', 'حسابات ومنتجات الوصول الرقمي.', 'digital-accounts', 'cyan'],
    ['الشحن وبطاقات الهدايا', 'عملات الألعاب والأرصدة الرقمية.', 'top-ups', 'lime'],
    ['خدمات الألعاب', 'خدمات اللاعبين والتنفيذ.', 'gaming-services', 'violet'],
    ['العناصر والمقتنيات', 'العناصر والمقتنيات داخل الألعاب.', 'items', 'coral'],
  ],
} as const;

const categoryAccent = {
  cyan: 'border-cyan-200/20 bg-[#10232f] text-cyan-100',
  lime: 'border-lime-200/20 bg-[#1d281b] text-lime-100',
  violet: 'border-violet-200/20 bg-[#211f37] text-violet-100',
  coral: 'border-rose-200/20 bg-[#2b1c28] text-rose-100',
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

  const type = (value: string) => value === 'GAME_TOPUP'
    ? (ar ? 'شحن ألعاب' : 'Game top-up')
    : value === 'DIGITAL_ITEM'
      ? (ar ? 'عنصر رقمي' : 'Digital item')
      : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh] bg-[#080d16]">
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0d1724]">
        <div aria-hidden="true" className="pointer-events-none absolute end-0 top-0 h-full w-[38%] border-s border-cyan-200/10 bg-[#10202d]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.2fr_.8fr] lg:px-8">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-cyan-200">VORTEX / {ar ? 'السوق' : 'MARKETPLACE'}</p>
            <h1 className="vortex-section-title mt-4 max-w-3xl text-4xl font-black text-white md:text-6xl">{ar ? 'سوق الألعاب' : 'The gaming marketplace'}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#a5b7ca] md:text-base">{ar ? 'اكتشف الألعاب والتصنيفات والعروض المنشورة من البائعين في تجربة واحدة واضحة.' : 'Discover games, categories and seller-published offers in one focused experience.'}</p>
            <form action={`/${locale}/search`} method="get" className="mt-7 flex max-w-xl gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">{ar ? 'ابحث في السوق' : 'Search marketplace'}</span>
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-200/70" />
                <input name="q" maxLength={80} placeholder={ar ? 'ابحث عن لعبة أو منتج...' : 'Search games or listings...'} className="h-12 w-full rounded-xl border border-white/10 bg-[#111c2a] ps-10 pe-4 text-sm text-white outline-none placeholder:text-[#8295aa] focus:border-cyan-200/50" />
              </label>
              <button type="submit" className="h-12 shrink-0 rounded-xl border border-cyan-200/30 bg-cyan-200 px-5 text-sm font-extrabold text-[#08121a] transition-colors hover:bg-lime-200">{ar ? 'بحث' : 'Search'}</button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/games" className="inline-flex items-center gap-2 rounded-lg border border-violet-200/20 bg-[#211f37] px-4 py-2.5 text-xs font-bold text-violet-100">{ar ? 'دليل الألعاب' : 'Game directory'} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
              <Link href="/categories" className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#111c2a] px-4 py-2.5 text-xs font-bold text-white">{ar ? 'كل التصنيفات' : 'All categories'} <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="relative rounded-3xl border border-white/10 bg-[#0a111b] p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-violet-200">{ar ? 'اكتشف المزيد' : 'DISCOVER MORE'}</p>
                <h2 className="mt-2 text-xl font-black text-white">{ar ? 'كل شيء يبدأ من لعبتك' : 'Start with your game'}</h2>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-200/20 bg-[#10232f] text-cyan-100"><Gamepad2 className="h-6 w-6" /></span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-cyan-200/15 bg-[#10232f] p-4"><Gamepad2 className="h-5 w-5 text-cyan-100" /><p className="mt-4 text-sm font-bold text-white">{ar ? 'الألعاب' : 'Games'}</p><p className="mt-1 text-[11px] text-[#9bb4c8]">{ar ? 'اكتشف دليل الألعاب' : 'Explore the directory'}</p></div>
              <div className="rounded-2xl border border-lime-200/15 bg-[#1d281b] p-4"><Layers3 className="h-5 w-5 text-lime-100" /><p className="mt-4 text-sm font-bold text-white">{ar ? 'التصنيفات' : 'Categories'}</p><p className="mt-1 text-[11px] text-[#a8b99c]">{ar ? 'حدد نوع العرض' : 'Narrow your search'}</p></div>
            </div>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-6 text-[#9aacc0]">{ar ? 'نعرض العروض المنشورة فقط. لن تظهر منتجات أو أسعار تجريبية.' : 'Only published listings are shown. No sample products or invented prices.'}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cyan-200">{ar ? 'تصفح حسب النوع' : 'BROWSE BY TYPE'}</p><h2 className="mt-2 text-2xl font-black text-white">{ar ? 'التصنيفات' : 'Explore categories'}</h2></div>
            <Link href="/categories" className="text-xs font-bold text-cyan-100 hover:text-lime-100">{ar ? 'كل التصنيفات' : 'View all'}</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories[ar ? 'ar' : 'en'].map(([name, description, slug, accent], index) => (
              <Link key={slug} href={`/categories/${slug}`} className="group rounded-2xl border border-white/10 bg-[#111a27] p-5 transition-colors hover:border-white/25">
                <div className="flex items-center justify-between"><span className={`rounded-lg border px-3 py-2 font-mono text-xs font-black ${categoryAccent[accent]}`}>0{index + 1}</span><ArrowUpRight className="h-4 w-4 text-[#6f8499] transition-colors group-hover:text-cyan-100" /></div>
                <h3 className="mt-5 text-sm font-extrabold text-white">{name}</h3>
                <p className="mt-2 text-xs leading-6 text-[#91a4b8]">{description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-cyan-100">{ar ? 'استكشف' : 'Explore'} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="font-mono text-[10px] font-bold tracking-[0.2em] text-violet-200">{ar ? 'كتالوج البائعين' : 'SELLER CATALOGUE'}</p><h2 className="mt-2 text-2xl font-black text-white">{ar ? 'العروض المنشورة' : 'Published listings'}</h2></div>
            <span className="rounded-lg border border-violet-200/15 bg-[#211f37] px-3 py-1.5 text-xs font-bold text-violet-100">{listings.length}</span>
          </div>
          {failed ? (
            <div role="alert" className="rounded-2xl border border-rose-200/20 bg-[#241722] p-8 text-center text-sm text-rose-100">{ar ? 'تعذر تحميل السوق حالياً.' : 'The marketplace could not be loaded right now.'}</div>
          ) : listings.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#111a27] px-6 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-200/20 bg-[#211f37] text-violet-100"><Store className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-black text-white">{ar ? 'لا توجد عروض منشورة حالياً' : 'No published listings yet'}</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-[#9aacc0]">{ar ? 'ستظهر العروض هنا بعد اعتماد البائعين ونشر منتجاتهم. لن نعرض منتجات أو أسعاراً تجريبية.' : 'Listings will appear after seller approval and publication. No sample products or prices are shown.'}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((item) => (
                <Link key={item.id} href={`/products/${item.id}`} className="group flex flex-col rounded-2xl border border-white/10 bg-[#111a27] p-5 transition-colors hover:border-cyan-200/35">
                  <div className="flex items-center justify-between gap-2"><span className="rounded-md border border-cyan-200/20 bg-[#10232f] px-2.5 py-1 text-[10px] font-bold text-cyan-100">{type(item.listing_type)}</span><span className="truncate text-[11px] text-[#8fa3b8]">{item.games?.name}</span></div>
                  <h3 className="mt-5 line-clamp-2 text-sm font-extrabold text-white group-hover:text-cyan-100">{item.title}</h3>
                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-6 text-[#91a4b8]">{item.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4"><span className="text-base font-black text-lime-100">{price(item.price_minor, item.currency, ar)}</span><span className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-100">{ar ? 'التفاصيل' : 'Details'} <ArrowUpRight className="h-3.5 w-3.5" /></span></div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="flex items-center gap-3 rounded-xl border border-cyan-200/10 bg-[#10202a] px-4 py-4 text-xs leading-6 text-[#a4b7c8]"><ShieldCheck className="h-5 w-5 shrink-0 text-cyan-100" />{ar ? 'العروض النشطة فقط تظهر للمشترين. الأسعار يحددها البائعون ولا يحددها الموقع.' : 'Only active listings are visible to buyers. Sellers set their prices; the platform does not.'}</div>
      </div>
    </main>
  );
}
