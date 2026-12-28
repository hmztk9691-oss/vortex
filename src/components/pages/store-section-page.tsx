import { notFound } from 'next/navigation';
import { StorePageExperience } from '@/components/pages/store-page-experience';
import { Link } from '@/i18n/navigation';
import { games, popularGameSlugs, type GameSeed } from '@/lib/mock-data';
import { GameCard } from '@/components/marketplace/game-card';
import { attachGameArtwork } from '@/lib/game-artwork';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { siteConfig } from '@/config/site';
import {
  Search, ShieldCheck, Zap, Users, ArrowUpRight, LockKeyhole,
  Package, Clock3, ClipboardList, UserRound, Settings, Heart, Bell, MapPin
} from 'lucide-react';

type Props = { locale: string; segments: string[]; searchQuery?: string };
type Tile = { title: string; description: string; href: string; icon: typeof Package };

const pageCopy = {
  en: {
    marketplace:['Marketplace','Explore digital goods, top-ups, items and gaming services.'],
    games:['Games','Choose a game to explore its marketplace.'],
    categories:['Categories','Browse products by the way you play.'],
    offers:['Featured offers','Discover selected deals from marketplace sellers.'],
    community:['Community','A place for gamers, sellers and discussions.'],
    search:['Search results','Search across games, products and sellers.'],
    cart:['Your cart','Review items before moving to checkout.'],
    checkout:['Manual transfer checkout','Review your order and submit your transfer reference for manual review.'],
    login:['Welcome back','Sign in to continue to your VORTEX account.'],
    register:['Create your account','Join the gaming marketplace.'],
    dashboard:['Your dashboard','Your account overview and shortcuts.'],
    profile:['Your profile','Manage your public profile and account details.'],
    orders:['Your orders','Track purchases and order progress.'],
    wishlist:['Saved items','Keep track of products you may want later.'],
    seller:['Seller center','Manage listings, fulfilment and seller finances.'],
    settings:['Account settings','Manage your account preferences and security.'],
    notifications:['Notifications','Updates about orders, account activity and marketplace news.'],
    addresses:['Saved addresses','Manage delivery and billing details when required.'],
    'forgot-password':['Reset your password','Start the account recovery process.'],
    'checkout-success':['Checkout confirmation preview','A verified order confirmation will appear here when checkout is connected.'],
    'checkout-cancel':['Checkout cancellation preview','This route explains the cancellation state; no payment is processed in preview mode.'],
    about:['About VORTEX','A gaming marketplace built around discovery and safer transactions.'],
    contact:['Contact','Reach the VORTEX support team.'],
    terms:['Terms of service','Read the rules that govern use of the marketplace.'],
    privacy:['Privacy policy','Understand how account and marketplace data should be handled.'],
    help:['Help center','Find guidance for accounts, orders, sellers and payments.'],
    notFound:['Page preview','This route is reserved for a future VORTEX feature.']
  },
  ar: {
    marketplace:['السوق','اكتشف المنتجات الرقمية وخدمات الشحن والعناصر وخدمات الألعاب.'],
    games:['الألعاب','اختر لعبة لاستكشاف المنتجات والخدمات المرتبطة بها.'],
    categories:['التصنيفات','تصفح المنتجات حسب نوع الخدمة أو طريقة اللعب.'],
    offers:['العروض المميزة','اكتشف العروض المختارة من البائعين.'],
    community:['المجتمع','مساحة تجمع اللاعبين والبائعين والنقاشات.'],
    search:['نتائج البحث','ابحث في الألعاب والمنتجات والبائعين.'],
    cart:['سلة المشتريات','راجع العناصر قبل الانتقال إلى إتمام الطلب.'],
    checkout:['إتمام الطلب بالتحويل اليدوي','راجع طلبك وأرسل مرجع التحويل للمراجعة اليدوية.'],
    login:['مرحباً بعودتك','سجل الدخول للمتابعة إلى حسابك في VORTEX.'],
    register:['إنشاء حساب','انضم إلى سوق الألعاب.'],
    dashboard:['لوحة حسابك','نظرة عامة على حسابك والاختصارات المهمة.'],
    profile:['ملفك الشخصي','إدارة بيانات الحساب والملف العام.'],
    orders:['طلباتي','تابع مشترياتك وتقدم الطلبات.'],
    wishlist:['العناصر المحفوظة','احتفظ بالمنتجات التي قد تحتاج إليها لاحقاً.'],
    seller:['مركز البائع','إدارة المنتجات وتنفيذ الطلبات والمستحقات.'],
    settings:['إعدادات الحساب','إدارة تفضيلات الحساب وإعدادات الأمان.'],
    notifications:['الإشعارات','تحديثات الطلبات ونشاط الحساب وأخبار السوق.'],
    addresses:['العناوين المحفوظة','إدارة بيانات التوصيل والفوترة عند الحاجة.'],
    'forgot-password':['استعادة كلمة المرور','ابدأ خطوات استعادة الوصول إلى حسابك.'],
    'checkout-success':['معاينة تأكيد الطلب','سيظهر تأكيد الطلب بعد ربط إتمام الطلب والتحقق منه.'],
    'checkout-cancel':['معاينة إلغاء إتمام الطلب','يوضح هذا المسار حالة الإلغاء؛ ولا تتم أي عملية دفع في وضع المعاينة.'],
    about:['عن VORTEX','سوق للألعاب يركز على سهولة الاكتشاف والمعاملات الأكثر أماناً.'],
    contact:['تواصل معنا','تواصل مع فريق دعم VORTEX.'],
    terms:['شروط الاستخدام','راجع القواعد المنظمة لاستخدام السوق.'],
    privacy:['سياسة الخصوصية','تعرف على طريقة التعامل مع بيانات الحساب والسوق.'],
    help:['مركز المساعدة','إرشادات للحسابات والطلبات والبائعين والمدفوعات.'],
    notFound:['معاينة صفحة','هذا المسار مخصص لوظيفة مستقبلية في VORTEX.']
  }
} as const;

