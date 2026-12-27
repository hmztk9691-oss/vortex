import { Link } from '@/i18n/navigation';
import { games } from '@/lib/mock-data';
import { GameCard } from '@/components/marketplace/game-card';
import {
  Search, ShieldCheck, Zap, Users, ArrowUpRight, LockKeyhole,
  ShoppingBag, Package, Clock3, ClipboardList, UserRound, Settings,
  Heart, Bell, MapPin
} from 'lucide-react';

type Props = { locale: string; segments: string[] };
type Tile = { title: string; description: string; href?: string; icon: typeof ShoppingBag };

const copy = {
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
    'checkout-success':['Order received','Your order summary will appear here after a verified checkout.'],
    'checkout-cancel':['Checkout cancelled','No payment was taken in this preview.'],
    about:['About VORTEX','A gaming marketplace built around discovery and safer transactions.'],
    contact:['Contact','Reach the VORTEX support team.'],
    terms:['Terms of service','Read the rules that govern use of the marketplace.'],
    privacy:['Privacy policy','Understand how account and marketplace data should be handled.'],
    help:['Help center','Find guidance for accounts, orders, sellers and payments.'],
    notFound:['Page preview','This route is reserved for a future VORTEX feature.']
  },
  ar: {
    marketplace:['السوق','اكتشف المنتجات الرقمية والشحن والعناصر وخدمات الألعاب.'],
    games:['الألعاب','اختر لعبة لاستكشاف المنتجات المرتبطة بها.'],
    categories:['التصنيفات','تصفح المنتجات حسب نوع الخدمة أو طريقة اللعب.'],
    offers:['العروض المميزة','اكتشف العروض المختارة من بائعي السوق.'],
    community:['المجتمع','مساحة تجمع اللاعبين والبائعين والنقاشات.'],
    search:['نتائج البحث','ابحث في الألعاب والمنتجات والبائعين.'],
    cart:['سلة المشتريات','راجع العناصر قبل الانتقال لإتمام الطلب.'],
    checkout:['إتمام الطلب بالتحويل اليدوي','راجع طلبك وأرسل مرجع التحويل للمراجعة اليدوية.'],
    login:['مرحباً بعودتك','سجل الدخول للمتابعة إلى حساب VORTEX.'],
    register:['إنشاء حساب','انضم إلى سوق الألعاب.'],
    dashboard:['لوحة حسابك','نظرة عامة على حسابك والاختصارات المهمة.'],
    profile:['ملفك الشخصي','إدارة بيانات الحساب والملف العام.'],
    orders:['طلباتي','تابع مشترياتك وحالة الطلبات.'],
    wishlist:['العناصر المحفوظة','احتفظ بالمنتجات التي قد تحتاجها لاحقاً.'],
    seller:['مركز البائع','إدارة المنتجات وتنفيذ الطلبات والمستحقات.'],
    settings:['إعدادات الحساب','إدارة تفضيلات الحساب وإعدادات الأمان.'],
    notifications:['الإشعارات','تحديثات الطلبات ونشاط الحساب وأخبار السوق.'],
    addresses:['العناوين المحفوظة','إدارة بيانات التوصيل والفوترة عند الحاجة.'],
    'forgot-password':['استعادة كلمة المرور','ابدأ خطوات استعادة الوصول إلى حسابك.'],
    'checkout-success':['تم استلام الطلب','ستظهر تفاصيل الطلب بعد إتمام عملية دفع موثقة.'],
    'checkout-cancel':['تم إلغاء الدفع','لم يتم تنفيذ أي عملية دفع في المعاينة.'],
    about:['عن VORTEX','سوق للألعاب يركز على سهولة الاكتشاف والمعاملات الأكثر أماناً.'],
    contact:['تواصل معنا','تواصل مع فريق دعم VORTEX.'],
    terms:['شروط الاستخدام','راجع القواعد المنظمة لاستخدام السوق.'],
    privacy:['سياسة الخصوصية','تعرف على طريقة التعامل مع بيانات الحساب والسوق.'],
    help:['مركز المساعدة','إرشادات للحسابات والطلبات والبائعين والمدفوعات.'],
    notFound:['معاينة صفحة','هذا المسار مخصص لوظيفة مستقبلية في VORTEX.']
  }
} as const;

