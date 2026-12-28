import { Link } from '@/i18n/navigation';
import { ArrowRight, ArrowUpRight, Search, ShieldCheck, Store, Gamepad2, Layers3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { games } from '@/lib/mock-data';
import { GameCardImage } from '@/components/marketplace/game-card-image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { attachGameArtwork } from '@/lib/game-artwork';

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
  cyan: 'border-border bg-muted text-primary',
  lime: 'border-border bg-muted text-primary',
  violet: 'border-border bg-muted text-foreground',
  coral: 'border-primary/20 bg-card text-primary',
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

  const gamesWithArtwork = await attachGameArtwork(games);
  const gameArtworkBySlug = new Map(gamesWithArtwork.map((game) => [game.slug, game.imageUrl]));

  const type = (value: string) => value === 'GAME_TOPUP'
    ? (ar ? 'شحن ألعاب' : 'Game top-up')
    : value === 'DIGITAL_ITEM'
      ? (ar ? 'عنصر رقمي' : 'Digital item')
      : (ar ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <main className="min-h-[70vh] bg-background">
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div aria-hidden="true" className="pointer-events-none absolute end-0 top-0 h-full w-[38%] border-s border-border bg-muted" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.2fr_.8fr] lg:px-8">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-primary">VORTEX / {ar ? 'السوق' : 'MARKETPLACE'}</p>
            <h1 className="vortex-section-title mt-4 max-w-3xl text-4xl font-black text-foreground md:text-6xl">{ar ? 'سوق الألعاب' : 'The gaming marketplace'}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">{ar ? 'اكتشف الألعاب والتصنيفات والعروض المنشورة من البائعين في تجربة واحدة واضحة.' : 'Discover games, categories and seller-published offers in one focused experience.'}</p>
            <form action={`/${locale}/search`} method="get" className="mt-7 flex max-w-xl gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">{ar ? 'ابحث في السوق' : 'Search marketplace'}</span>
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
                <Input name="q" maxLength={80} placeholder={ar ? 'ابحث عن لعبة أو منتج...' : 'Search games or listings...'} className="h-12 rounded-xl border-border bg-background ps-10 pe-4 text-sm placeholder:text-muted-foreground" />
              </label>
              <Button type="submit" className="h-12 shrink-0 rounded-xl px-5 font-extrabold">{ar ? 'بحث' : 'Search'}</Button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/games" className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2.5 text-xs font-bold text-foreground">{ar ? 'دليل الألعاب' : 'Game directory'} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
              <Link href="/categories" className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground">{ar ? 'كل التصنيفات' : 'All categories'} <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="relative rounded-3xl border border-border bg-background p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-foreground">{ar ? 'اكتشف المزيد' : 'DISCOVER MORE'}</p>
                <h2 className="mt-2 text-xl font-black text-foreground">{ar ? 'كل شيء يبدأ من لعبتك' : 'Start with your game'}</h2>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted text-primary"><Gamepad2 className="h-6 w-6" /></span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-muted p-4"><Gamepad2 className="h-5 w-5 text-primary" /><p className="mt-4 text-sm font-bold text-foreground">{ar ? 'الألعاب' : 'Games'}</p><p className="mt-1 text-[11px] text-muted-foreground">{ar ? 'اكتشف دليل الألعاب' : 'Explore the directory'}</p></div>
              <div className="rounded-2xl border border-border bg-muted p-4"><Layers3 className="h-5 w-5 text-primary" /><p className="mt-4 text-sm font-bold text-foreground">{ar ? 'التصنيفات' : 'Categories'}</p><p className="mt-1 text-[11px] text-muted-foreground">{ar ? 'حدد نوع العرض' : 'Narrow your search'}</p></div>
            </div>
            <p className="mt-5 border-t border-border pt-4 text-xs leading-6 text-muted-foreground">{ar ? 'نعرض العروض المنشورة فقط. لن تظهر منتجات أو أسعار تجريبية.' : 'Only published listings are shown. No sample products or invented prices.'}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="font-mono text-[10px] font-bold tracking-[0.2em] text-primary">{ar ? 'تصفح حسب النوع' : 'BROWSE BY TYPE'}</p><h2 className="mt-2 text-2xl font-black text-foreground">{ar ? 'التصنيفات' : 'Explore categories'}</h2></div>
            <Link href="/categories" className="text-xs font-bold text-primary hover:text-primary">{ar ? 'كل التصنيفات' : 'View all'}</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories[ar ? 'ar' : 'en'].map(([name, description, slug, accent], index) => (
              <Link key={slug} href={`/categories/${slug}`} className="group block min-w-0">
                <Card className="h-full rounded-xl py-4 transition-colors group-hover:bg-muted/50">
                  <CardHeader className="gap-3 px-4">
                    <div className="flex items-center justify-between"><span className={`rounded-md border px-3 py-2 font-mono text-xs font-black ${categoryAccent[accent]}`}>0{index + 1}</span><ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground" /></div>
                    <CardTitle className="text-sm font-extrabold">{name}</CardTitle>
                    <CardDescription className="text-xs leading-6">{description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-3 px-4"><span className="inline-flex items-center gap-2 text-xs font-bold text-primary">{ar ? 'استكشف' : 'Explore'} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></span></CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="font-mono text-[10px] font-bold tracking-[0.2em] text-foreground">{ar ? 'كتالوج البائعين' : 'SELLER CATALOGUE'}</p><h2 className="mt-2 text-2xl font-black text-foreground">{ar ? 'العروض المنشورة' : 'Published listings'}</h2></div>
            <span className="rounded-lg border border-border bg-muted px-3 py-1.5 text-xs font-bold text-foreground">{listings.length}</span>
          </div>
          {failed ? (
            <div role="alert" className="rounded-2xl border border-primary/20 bg-card p-8 text-center text-sm text-primary">{ar ? 'تعذر تحميل السوق حالياً.' : 'The marketplace could not be loaded right now.'}</div>
          ) : listings.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card px-6 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted text-foreground"><Store className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-black text-foreground">{ar ? 'لا توجد عروض منشورة حالياً' : 'No published listings yet'}</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-muted-foreground">{ar ? 'ستظهر العروض هنا بعد اعتماد البائعين ونشر منتجاتهم. لن نعرض منتجات أو أسعاراً تجريبية.' : 'Listings will appear after seller approval and publication. No sample products or prices are shown.'}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((item) => (
                <Link key={item.id} href={`/products/${item.id}`} className="group block min-w-0">
                  <Card className="h-full overflow-hidden rounded-xl py-0 transition-colors group-hover:bg-muted/30">
                    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                      <GameCardImage src={gameArtworkBySlug.get(item.games?.slug ?? '') ?? ''} alt={item.games?.name ?? item.title} fit="cover" />
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                      <span className="absolute start-3 top-3 rounded-md border border-border bg-background/90 px-2.5 py-1 text-[10px] font-bold text-foreground">{type(item.listing_type)}</span>
                      <span className="absolute bottom-3 start-3 text-xs font-bold text-white">{item.games?.name}</span>
                    </div>
                    <CardContent className="flex h-full flex-col p-4 sm:p-5">
                      <h3 className="line-clamp-2 min-h-10 text-sm font-extrabold text-card-foreground transition-colors group-hover:text-primary">{item.title}</h3>
                      <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-6 text-muted-foreground">{item.description}</p>
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                        <span className="text-base font-black text-primary">{price(item.price_minor, item.currency, ar)}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">{ar ? 'التفاصيل' : 'Details'} <ArrowUpRight className="h-3.5 w-3.5" /></span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted px-4 py-4 text-xs leading-6 text-muted-foreground"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" />{ar ? 'العروض النشطة فقط تظهر للمشترين. الأسعار يحددها البائعون ولا يحددها الموقع.' : 'Only active listings are visible to buyers. Sellers set their prices; the platform does not.'}</div>
      </div>
    </main>
  );
}