const sellerTabs = ['dashboard','products','orders','earnings','payouts','profile','settings'];
const sellerTabLabels = {
  en: {dashboard:'Overview',products:'My listings',orders:'Orders',earnings:'Earnings',payouts:'Payouts',profile:'Store profile',settings:'Settings'},
  ar: {dashboard:'نظرة عامة',products:'منتجاتي',orders:'الطلبات',earnings:'الأرباح',payouts:'المستحقات',profile:'ملف المتجر',settings:'الإعدادات'}
};
const sellerDescriptions = {
  en: {
    dashboard:'A focused overview of your seller activity and next actions.',
    products:'Create, review and maintain your published marketplace listings.',
    orders:'Track assigned orders and fulfilment milestones.',
    earnings:'Understand gross sales, platform commission and your payable balance.',
    payouts:'Review manual seller payouts and their order-level allocations.',
    profile:'Manage your public store identity and seller information.',
    settings:'Manage seller preferences and account security.'
  },
  ar: {
    dashboard:'نظرة مركزة على نشاط متجرك والخطوات المطلوبة.',
    products:'أنشئ منتجاتك وراجع عروضك المنشورة وأدرها.',
    orders:'تابع الطلبات المسندة إليك ومراحل تنفيذها.',
    earnings:'راجع إجمالي المبيعات وعمولة المنصة والمستحقات.',
    payouts:'راجع التحويلات اليدوية وتوزيعها على الطلبات.',
    profile:'أدر هوية متجرك وبيانات البائع الظاهرة.',
    settings:'أدر تفضيلات البائع وأمان الحساب.'
  }
};
const buyerTiles = {
  en: [
    {title:'My orders',description:'Track progress, seller assignment and order history.',href:'/orders',icon:Package},
    {title:'Saved items',description:'Return to listings you want to review later.',href:'/wishlist',icon:Heart},
    {title:'Profile',description:'Manage your account details and public identity.',href:'/profile',icon:UserRound},
    {title:'Notifications',description:'Review order and account updates.',href:'/notifications',icon:Bell},
    {title:'Addresses',description:'Keep delivery details ready when a listing needs them.',href:'/addresses',icon:MapPin},
    {title:'Settings',description:'Manage preferences and account security.',href:'/settings',icon:Settings}
  ],
  ar: [
    {title:'طلباتي',description:'تابع تقدم الطلبات والبائع المسؤول وسجل مشترياتك.',href:'/orders',icon:Package},
    {title:'العناصر المحفوظة',description:'ارجع إلى المنتجات التي ترغب في مراجعتها لاحقاً.',href:'/wishlist',icon:Heart},
    {title:'الملف الشخصي',description:'أدر بيانات حسابك وهويتك الظاهرة.',href:'/profile',icon:UserRound},
    {title:'الإشعارات',description:'راجع تحديثات الطلبات والحساب.',href:'/notifications',icon:Bell},
    {title:'العناوين',description:'احتفظ ببيانات التوصيل جاهزة عند الحاجة.',href:'/addresses',icon:MapPin},
    {title:'الإعدادات',description:'أدر التفضيلات وإعدادات أمان الحساب.',href:'/settings',icon:Settings}
  ]
};
const categories = {
  en: [
    ['Digital accounts','Browse account listings with clear seller and listing details.','digital-accounts'],
    ['Top-ups & gift cards','Explore game currency and digital balance products.','top-ups'],
    ['Gaming services','Compare player services and fulfilment terms.','gaming-services'],
    ['Items & collectibles','Discover in-game items and collectible listings.','items']
  ],
  ar: [
    ['الحسابات الرقمية','تصفح الحسابات المعروضة مع تفاصيل البائع والعرض.','digital-accounts'],
    ['الشحن وبطاقات الهدايا','اكتشف عملات الألعاب ومنتجات الرصيد الرقمي.','top-ups'],
    ['خدمات الألعاب','قارن خدمات اللاعبين وشروط التنفيذ.','gaming-services'],
    ['العناصر والمقتنيات','اكتشف العناصر داخل الألعاب والمقتنيات الرقمية.','items']
  ]
};


type PublicListing = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  listing_type: string;
  created_at: string;
  games: { name: string; slug: string } | null;
  categories: { name: string; slug: string } | null;
};

function ListingCard({ listing, lang }: { listing: PublicListing; lang: 'ar' | 'en' }) {
  const price = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: listing.currency,
    maximumFractionDigits: 2,
  }).format(listing.price_minor / 100);
  const typeLabel = listing.listing_type === 'GAME_TOPUP'
    ? (lang === 'ar' ? 'شحن ألعاب' : 'Game top-up')
    : listing.listing_type === 'DIGITAL_ITEM'
      ? (lang === 'ar' ? 'عنصر رقمي' : 'Digital item')
      : (lang === 'ar' ? 'خدمة ألعاب' : 'Gaming service');

  return (
    <Link href={`/products/${listing.id}`} className="group block rounded-2xl border border-white/10 bg-[#111a27] p-5 transition-colors hover:border-cyan-200/35">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-md border border-cyan-200/20 bg-[#10232f] px-2.5 py-1 text-[10px] font-bold text-cyan-100">{typeLabel}</span>
        <span className="text-xs text-[#91a4b8]">{listing.games?.name ?? listing.categories?.name ?? 'VORTEX'}</span>
      </div>
      <h3 className="mt-5 line-clamp-2 text-sm font-extrabold text-white group-hover:text-cyan-100">{listing.title}</h3>
      <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-6 text-[#91a4b8]">{listing.description}</p>
      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-base font-black text-lime-100">{price}</span>
        <span className="text-[11px] font-bold text-cyan-100">{lang === 'ar' ? 'عرض التفاصيل' : 'View details'}</span>
      </div>
    </Link>
  );
}

function SectionHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {
  return <div className="mb-5"><p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cyan-200">{eyebrow}</p><h2 className="vortex-section-title mt-3 text-xl font-black text-white">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aacc0]">{description}</p></div>;
}
function EmptyPanel({title,description}:{title:string;description:string}) {
  return <div className="rounded-2xl border border-white/10 bg-[#111a27] px-5 py-10 text-center"><div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04]"><ClipboardList className="h-5 w-5 text-vortex-muted"/></div><h3 className="text-sm font-semibold text-white">{title}</h3><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-vortex-muted">{description}</p></div>;
}
function Metric({label,help}:{label:string;help:string}) {
  return <div className="vortex-card p-4"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 font-display text-2xl font-black text-white">—</p><p className="mt-2 text-[11px] leading-4 text-vortex-muted">{help}</p></div>;
}