const sellerTabs = ['dashboard','products','orders','earnings','payouts','profile','settings'];
const sellerDescriptions: Record<string,string> = {
  dashboard:'A focused overview of your seller activity and next actions.',
  products:'Create, review and maintain your published marketplace listings.',
  orders:'Track assigned orders and fulfilment milestones.',
  earnings:'Understand gross sales, platform commission and your payable balance.',
  payouts:'Review manual seller payouts and their order-level allocations.',
  profile:'Manage your public store identity and seller information.',
  settings:'Manage seller preferences and account security.'
};
const buyerTiles: Tile[] = [
  {title:'My orders',description:'Track progress, seller assignment and order history.',href:'/orders',icon:Package},
  {title:'Saved items',description:'Return to listings you want to review later.',href:'/wishlist',icon:Heart},
  {title:'Profile',description:'Manage your account details and public identity.',href:'/profile',icon:UserRound},
  {title:'Notifications',description:'Review order and account updates.',href:'/notifications',icon:Bell},
  {title:'Addresses',description:'Keep delivery details ready when a listing needs them.',href:'/addresses',icon:MapPin},
  {title:'Settings',description:'Manage preferences and account security.',href:'/settings',icon:Settings}
];

function SectionHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {
  return <div className="mb-5"><p className="tech-label text-vortex-red">{eyebrow}</p><h2 className="mt-3 text-xl font-bold text-white">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p></div>;
}
function EmptyPanel({title,description}:{title:string;description:string}) {
  return <div className="rounded-xl border border-white/[0.08] bg-white/[0.015] px-5 py-10 text-center"><div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04]"><ClipboardList className="h-5 w-5 text-vortex-muted"/></div><h3 className="text-sm font-semibold text-white">{title}</h3><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-vortex-muted">{description}</p></div>;
}
function Metric({label,help}:{label:string;help:string}) {
  return <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 font-display text-2xl font-black text-white">—</p><p className="mt-2 text-[11px] leading-4 text-vortex-muted">{help}</p></div>;
}

