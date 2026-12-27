import { Link } from '@/i18n/navigation';
import { games } from '@/lib/mock-data';
import { GameCard } from '@/components/marketplace/game-card';
import { Search, ShieldCheck, Zap, Users, ArrowUpRight, LockKeyhole } from 'lucide-react';

type Props = { locale: string; segments: string[] };
const copy = {
  en: {
    marketplace:['Marketplace','Explore digital goods, accounts, top-ups and gaming services.'],
    games:['Games','Choose a game to explore its marketplace.'],
    categories:['Categories','Browse products by the way you play.'],
    offers:['Featured offers','Discover selected deals from marketplace sellers.'],
    community:['Community','A place for gamers, sellers and discussions.'],
    search:['Search results','Search across games, products and sellers.'],
    cart:['Your cart','Review items before moving to checkout.'],
    checkout:['Checkout','Review your order and payment method.'],
    login:['Welcome back','Sign in to continue to your VORTEX account.'],
    register:['Create your account','Join the gaming marketplace.'],
    dashboard:['Your dashboard','Your account overview and shortcuts.'],
    profile:['Your profile','Manage your public profile and account details.'],
    orders:['Your orders','Track purchases and order progress.'],
    wishlist:['Saved items','Keep track of products you may want later.'],
    seller:['Become a seller','Apply to list products and services on VORTEX.'],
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
    marketplace:['السوق','اكتشف المنتجات الرقمية والحسابات والشحن وخدمات الألعاب.'],
    games:['الألعاب','اختر لعبة لاستكشاف المنتجات المرتبطة بها.'],
    categories:['التصنيفات','تصفح المنتجات حسب نوع الخدمة أو طريقة اللعب.'],
    offers:['العروض المميزة','اكتشف العروض المختارة من بائعي السوق.'],
    community:['المجتمع','مساحة تجمع اللاعبين والبائعين والنقاشات.'],
    search:['نتائج البحث','ابحث في الألعاب والمنتجات والبائعين.'],
    cart:['سلة المشتريات','راجع العناصر قبل الانتقال لإتمام الطلب.'],
    checkout:['إتمام الطلب','راجع تفاصيل طلبك وطريقة الدفع.'],
    login:['مرحباً بعودتك','سجل الدخول للمتابعة إلى حساب VORTEX.'],
    register:['إنشاء حساب','انضم إلى سوق الألعاب.'],
    dashboard:['لوحة حسابك','نظرة عامة على حسابك والاختصارات المهمة.'],
    profile:['ملفك الشخصي','إدارة بيانات الحساب والملف العام.'],
    orders:['طلباتي','تابع مشترياتك وحالة الطلبات.'],
    wishlist:['العناصر المحفوظة','احتفظ بالمنتجات التي قد تحتاجها لاحقاً.'],
    seller:['ابدأ البيع','قدّم طلباً لإضافة منتجاتك وخدماتك إلى VORTEX.'],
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

const samples = [
  {title:'Digital game accounts',desc:'Curated accounts and account-related listings.'},
  {title:'Top-ups & gift cards',desc:'Digital balance and game currency offers.'},
  {title:'Gaming services',desc:'Coaching, boosting and other player services.'},
  {title:'Items & collectibles',desc:'In-game items and collectible listings.'}
];

export function StoreSectionPage({locale,segments}:Props) {
  const lang = locale === 'ar' ? 'ar' : 'en';
  const key = segments[0] ?? 'notFound';
  const data = copy[lang][key as keyof typeof copy.en] ?? copy[lang].notFound;
  const title = segments[1] ? segments[1].replaceAll('-',' ') : data[0];
  const description = data[1];
  const isGames = key === 'games' && !segments[1];
  const isHomeCollection = ['marketplace','offers','search'].includes(key);
  const isAuth = key === 'login' || key === 'register';
  const isCart = key === 'cart' || key === 'checkout';
  const isProfile = ['dashboard','profile','orders','wishlist','settings','notifications','addresses'].includes(key);
  const isSellerWorkspace = key === 'seller' && Boolean(segments[1]);
  const isDetail = ['games','products','product','sellers','categories','community'].includes(key) && Boolean(segments[1]);
  const sellerTabs = ['dashboard','products','orders','earnings','payouts','profile','settings'];
  const sellerSection = isSellerWorkspace ? (sellerTabs.includes(segments[1]) ? segments[1] : 'dashboard') : '';
  return <div className="min-h-[70vh]">
    <section className="border-b border-white/[0.06] bg-grid-dots">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <p className="tech-label text-vortex-red mb-3">VORTEX / {key.toUpperCase()}</p>
        <h1 className="font-display text-3xl md:text-5xl font-black text-white capitalize">{title}</h1>
        <p className="mt-4 max-w-2xl text-vortex-muted leading-7">{description}</p>
        {['marketplace','search'].includes(key) && <form action="/search" className="mt-7 flex max-w-xl gap-2">
          <input name="q" placeholder={lang==='ar'?'ابحث عن لعبة أو منتج أو بائع':'Search games, products or sellers'} className="min-w-0 flex-1 h-12 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm text-white outline-none focus:border-vortex-red"/>
          <button className="h-12 rounded-lg bg-vortex-red px-5 text-sm font-bold text-white"><Search className="inline h-4 w-4 me-2"/>{lang==='ar'?'بحث':'Search'}</button>
        </form>}
      </div>
    </section>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {isGames && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{games.map(g=><GameCard key={g.id} game={g}/>)}</div>}
      {isHomeCollection && <><div className="flex flex-wrap gap-2">{['All','Accounts','Top-ups','Items','Services'].map(x=><span key={x} className="rounded-full border border-white/10 px-4 py-2 text-xs text-vortex-muted">{x}</span>)}</div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{samples.map((s,i)=><article key={s.title} className="glass rounded-xl p-5"><div className="mb-5 h-9 w-9 rounded-lg bg-vortex-red/15 text-vortex-red flex items-center justify-center font-bold">0{i+1}</div><h2 className="font-semibold text-white">{s.title}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{s.desc}</p><p className="mt-5 tech-label text-vortex-muted">DEMO CATEGORY</p></article>)}</div></>}
      {isAuth && <div className="mx-auto max-w-md glass rounded-2xl p-6 md:p-8"><div className="flex items-center gap-3 mb-6"><LockKeyhole className="text-vortex-red"/><span className="text-xs text-vortex-muted">AUTHENTICATION PREVIEW</span></div><label className="block text-xs text-vortex-muted mb-2">{lang==='ar'?'البريد الإلكتروني':'Email address'}</label><input type="email" disabled placeholder="name@example.com" className="mb-4 h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm opacity-60"/><label className="block text-xs text-vortex-muted mb-2">{lang==='ar'?'كلمة المرور':'Password'}</label><input type="password" disabled placeholder="••••••••" className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm opacity-60"/><p className="mt-5 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs leading-5 text-vortex-muted">{lang==='ar'?'التسجيل العام متوقف حالياً لحين تجهيز بيئة الاختبار وربط المصادقة.':'Public signup is currently gated until an isolated test environment is ready.'}</p><Link href={key==='login'?'/register':'/login'} className="mt-5 block text-center text-sm text-white underline underline-offset-4">{key==='login'?'Create an account':'Back to login'}</Link></div>}
      {isCart && <div className="glass rounded-xl p-8 text-center"><div className="mx-auto mb-4 h-12 w-12 rounded-full bg-white/[0.05] flex items-center justify-center"><ShoppingCartIcon/></div><h2 className="text-lg font-bold text-white">{lang==='ar'?'سلتك فارغة حالياً':'Your cart is empty'}</h2><p className="mt-2 text-sm text-vortex-muted">{lang==='ar'?'المنتجات التجريبية لا يمكن شراؤها حالياً.':'Demo listings are not purchasable yet.'}</p><Link href="/marketplace" className="mt-6 inline-flex rounded-lg bg-vortex-red px-5 py-3 text-sm font-bold text-white">{lang==='ar'?'تصفح السوق':'Browse marketplace'}</Link></div>}
      {isDetail && <div className="grid lg:grid-cols-3 gap-4"><article className="glass rounded-xl p-6 lg:col-span-2"><p className="tech-label text-vortex-red">DETAIL PAGE PREVIEW</p><h2 className="mt-3 text-xl font-bold text-white">{key==='games'?'Game marketplace':key==='community'?'Community topic':key==='sellers'?'Seller profile':'Listing overview'}</h2><p className="mt-3 text-sm leading-7 text-vortex-muted">This page has a dedicated route and content area. Later, the slug will resolve to a validated database record, with visibility rules and server-side ownership checks where needed.</p><div className="mt-6 grid sm:grid-cols-2 gap-3">{['Overview','Details','Seller information','Related listings'].map(x=><div key={x} className="rounded-lg border border-white/10 p-4"><p className="text-sm font-semibold text-white">{x}</p><p className="mt-2 text-xs text-vortex-muted">Reserved content section</p></div>)}</div></article><aside className="glass rounded-xl p-6"><h3 className="font-semibold text-white">Next development</h3><ul className="mt-4 space-y-3 text-sm text-vortex-muted">{['Resolve route slug safely','Load published data only','Add related content','Enforce seller and buyer permissions'].map(x=><li key={x}>— {x}</li>)}</ul></aside></div>}
      {isSellerWorkspace && <><div className="flex flex-wrap gap-2">{sellerTabs.map(tab=><Link key={tab} href={`/seller/${tab}`} className={`rounded-lg border px-3 py-2 text-xs capitalize ${sellerSection===tab?'border-vortex-red/50 bg-vortex-red/10 text-white':'border-white/10 text-vortex-muted'}`}>{tab}</Link>)}</div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{['Active listings','Open orders','Available balance','Store rating'].map(label=><div key={label} className="glass rounded-xl p-5"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 text-2xl font-black text-white">—</p><p className="mt-2 text-[11px] text-vortex-muted">Connected after seller onboarding</p></div>)}</div><div className="glass rounded-xl p-6"><h2 className="font-semibold text-white">{sellerSection.replaceAll('-',' ')} workspace</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">This seller area is a structural preview. Future actions will be implemented through authenticated server endpoints, ownership checks, audit events and validated database records.</p><div className="mt-5 grid sm:grid-cols-2 gap-3">{['Create and edit listings','Manage order fulfilment','Review earnings and payouts','Update store profile'].map(x=><div key={x} className="rounded-lg border border-white/10 p-4 text-sm text-vortex-muted">{x}</div>)}</div></div></>}
      {isProfile && <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[['Profile','/profile'],['Orders','/orders'],['Saved items','/wishlist'],['Seller application','/become-seller']].map(([label,href])=><Link key={href} href={href} className="glass rounded-xl p-5 hover:border-vortex-red/40"><h2 className="font-semibold text-white">{label}</h2><p className="mt-2 text-sm text-vortex-muted">Account feature preview</p><ArrowUpRight className="mt-5 h-4 w-4 text-vortex-red"/></Link>)}</div>}
      {!isGames && !isHomeCollection && !isAuth && !isCart && !isProfile && !isDetail && !isSellerWorkspace && <div className="grid md:grid-cols-3 gap-4">{[['Secure by design',ShieldCheck],['Built for gamers',Users],['Fast marketplace flows',Zap]].map(([label,Icon])=><div key={String(label)} className="glass rounded-xl p-5"><Icon className="h-5 w-5 text-vortex-red"/><h2 className="mt-4 font-semibold text-white">{String(label)}</h2><p className="mt-2 text-sm text-vortex-muted">This section is a visual and navigation preview. Real workflows and live data are not enabled.</p></div>)}</div>}
      <div className="rounded-xl border border-white/[0.07] p-4 text-xs text-vortex-muted">DEMO MODE · No real inventory, payments, account changes or transactions are performed on this page.</div>
    </div>
  </div>;
}
function ShoppingCartIcon(){return <span className="text-xl text-vortex-red">▣</span>}