export async function StoreSectionPage({locale,segments,searchQuery = ''}:Props) {
  const lang = locale === 'ar' ? 'ar' : 'en';
  const ar = lang === 'ar';
  const tr = (en:string, arabic:string) => ar ? arabic : en;
  const key = segments[0] ?? 'notFound';
  if (!Object.prototype.hasOwnProperty.call(pageCopy.en, key) || segments.length > 1) notFound();
  const data = pageCopy[lang][key as keyof typeof pageCopy.en];
  const sub = segments[1] ?? '';
  const isGames = key === 'games' && !sub;
  const isSearch = key === 'search';
  const isCollection = ['marketplace','offers'].includes(key) || (key === 'categories' && !sub);
  const normalizedQuery = searchQuery.trim().slice(0, 80);

  let publicGames: GameSeed[] = [];
  let publicListings: PublicListing[] = [];
  let catalogFailed = false;
  if (isSupabaseConfigured() && (isCollection || isSearch || isGames || (key === 'categories' && Boolean(sub)))) {
    try {
      const supabase = await createClient();
      if (isGames || isSearch) {
        const { data: gameRows, error: gamesError } = await supabase
          .from('games')
          .select('id, slug, name')
          .eq('is_active', true)
          .order('name', { ascending: true });
        if (!gamesError && gameRows) {
          publicGames = gameRows.map(game => ({
            ...game,
            imageUrl: games.find(item => item.slug === game.slug)?.imageUrl ?? '',
          }));
        } else if (gamesError) {
          catalogFailed = true;
          console.error('[catalog.read] games query failed', { code: gamesError.code });
        }
      }
      const listingSelection = 'id, seller_id, title, description, price_minor, currency, listing_type, created_at, games!inner(name, slug, is_active), categories!inner(name, slug, is_active)';
      const buildListingsQuery = () => supabase
        .from('listings')
        .select(listingSelection)
        .eq('status', 'ACTIVE')
        .eq('games.is_active', true)
        .eq('categories.is_active', true)
        .order('created_at', { ascending: false })
        .limit(24);

      if (key === 'categories' && sub) {
        const { data, error } = await buildListingsQuery().eq('categories.slug', sub);
        if (!error && data) publicListings = data as unknown as PublicListing[];
        if (error) {
          catalogFailed = true;
          console.error('[catalog.read] category listings query failed', { code: error.code });
        }
      } else if (isSearch && normalizedQuery) {
        const safeQuery = normalizedQuery.replace(/[,%()\\_]/g, ' ').replace(/\s+/g, ' ').trim();
        if (safeQuery) {
          const [textResult, sellerResult] = await Promise.all([
            buildListingsQuery().or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`),
            supabase
              .from('seller_public_profiles')
              .select('seller_id')
              .ilike('display_name', `%${safeQuery}%`)
              .limit(24),
          ]);

          if (textResult.error || sellerResult.error) {
            catalogFailed = true;
            console.error('[catalog.read] search query failed', {
              listingsCode: textResult.error?.code,
              sellersCode: sellerResult.error?.code,
            });
          } else {
            const sellerIds = (sellerResult.data ?? []).map((seller) => seller.seller_id);
            const sellerListingsResult = sellerIds.length > 0
              ? await buildListingsQuery().in('seller_id', sellerIds)
              : { data: [], error: null };

            if (sellerListingsResult.error) {
              catalogFailed = true;
              console.error('[catalog.read] seller listings query failed', { code: sellerListingsResult.error.code });
            } else {
              const merged = new Map<string, PublicListing>();
              for (const listing of [...(textResult.data ?? []), ...(sellerListingsResult.data ?? [])]) {
                merged.set(listing.id, listing as unknown as PublicListing);
              }
              publicListings = [...merged.values()]
                .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
                .slice(0, 24);
            }
          }
        }
      } else if (!isSearch) {
        const { data, error } = await buildListingsQuery();
        if (!error && data) publicListings = data as unknown as PublicListing[];
        if (error) {
          catalogFailed = true;
          console.error('[catalog.read] listings query failed', { code: error.code });
        }
      }
    } catch (error) {
      catalogFailed = true;
      console.error('[catalog.read] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    }
  }

  const curatedGameSlugs = new Set<string>(popularGameSlugs);
  const gameDirectory = catalogFailed ? [] : (isSupabaseConfigured() ? publicGames : games).filter((game) => curatedGameSlugs.has(game.slug));
  const gamesWithArtwork = normalizedQuery && !catalogFailed
    ? await attachGameArtwork(gameDirectory)
    : gameDirectory;
  const matchingGames = normalizedQuery
    ? gamesWithArtwork.filter((game) => `${game.name} ${game.slug}`.toLocaleLowerCase(lang).includes(normalizedQuery.toLocaleLowerCase(lang)))
    : [];
  const isAuth = ['login','register','forgot-password'].includes(key);
  const isCart = key === 'cart';
  const isCheckout = key === 'checkout';
  const isCheckoutResult = key === 'checkout-success' || key === 'checkout-cancel';
  const isBuyerArea = ['dashboard','profile','orders','wishlist','settings','notifications','addresses'].includes(key);
  const buyerAuth = isBuyerArea ? await getAuthorizationContext() : null;
  let accountEmail: string | null = null;
  let accountDataFailed = false;
  if (buyerAuth && key === 'profile') {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.getUser();
      if (error) accountDataFailed = true;
      else accountEmail = data.user?.email ?? null;
    } catch {
      accountDataFailed = true;
    }
  }
  const isSellerArea = key === 'seller';
  const sellerSection = isSellerArea && sellerTabs.includes(sub) ? sub : 'dashboard';
  const isDetail = ['games','products','product','sellers','categories','community'].includes(key) && Boolean(sub);
  const detailCategory = key === 'categories' ? categories[lang].find(([, , slug]) => slug === sub) : undefined;
  const title = isSellerArea
    ? sellerTabLabels[lang][sellerSection as keyof typeof sellerTabLabels.en]
    : detailCategory?.[0] ?? data[0];
  const description = isSellerArea
    ? sellerDescriptions[lang][sellerSection as keyof typeof sellerDescriptions.en]
    : detailCategory?.[1] ?? data[1];
  const tiles = buyerTiles[lang];
  const pageEyebrow = tr('VORTEX / MARKETPLACE','VORTEX / السوق');
  const dedicatedPages = ['community','about','contact','help','terms','privacy'];
  if (dedicatedPages.includes(key) || (key === 'games' && Boolean(sub))) {
    return <StorePageExperience locale={locale} segments={segments} />;
  }

  return <div className="min-h-[70vh] bg-[#080d16]">
    <section className="border-b border-white/10 bg-[#0d1724]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.2em] text-cyan-200">{pageEyebrow}</p>
        <h1 className="vortex-section-title font-display text-4xl font-black text-white md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#a5b7ca] md:text-base">{description}</p>
        {['marketplace','search'].includes(key) && <form action={`/${lang}/search`} method="get" className="mt-7 flex max-w-xl gap-2">
          <input name="q" defaultValue={isSearch ? normalizedQuery : undefined} maxLength={80} aria-label={tr('Search games, products or sellers','ابحث عن الألعاب أو المنتجات أو البائعين')} placeholder={tr('Search games, products or sellers','ابحث عن الألعاب أو المنتجات أو البائعين')} className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#111c2a] px-4 text-sm text-white outline-none placeholder:text-[#8295aa] focus:border-cyan-200/50"/>
          <button className="h-12 rounded-xl border border-cyan-200/30 bg-cyan-200 px-5 text-sm font-extrabold text-[#08121a] transition-colors hover:bg-lime-200"><Search className="me-2 inline h-4 w-4"/>{tr('Search','بحث')}</button>
        </form>}
      </div>
    </section>

    <div className="mx-auto max-w-7xl space-y-9 px-4 py-9 sm:px-6 lg:px-8">
      {isGames && <section>
        <SectionHeading eyebrow={tr('DISCOVER','اكتشف')} title={tr('Explore games','استكشف الألعاب')} description={tr('Choose a title to view its available marketplace categories and listings.','اختر لعبة لعرض التصنيفات والمنتجات المتاحة لها في السوق.')}/>
        {catalogFailed ? (
          <div role="alert" className="vortex-card p-7 text-center text-sm leading-6 text-vortex-muted">{tr('The game directory could not be loaded. Please try again later.','تعذر تحميل دليل الألعاب. حاول مرة أخرى لاحقاً.')}</div>
        ) : gameDirectory.length === 0 ? (
          <EmptyPanel title={tr('No active games yet','لا توجد ألعاب نشطة حالياً')} description={tr('Games will appear here after they are activated by the marketplace team.','ستظهر الألعاب هنا بعد تفعيلها من إدارة السوق.')}/>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{gameDirectory.map(game=><GameCard key={game.id} game={game}/>)}</div>
        )}
      </section>}

      {isCollection && <>
        <div className="flex flex-wrap gap-2">{(ar ? [['الكل','/marketplace'],['الحسابات','/categories/digital-accounts'],['الشحن','/categories/top-ups'],['العناصر','/categories/items'],['الخدمات','/categories/gaming-services']] : [['All','/marketplace'],['Accounts','/categories/digital-accounts'],['Top-ups','/categories/top-ups'],['Items','/categories/items'],['Services','/categories/gaming-services']]).map(([item,href],index)=><Link key={href} href={href} className={`rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${index===0?'border-cyan-200/25 bg-[#10232f] text-cyan-100':'border-white/10 bg-[#111a27] text-[#9aacc0] hover:border-violet-200/30 hover:text-white'}`}>{item}</Link>)}</div>
        <section><SectionHeading eyebrow={tr('BROWSE MARKETPLACE','تصفح السوق')} title={tr('Explore categories','استكشف التصنيفات')} description={tr('Browse real category groups and the active seller listings published within each one.','تصفح مجموعات التصنيفات وعروض البائعين النشطة المنشورة داخل كل تصنيف.')}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categories[lang].map(([name,desc,slug],i)=><Link key={slug} href={`/categories/${slug}`} className="group rounded-2xl border border-white/10 bg-[#111a27] p-5 transition-colors hover:border-violet-200/30"><span className="font-display text-sm font-bold text-vortex-red">0{i+1}</span><h2 className="mt-5 font-semibold text-white group-hover:text-vortex-red">{name}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{desc}</p><p className="mt-5 tech-label text-vortex-muted">{tr('EXPLORE CATEGORY →','استكشف التصنيف ←')}</p></Link>)}</div></section>
        {catalogFailed
          ? <div role="alert" className="vortex-card p-7 text-center text-sm leading-6 text-vortex-muted">{tr('Marketplace listings could not be loaded. Please try again later.','تعذر تحميل عروض السوق. حاول مرة أخرى لاحقاً.')}</div>
          : publicListings.length > 0
            ? <section><SectionHeading eyebrow={tr('LIVE CATALOGUE','الكتالوج الفعلي')} title={tr('Published listings','المنتجات المنشورة')} description={tr('These offers are loaded directly from the VORTEX marketplace database.','يتم تحميل هذه العروض مباشرة من قاعدة بيانات سوق VORTEX.')}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{publicListings.map(listing => <ListingCard key={listing.id} listing={listing} lang={lang}/>)}</div></section>
            : <EmptyPanel title={tr('No published listings yet','لا توجد منتجات منشورة حالياً')} description={tr('Approved sellers’ active listings will appear here automatically. No sample products or prices are shown.','ستظهر هنا تلقائياً المنتجات النشطة للبائعين المعتمدين. لن نعرض منتجات أو أسعاراً تجريبية.')}/>}

      </>}

      {isSearch && <section>
        <SectionHeading
          eyebrow={tr('SEARCH RESULTS','نتائج البحث')}
          title={normalizedQuery ? tr(`Results for “${normalizedQuery}”`, `نتائج البحث عن “${normalizedQuery}”`) : tr('Find games and products','ابحث عن الألعاب والمنتجات')}
          description={tr('Search covers games, active listings and public seller names.','يشمل البحث الألعاب والعروض النشطة وأسماء البائعين العامة.')}
        />
        {catalogFailed
          ? <div role="alert" className="vortex-card p-7 text-center text-sm leading-6 text-vortex-muted">{tr('Search data could not be loaded. Please try again later.','تعذر تحميل بيانات البحث. حاول مرة أخرى لاحقاً.')}</div>
          : !normalizedQuery
            ? <EmptyPanel title={tr('Start with a search','ابدأ بالبحث')} description={tr('Use the search field above to find games and published products.','استخدم مربع البحث بالأعلى للعثور على الألعاب والمنتجات المنشورة.')}/>
            : <div className="space-y-8">
              {matchingGames.length > 0 && <div><h3 className="mb-3 text-sm font-bold text-white">{tr('Games','الألعاب')}</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{matchingGames.map(game=><GameCard key={game.id} game={game}/>)}</div></div>}
              {publicListings.length > 0 && <div><h3 className="mb-3 text-sm font-bold text-white">{tr('Products','المنتجات')}</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{publicListings.map(listing=><ListingCard key={listing.id} listing={listing} lang={lang}/>)}</div></div>}
              {matchingGames.length === 0 && publicListings.length === 0 && <EmptyPanel title={tr('No matching results','لا توجد نتائج مطابقة')} description={tr('Try a different name or search term.','جرّب اسماً أو عبارة بحث مختلفة.')}/>}
            </div>}
      </section>}

      {isAuth && <div className="vortex-card mx-auto max-w-md p-6 md:p-8"><div className="mb-6 flex items-center gap-3"><LockKeyhole className="text-vortex-red"/><span className="text-xs text-vortex-muted">{key==='forgot-password'?tr('PASSWORD RECOVERY PREVIEW','معاينة استعادة كلمة المرور'):tr('ACCOUNT ACCESS PREVIEW','معاينة تسجيل الدخول')}</span></div><label className="mb-2 block text-xs text-vortex-muted">{tr('Email address','البريد الإلكتروني')}</label><input type="email" disabled placeholder={tr('name@example.com','أدخل بريدك الإلكتروني')} aria-label={tr('Email address','البريد الإلكتروني')} className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm opacity-60"/>{key!=='forgot-password' && <><label className="mb-2 mt-4 block text-xs text-vortex-muted">{tr('Password','كلمة المرور')}</label><input type="password" disabled placeholder="••••••••" aria-label={tr('Password','كلمة المرور')} className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm opacity-60"/></>}<p className="mt-5 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs leading-5 text-vortex-muted">{key==='forgot-password'?tr('Password recovery is not connected in this preview. No email will be sent and no account data will be changed.','استعادة كلمة المرور غير متصلة في هذه المعاينة. لن يتم إرسال بريد إلكتروني أو تغيير بيانات أي حساب.'):tr('Account access is not active in this preview. Public signup remains gated until the isolated test environment is ready.','تسجيل الدخول غير مفعّل في هذه المعاينة. سيظل إنشاء الحسابات العامة متوقفاً حتى تجهيز بيئة اختبار مستقلة.')}</p><Link href={key==='register'?'/login':key==='forgot-password'?'/login':'/forgot-password'} className="mt-5 block text-center text-sm text-white underline underline-offset-4">{key==='register'?tr('Back to login','العودة إلى تسجيل الدخول'):key==='forgot-password'?tr('Back to login','العودة إلى تسجيل الدخول'):tr('Forgot your password?','نسيت كلمة المرور؟')}</Link>{key==='login' && <Link href="/register" className="mt-3 block text-center text-sm text-vortex-muted underline underline-offset-4">{tr('Create an account','إنشاء حساب')}</Link>}</div>}

      {isCart && <EmptyPanel title={tr('Cart is not enabled yet','سلة المشتريات غير مفعّلة بعد')} description={tr('Cart storage and order submission are not connected yet. No item or payment is being stored from this page.','تخزين السلة وإرسال الطلبات غير متصلين حالياً. لا يتم حفظ أي عنصر أو تنفيذ أي دفع من هذه الصفحة.')}/>}

      {isCheckout && <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="space-y-5">
          <div className="vortex-card p-5"><SectionHeading eyebrow={tr('STEP 01 / ORDER REVIEW','الخطوة ١ / مراجعة الطلب')} title={tr('Order summary','ملخص الطلب')} description={tr('Each order item will retain its assigned seller and commission snapshot.','سيحتفظ كل عنصر في الطلب بالبائع المخصص له وبيانات العمولة وقت إنشاء الطلب.')}/><EmptyPanel title={tr('No order items to display','لا توجد عناصر للعرض')} description={tr('Your selected listings will appear here with item price, seller identity and quantity.','ستظهر العروض التي اخترتها هنا مع السعر وبيانات البائع والكمية.')}/></div>
          <div className="vortex-card p-5"><SectionHeading eyebrow={tr('STEP 02 / MANUAL TRANSFER','الخطوة ٢ / التحويل اليدوي')} title={tr('Transfer instructions','تعليمات التحويل')} description={tr('VORTEX will show the configured operator transfer destination after it is safely added to settings.','ستظهر وجهة التحويل المعتمدة بعد إضافتها بأمان إلى الإعدادات.')}/><div className="space-y-3"><div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="text-xs text-vortex-muted">{tr('Etisalat Cash','اتصالات كاش')}</p>
              <a href={`tel:${siteConfig.contact.phone}`} className="mt-2 inline-flex text-sm font-semibold text-white hover:text-vortex-red">{siteConfig.contact.phone}</a>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="text-xs text-vortex-muted">InstaPay</p>
              <a href={siteConfig.contact.instapayUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center text-sm font-semibold text-white hover:text-vortex-red">{tr('Open transfer link','فتح رابط التحويل')} <ArrowUpRight className="ms-2 h-4 w-4"/></a>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="text-xs text-vortex-muted">{tr('Support email','بريد الدعم')}</p>
              <a href={`mailto:${siteConfig.contact.email}`} className="mt-2 inline-flex break-all text-sm font-semibold text-white hover:text-vortex-red">{siteConfig.contact.email}</a>
            </div><div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4"><p className="text-xs text-vortex-muted">{tr('Payment status','حالة الدفع')}</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white"><Clock3 className="h-4 w-4 text-vortex-red"/>{tr('Awaiting transfer','في انتظار التحويل')}</p></div></div></div>
        </section>
        <aside className="h-fit vortex-card p-5"><SectionHeading eyebrow={tr('STEP 03 / SUBMISSION','الخطوة ٣ / إرسال البيانات')} title={tr('Transfer reference','مرجع التحويل')} description={tr('Enter the reference from your transfer receipt when this workflow is connected.','أدخل المرجع الموجود في إيصال التحويل بعد تفعيل هذه الخطوة.')}/><label className="mb-2 block text-xs text-vortex-muted">{tr('Transfer reference','مرجع التحويل')}</label><input disabled placeholder={tr('Available after checkout is enabled','سيتاح بعد تفعيل إتمام الطلب')} className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-xs text-white opacity-60"/><label className="mb-2 mt-4 block text-xs text-vortex-muted">{tr('Receipt attachment','إرفاق الإيصال')}</label><div className="rounded-lg border border-dashed border-white/15 px-4 py-6 text-center text-xs text-vortex-muted">{tr('Receipt upload will be enabled with private storage and access controls.','سيتم تفعيل رفع الإيصال مع التخزين الخاص وضوابط الوصول.')}</div><div className="mt-5 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs leading-5 text-vortex-muted">{tr('Do not transfer yet: this checkout preview cannot create an order or show a verified amount. Once order creation is enabled, transfer only against the exact order reference and amount. A receipt screenshot never confirms payment; an authorized operator must verify the actual incoming funds.','لا تحوّل أموالاً الآن: معاينة إتمام الطلب لا تنشئ طلباً ولا تعرض مبلغاً معتمداً. بعد تفعيل إنشاء الطلبات، حوّل فقط مقابل رقم الطلب والمبلغ المحدد. صورة الإيصال لا تؤكد الدفع؛ يجب على مسؤول مخوّل التحقق من وصول المبلغ فعلياً.')}</div><button disabled className="vortex-button-primary mt-5 w-full">{tr('Submit for manual review · Disabled','إرسال للمراجعة اليدوية · غير متاح')}</button></aside>
      </div>}

      {isCheckoutResult && <section className="mx-auto max-w-2xl">
        <div className="vortex-card p-6 md:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-vortex-red/25 bg-vortex-red/[0.07]">
            <Clock3 className="h-5 w-5 text-vortex-red" />
          </div>
          <p className="tech-label mt-6 text-vortex-red">{tr('CHECKOUT STATUS / PREVIEW','حالة إتمام الطلب / معاينة')}</p>
          <h2 className="mt-3 text-xl font-bold text-white">{key === 'checkout-success' ? tr('Confirmation is not active yet','التأكيد غير مفعّل حالياً') : tr('No checkout action was performed','لم يتم تنفيذ إجراء لإتمام الطلب')}</h2>
          <p className="mt-3 text-sm leading-7 text-vortex-muted">{key === 'checkout-success'
            ? tr('This is a preview route only. No order is confirmed and no payment has been received. A real confirmation must come from a verified server-side payment review.','هذا مسار للمعاينة فقط. لم يتم تأكيد أي طلب ولم يتم استلام أي دفعة. يجب أن يأتي التأكيد الفعلي من مراجعة موثقة للدفع على الخادم.')
            : tr('This is a preview route only. No payment was processed and no order status was changed.','هذا مسار للمعاينة فقط. لم تتم معالجة أي دفعة ولم تتغير حالة أي طلب.')}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/marketplace" className="vortex-button-primary inline-flex h-11 items-center justify-center px-5 text-sm">{tr('Return to marketplace','العودة إلى السوق')}</Link>
            <Link href="/orders" className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 px-5 text-sm text-white">{tr('View my orders','عرض طلباتي')}</Link>
          </div>
        </div>
      </section>}

      {isBuyerArea && (
        <section className="space-y-6">
          {!buyerAuth ? (
            <div className="vortex-card mx-auto max-w-2xl p-7 text-center">
              <LockKeyhole className="mx-auto h-8 w-8 text-vortex-red" />
              <h2 className="mt-4 text-lg font-bold text-white">{tr('Sign in to access your account', 'سجّل الدخول للوصول إلى حسابك')}</h2>
              <p className="mt-2 text-sm leading-6 text-vortex-muted">{tr('Private account information is shown only after a verified session is available.', 'لا تظهر بيانات الحساب الخاصة إلا بعد التحقق من جلسة تسجيل الدخول.')}</p>
              <Link href="/login" className="vortex-button-primary mt-5 inline-flex h-11 items-center justify-center px-5 text-sm">{tr('Sign in', 'تسجيل الدخول')}</Link>
            </div>
          ) : (
            <>
              <section>
                <SectionHeading eyebrow={tr('ACCOUNT','الحساب')} title={tr('Account workspace','مساحة حسابك')} description={tr('Use these shortcuts to move between your private account areas.','استخدم الاختصارات للتنقل بين أقسام حسابك الخاصة.')}/>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tiles.filter((tile) => tile.href !== '/orders').map((tile) => {const Icon=tile.icon;return <Link key={tile.href} href={tile.href} className="vortex-card group p-5 transition-colors hover:border-vortex-red/40"><Icon className="h-5 w-5 text-vortex-red"/><h2 className="mt-4 font-semibold text-white group-hover:text-vortex-red">{tile.title}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{tile.description}</p><ArrowUpRight className="mt-5 h-4 w-4 text-vortex-red"/></Link>;})}
                </div>
              </section>
              {key === 'profile' && (
                <section className="vortex-card max-w-2xl p-6">
                  <h2 className="text-base font-bold text-white">{tr('Verified account details','بيانات الحساب الموثقة')}</h2>
                  {accountDataFailed ? <p role="alert" className="mt-3 text-sm text-vortex-muted">{tr('Account details could not be loaded.','تعذر تحميل بيانات الحساب.')}</p> : <><p className="mt-4 text-xs text-vortex-muted">{tr('Sign-in email','بريد تسجيل الدخول')}</p><p className="mt-2 break-all text-sm font-medium text-white">{accountEmail ?? tr('No email is available for this session.','لا يوجد بريد متاح لهذه الجلسة.')}</p></>}
                  <p className="mt-5 rounded-lg border border-white/10 p-3 text-xs leading-5 text-vortex-muted">{tr('Profile editing is not enabled yet. No changes are being simulated or saved.', 'تعديل الملف الشخصي غير متاح حالياً. لا يتم محاكاة أي تغييرات أو حفظها.')}</p>
                </section>
              )}
              {key === 'wishlist' && <EmptyPanel title={tr('Saved items are not enabled yet','ميزة العناصر المحفوظة غير مفعّلة بعد')} description={tr('The current database has no wishlist storage, so this page will not claim that items have been saved.', 'قاعدة البيانات الحالية لا تحتوي على تخزين لقائمة المحفوظات، لذلك لن ندّعي حفظ أي عناصر.')}/>}
              {key === 'settings' && <EmptyPanel title={tr('Account preferences are not connected','تفضيلات الحساب غير متصلة')} description={tr('No preference controls are shown until they can be securely saved and loaded for your account.', 'لن نعرض أدوات تفضيلات قبل إمكانية حفظها وتحميلها بأمان لحسابك.')}/>}
              {key === 'notifications' && <EmptyPanel title={tr('Notifications are not connected yet','الإشعارات غير متصلة بعد')} description={tr('Order and account notifications will appear after the notification service is implemented.', 'ستظهر إشعارات الطلبات والحساب بعد تنفيذ خدمة الإشعارات.')}/>}
              {key === 'addresses' && <EmptyPanel title={tr('Addresses are not required for current digital listings','العناوين غير مطلوبة للعروض الرقمية الحالية')} description={tr('The marketplace currently focuses on digital goods and services. No address records are collected here.', 'يركز السوق حالياً على المنتجات والخدمات الرقمية، ولا يتم جمع عناوين في هذا القسم.')}/>}
            </>
          )}
        </section>
      )}

      {isSellerArea && <><nav aria-label={tr('Seller sections','أقسام البائع')} className="flex gap-2 overflow-x-auto pb-2">{sellerTabs.map(tab=><Link key={tab} href={`/seller/${tab}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs ${sellerSection===tab?'border-vortex-red/50 bg-vortex-red/10 text-white':'border-white/10 text-vortex-muted'}`}>{sellerTabLabels[lang][tab as keyof typeof sellerTabLabels.en]}</Link>)}</nav><section><SectionHeading eyebrow={tr('SELLER CENTER','مركز البائع')+' / '+sellerTabLabels[lang][sellerSection as keyof typeof sellerTabLabels.en]} title={title} description={description}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Metric label={tr('Gross sales','إجمالي المبيعات')} help={tr('Connected to verified order items','مرتبط بعناصر الطلبات المعتمدة')}/><Metric label={tr('Platform commission','عمولة المنصة')} help={tr('Snapshotted per order item','تُحفظ لكل عنصر عند إنشاء الطلب')}/><Metric label={tr('Paid to you','ما تم دفعه لك')} help={tr('Recorded manual payouts','التحويلات اليدوية المسجلة')}/><Metric label={tr('Outstanding payable','المستحقات المتبقية')} help={tr('Reconciled amount not yet paid','المبلغ المطابق الذي لم يُدفع بعد')}/></div></section>
        {sellerSection==='earnings' && <section className="vortex-card p-5"><SectionHeading eyebrow={tr('EARNINGS BREAKDOWN','تفاصيل الأرباح')} title={tr('How your payable is calculated','طريقة حساب مستحقاتك')} description={tr('Every completed and financially reconciled order item contributes to your seller statement.','يساهم كل عنصر طلب مكتمل وتمت مطابقته مالياً في كشف مستحقاتك.')}/><div className="grid gap-3 sm:grid-cols-3">{[[tr('Gross item value','إجمالي قيمة المنتجات')],[tr('Less platform commission','يُخصم منها عمولة المنصة')],[tr('Net seller payable','صافي مستحقات البائع')]].map(([label])=><div key={label} className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 text-lg font-bold text-white">—</p></div>)}</div></section>}
        {sellerSection==='payouts' && <section className="vortex-card p-5"><SectionHeading eyebrow={tr('PAYOUT HISTORY','سجل المستحقات')} title={tr('Manual payout records','سجلات التحويلات اليدوية')} description={tr('A payout may cover multiple orders or pay one order in several batches. Every allocation will be traceable.','قد يغطي التحويل الواحد عدة طلبات، أو يُسدد طلباً واحداً على دفعات. وسيكون كل توزيع قابلاً للتتبع.')}/><EmptyPanel title={tr('No payout records','لا توجد تحويلات مسجلة')} description={tr('Payout date, transfer reference, proof and order-level allocations will be shown here when available.','سيظهر هنا تاريخ التحويل ومرجعه وإثباته وتوزيعه على الطلبات عند توفر البيانات.')}/></section>}
        {sellerSection==='orders' && <EmptyPanel title={tr('No assigned orders','لا توجد طلبات مسندة إليك')} description={tr('Assigned seller, acceptance, work start and completion events will be recorded on each order.','سيتم تسجيل البائع المسؤول وقبول الطلب وبدء التنفيذ وإتمامه لكل طلب.')}/>}
        {sellerSection==='products' && <EmptyPanel title={tr('No listings yet','لا توجد منتجات بعد')} description={tr('Your products will appear here after seller approval and listing creation are enabled.','ستظهر منتجاتك هنا بعد اعتماد حساب البائع وتفعيل إنشاء العروض.')}/>}
        {!['earnings','payouts','orders','products'].includes(sellerSection) && <EmptyPanel title={tr('Seller workspace ready','مساحة البائع جاهزة')} description={tr('This section will load seller-owned records and expose only actions authorized for your account.','سيعرض هذا القسم سجلات متجرك، ولن يتيح إلا الإجراءات المصرح بها لحسابك.')}/>}
      </>}

      {isDetail && <div className="grid gap-4 lg:grid-cols-3"><article className="vortex-card p-6 lg:col-span-2"><p className="font-mono text-[10px] font-bold tracking-[0.18em] text-cyan-200">{tr('DETAIL PAGE','تفاصيل العنصر')}</p><h2 className="mt-3 text-xl font-bold text-white">{title}</h2><p className="mt-3 text-sm leading-7 text-vortex-muted">{tr('This route is prepared for a validated database record. Published content, seller identity, availability and purchase terms will be loaded from the server.','هذه الصفحة مجهزة لعرض سجل موثوق من قاعدة البيانات. سيتم تحميل المحتوى المنشور وهوية البائع والتوفر وشروط الشراء من الخادم.')}</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{(ar?['نظرة عامة','تفاصيل العرض','بيانات البائع','الشروط والتنفيذ']:['Overview','Listing details','Seller information','Terms and fulfilment']).map(label=><div key={label} className="rounded-lg border border-white/10 p-4"><p className="text-sm font-semibold text-white">{label}</p><p className="mt-2 text-xs text-vortex-muted">{tr('Content section reserved','هذا القسم مخصص لبيانات العنصر')}</p></div>)}</div></article><aside className="vortex-card h-fit p-6"><ShieldCheck className="h-5 w-5 text-vortex-red"/><h3 className="mt-3 font-semibold text-white">{tr('Marketplace safeguards','ضوابط حماية السوق')}</h3><ul className="mt-4 space-y-3 text-xs leading-5 text-vortex-muted">{(ar?['العروض المنشورة فقط','التحقق من ملكية البائع','التحقق من الطلب على الخادم','تسجيل تغييرات الحالة']:['Published records only','Seller ownership checks','Server-side order validation','Audited status changes']).map(item=><li key={item}>— {item}</li>)}</ul></aside></div>}

      {!isGames && !isCollection && !isAuth && !isCart && !isCheckout && !isBuyerArea && !isDetail && !isSellerArea && <div className="grid gap-3 md:grid-cols-3">{[[tr('Secure by design','مصمم مع مراعاة الأمان'),ShieldCheck],[tr('Built for gamers','صُمم للاعبين'),Users],[tr('Focused performance','أداء سريع'),Zap]].map(([label,Icon])=>{const Glyph=Icon as typeof ShieldCheck;return <div key={String(label)} className="vortex-card p-5"><Glyph className="h-5 w-5 text-vortex-red"/><h2 className="mt-4 font-semibold text-white">{String(label)}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{tr('This section is prepared for its future data and authenticated workflow.','هذا القسم مجهز لبياناته المستقبلية وإجراءاته التي تتطلب تسجيل الدخول.')}</p></div>})}</div>}

    </div>
  </div>;
}