export function StoreSectionPage({locale,segments}:Props) {
  const lang = locale === 'ar' ? 'ar' : 'en';
  const key = segments[0] ?? 'notFound';
  const data = copy[lang][key as keyof typeof copy.en] ?? copy[lang].notFound;
  const sub = segments[1] ?? '';
  const title = sub ? sub.replaceAll('-',' ') : data[0];
  const description = key === 'seller' && sub ? (sellerDescriptions[sub] ?? sellerDescriptions.dashboard) : data[1];
  const isGames = key === 'games' && !sub;
  const isCollection = ['marketplace','offers','search','categories'].includes(key);
  const isAuth = ['login','register','forgot-password'].includes(key);
  const isCart = key === 'cart';
  const isCheckout = key === 'checkout';
  const isBuyerArea = ['dashboard','profile','orders','wishlist','settings','notifications','addresses'].includes(key);
  const isSellerArea = key === 'seller' && Boolean(sub);
  const sellerSection = isSellerArea && sellerTabs.includes(sub) ? sub : 'dashboard';
  const isDetail = ['games','products','product','sellers','categories','community'].includes(key) && Boolean(sub);
  const collectionTiles = [
    ['Digital accounts','Browse account listings with clear seller and listing details.','digital-accounts'],
    ['Top-ups & gift cards','Explore game currency and digital balance products.','top-ups'],
    ['Gaming services','Compare player services and fulfilment terms.','gaming-services'],
    ['Items & collectibles','Discover in-game items and collectible listings.','items']
  ];
  return <div className="min-h-[70vh]">
    <section className="border-b border-white/[0.06] bg-grid-dots">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
        <p className="tech-label mb-3 text-vortex-red">VORTEX / {key.toUpperCase()}</p>
        <h1 className="font-display text-3xl font-black capitalize text-white md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted md:text-base">{description}</p>
        {['marketplace','search'].includes(key) && <form action="/search" className="mt-7 flex max-w-xl gap-2">
          <input name="q" placeholder="Search games, products or sellers" className="h-12 min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-4 text-sm text-white outline-none focus:border-vortex-red"/>
          <button className="h-12 rounded-lg bg-vortex-red px-5 text-sm font-bold text-white"><Search className="me-2 inline h-4 w-4"/>Search</button>
        </form>}
      </div>
    </section>

    <div className="mx-auto max-w-7xl space-y-9 px-4 py-9 sm:px-6 lg:px-8">
      {isGames && <section><SectionHeading eyebrow="DISCOVER" title="Explore games" description="Choose a title to view its available marketplace categories and listings."/><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{games.map(game=><GameCard key={game.id} game={game} label={lang === "ar" ? "اكتشف اللعبة" : "Explore game"}/>)}</div></section>}

      {isCollection && <><div className="flex flex-wrap gap-2">{[['All','/marketplace'],['Accounts','/categories/digital-accounts'],['Top-ups','/categories/top-ups'],['Items','/categories/items'],['Services','/categories/gaming-services']].map(([item,href],index)=><Link key={item} href={href} className={`rounded-full border px-4 py-2 text-xs transition-colors ${index===0?'border-vortex-red/50 bg-vortex-red/10 text-white':'border-white/10 text-vortex-muted hover:border-vortex-yellow/40 hover:text-white'}`}>{item}</Link>)}</div><section><SectionHeading eyebrow="BROWSE MARKETPLACE" title="Explore categories" description="Category cards are structural placeholders until real catalogue records are connected."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{collectionTiles.map(([name,desc,slug],i)=><Link key={slug} href={`/categories/${slug}`} className="group rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 transition-colors hover:border-vortex-yellow/35"><span className="font-display text-sm font-bold text-vortex-yellow">0{i+1}</span><h2 className="mt-5 font-semibold text-white group-hover:text-vortex-yellow">{name}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{desc}</p><p className="mt-5 tech-label text-vortex-muted">EXPLORE CATEGORY →</p></Link>)}</div></section><EmptyPanel title="Listings will appear here" description="Published listings will be loaded from the marketplace API. No sample stock or prices are presented as real inventory."/></>}

      {isAuth && <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8"><div className="mb-6 flex items-center gap-3"><LockKeyhole className="text-vortex-red"/><span className="text-xs text-vortex-muted">AUTHENTICATION PREVIEW</span></div><label className="mb-2 block text-xs text-vortex-muted">Email address</label><input type="email" disabled placeholder="name@example.com" className="mb-4 h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm opacity-60"/><label className="mb-2 block text-xs text-vortex-muted">Password</label><input type="password" disabled placeholder="••••••••" className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm opacity-60"/><p className="mt-5 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs leading-5 text-vortex-muted">Authentication controls are not active in this preview. Public signup remains gated until the isolated test environment is ready.</p><Link href={key==='login'?'/register':'/login'} className="mt-5 block text-center text-sm text-white underline underline-offset-4">{key==='login'?'Create an account':'Back to login'}</Link></div>}

      {isCart && <EmptyPanel title="Your cart is empty" description="Add a published listing to review its seller, quantity and order total here."/>}

      {isCheckout && <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="space-y-5"><div className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><SectionHeading eyebrow="STEP 01 / ORDER REVIEW" title="Order summary" description="Each order item will retain its assigned seller and commission snapshot."/><EmptyPanel title="No order items to display" description="Your selected listings will appear here with item price, seller identity and quantity."/></div>
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><SectionHeading eyebrow="STEP 02 / MANUAL TRANSFER" title="Transfer instructions" description="VORTEX will show the configured operator transfer destination after it is safely added to settings."/><div className="space-y-3"><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Transfer destination</p><p className="mt-2 text-sm font-semibold text-white">Not configured yet</p><p className="mt-1 text-xs text-vortex-muted">No phone number or InstaPay handle has been published.</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Payment status</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white"><Clock3 className="h-4 w-4 text-vortex-yellow"/> Awaiting transfer</p></div></div></div></section>
        <aside className="h-fit rounded-xl border border-white/10 bg-white/[0.02] p-5"><SectionHeading eyebrow="STEP 03 / SUBMISSION" title="Transfer reference" description="Enter the reference from your transfer receipt when this workflow is connected."/><label className="mb-2 block text-xs text-vortex-muted">Transfer reference</label><input disabled placeholder="Available after checkout is enabled" className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-xs text-white opacity-60"/><label className="mb-2 mt-4 block text-xs text-vortex-muted">Receipt attachment</label><div className="rounded-lg border border-dashed border-white/15 px-4 py-6 text-center text-xs text-vortex-muted">Receipt upload will be enabled with private storage and access controls.</div><div className="mt-5 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs leading-5 text-vortex-muted">A submitted screenshot does not confirm payment. An authorized operator must verify the incoming transfer against the actual account before an order is marked paid.</div><button disabled className="mt-5 h-11 w-full cursor-not-allowed rounded-lg bg-vortex-red/50 text-sm font-bold text-white/60">Submit for manual review · Disabled</button></aside>
      </div>}

      {isBuyerArea && <><section><SectionHeading eyebrow="ACCOUNT" title="Account workspace" description="Your account pages are ready for authenticated profile, order and preference data."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{buyerTiles.map(tile=>{const Icon=tile.icon;return <Link key={tile.href} href={tile.href!} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 transition-colors hover:border-vortex-red/40"><Icon className="h-5 w-5 text-vortex-red"/><h2 className="mt-4 font-semibold text-white">{tile.title}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{tile.description}</p><ArrowUpRight className="mt-5 h-4 w-4 text-vortex-red"/></Link>})}</div></section>{key==='orders'?<EmptyPanel title="No orders to show" description="Your purchases and their status timelines will appear here after authenticated order data is connected."/>:key==='wishlist'?<EmptyPanel title="No saved listings" description="Saved products will appear here when the wishlist feature is connected."/>:null}</>}

      {isSellerArea && <><nav aria-label="Seller sections" className="flex gap-2 overflow-x-auto pb-2">{sellerTabs.map(tab=><Link key={tab} href={`/seller/${tab}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs capitalize ${sellerSection===tab?'border-vortex-red/50 bg-vortex-red/10 text-white':'border-white/10 text-vortex-muted'}`}>{tab}</Link>)}</nav><section><SectionHeading eyebrow={`SELLER CENTER / ${sellerSection.toUpperCase()}`} title={sellerSection.replaceAll('-',' ')} description={description}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Metric label="Gross sales" help="Connected to verified order items"/><Metric label="Platform commission" help="Snapshotted per order item"/><Metric label="Paid to you" help="Recorded manual payouts"/><Metric label="Outstanding payable" help="Reconciled amount not yet paid"/></div></section>
        {sellerSection==='earnings' && <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><SectionHeading eyebrow="EARNINGS BREAKDOWN" title="How your payable is calculated" description="Every completed and financially reconciled order item contributes to your seller statement."/><div className="grid gap-3 sm:grid-cols-3"><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Gross item value</p><p className="mt-3 text-lg font-bold text-white">—</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Less platform commission</p><p className="mt-3 text-lg font-bold text-white">—</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Net seller payable</p><p className="mt-3 text-lg font-bold text-white">—</p></div></div></section>}
        {sellerSection==='payouts' && <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><SectionHeading eyebrow="PAYOUT HISTORY" title="Manual payout records" description="A payout may cover multiple orders or pay one order in several batches. Every allocation will be traceable."/><EmptyPanel title="No payout records" description="Payout date, transfer reference, proof and order-level allocations will be shown here when available."/></section>}
        {sellerSection==='orders' && <EmptyPanel title="No assigned orders" description="Assigned seller, acceptance, work start and completion events will be recorded on each order."/>}
        {sellerSection==='products' && <EmptyPanel title="No listings yet" description="Your products will appear here after seller approval and listing creation are enabled."/>}
        {!['earnings','payouts','orders','products'].includes(sellerSection) && <EmptyPanel title="Seller workspace ready" description="This section will load seller-owned records and expose only actions authorized for your account."/>}
      </>}

      {isDetail && <div className="grid gap-4 lg:grid-cols-3"><article className="rounded-xl border border-white/10 bg-white/[0.02] p-6 lg:col-span-2"><p className="tech-label text-vortex-red">DETAIL PAGE</p><h2 className="mt-3 text-xl font-bold capitalize text-white">{title}</h2><p className="mt-3 text-sm leading-7 text-vortex-muted">This route is prepared for a validated database record. Published content, seller identity, availability and purchase terms will be loaded from the server.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{['Overview','Listing details','Seller information','Terms and fulfilment'].map(label=><div key={label} className="rounded-lg border border-white/10 p-4"><p className="text-sm font-semibold text-white">{label}</p><p className="mt-2 text-xs text-vortex-muted">Content section reserved</p></div>)}</div></article><aside className="h-fit rounded-xl border border-white/10 p-6"><ShieldCheck className="h-5 w-5 text-vortex-red"/><h3 className="mt-3 font-semibold text-white">Marketplace safeguards</h3><ul className="mt-4 space-y-3 text-xs leading-5 text-vortex-muted"><li>— Published records only</li><li>— Seller ownership checks</li><li>— Server-side order validation</li><li>— Audited status changes</li></ul></aside></div>}

      {!isGames && !isCollection && !isAuth && !isCart && !isCheckout && !isBuyerArea && !isDetail && !isSellerArea && <div className="grid gap-3 md:grid-cols-3">{[['Secure by design',ShieldCheck],['Built for gamers',Users],['Focused performance',Zap]].map(([label,Icon])=>{const Glyph=Icon as typeof ShieldCheck;return <div key={String(label)} className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><Glyph className="h-5 w-5 text-vortex-red"/><h2 className="mt-4 font-semibold text-white">{String(label)}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">This section is prepared for its future data and authenticated workflow.</p></div>})}</div>}
      <div className="rounded-lg border border-white/[0.07] p-4 text-xs leading-5 text-vortex-muted">PREVIEW MODE · No real inventory, payment verification, seller balance or financial transaction is performed here.</div>
    </div>
  </div>;
}
