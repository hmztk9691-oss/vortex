import { Link } from '@/i18n/navigation';
import { games, popularGameSlugs } from '@/lib/mock-data';
import { siteConfig } from '@/config/site';
import { GameCard } from '@/components/marketplace/game-card';
import {
  ArrowUpRight, ShieldCheck, CreditCard, Package, Headphones, Users,
  Search, LockKeyhole, MessageCircle, ChevronDown, FileText, Mail,
  Layers3, Sparkles, Clock3, Zap, Gamepad2
} from 'lucide-react';

type Props = { locale: string; segments: string[] };

const curatedGames = popularGameSlugs.flatMap((slug) => {
  const game = games.find((item) => item.slug === slug);
  return game ? [game] : [];
});
const categoryData = {
  en: [
    { slug: 'digital-accounts', title: 'Digital accounts', desc: 'Explore account listings with clear ownership, access and transfer requirements.', icon: LockKeyhole },
    { slug: 'top-ups', title: 'Top-ups & gift cards', desc: 'Game currency, wallet balance and digital gift cards.', icon: CreditCard },
    { slug: 'gaming-services', title: 'Gaming services', desc: 'Player services with transparent scope and fulfilment terms.', icon: Headphones },
    { slug: 'items', title: 'Items & collectibles', desc: 'In-game items, skins and digital collectibles.', icon: Package },
  ],
  ar: [
    { slug: 'digital-accounts', title: 'الحسابات الرقمية', desc: 'تصفح الحسابات مع توضيح الملكية ومتطلبات التسليم ونقل الوصول.', icon: LockKeyhole },
    { slug: 'top-ups', title: 'الشحن وبطاقات الهدايا', desc: 'عملات الألعاب ورصيد المحافظ وبطاقات الهدايا الرقمية.', icon: CreditCard },
    { slug: 'gaming-services', title: 'خدمات الألعاب', desc: 'خدمات اللاعبين مع توضيح نطاق الخدمة وشروط التنفيذ.', icon: Headphones },
    { slug: 'items', title: 'العناصر والمقتنيات', desc: 'العناصر داخل الألعاب والمظاهر والمقتنيات الرقمية.', icon: Package },
  ],
};
const copy = {
  en: {
    marketplace: ['THE MARKETPLACE', 'Find your next game deal.', 'Explore games, categories and digital services in one focused marketplace.', 'Browse categories', 'Popular games', 'Listings are not connected yet', 'Published products will appear here after seller onboarding and catalogue review.'],
    categories: ['CATEGORIES', 'Browse by what you need.', 'Choose a category to narrow the marketplace to the kind of digital product or service you want.', 'Explore category'],
    offers: ['SELECTED OFFERS', 'Discover something worth playing.', 'A dedicated space for verified promotions. Offers will appear when active seller listings and promotion rules are connected.', 'No active offers yet', 'We will show only current, published offers with clear terms. No invented discounts or countdowns.'],
    community: ['VORTEX COMMUNITY', 'Built around the players.', 'A place for players to share knowledge, discover creators and connect around the games they play.', 'Community is being prepared', 'Discussion boards, member profiles and moderation tools will appear after community accounts and safety controls are ready.'],
    about: ['ABOUT VORTEX', 'A marketplace made for gaming.', 'VORTEX is being built to make discovering digital gaming products and services clearer, more organized and safer.', 'Our principles', 'Clarity before checkout', 'Every listing should explain exactly what is included, who fulfils it and what the buyer can expect.', 'Security by default', 'Account access, order changes and payment review must be enforced on the server.', 'Built for performance', 'Fast pages, responsive layouts and lightweight interactions across mobile devices.'],
    contact: ['CONTACT', 'We are here to help.', 'Choose the right support path. Contact channels are listed below. Reach out about orders or manual transfers; never send passwords or verification codes.', 'Official contact channels', 'Use the official details below. A transfer receipt or screenshot is not payment confirmation; your order remains pending until the received amount is checked.'],
    help: ['HELP CENTER', 'Answers before you buy.', 'Guidance for browsing, account safety, orders and seller fulfilment.', 'Common questions', 'How do I know a listing is real?', 'Only listings published through the reviewed marketplace catalogue should be treated as active. Always read the full description and seller terms.', 'Does a screenshot confirm payment?', 'No. Payment must be checked against the receiving account by an authorized reviewer.', 'When can I open an order?', 'Order creation will be enabled after account authentication and the marketplace database are fully tested.', 'Can I sell on VORTEX?', 'Seller applications will open after seller verification and moderation workflows are ready.'],
    terms: ['TERMS OF USE', 'Marketplace terms are being prepared.', 'The final terms will be published before public account registration and transactional features are enabled.', 'Preview notice', 'This page is an outline, not a binding legal agreement. Do not use the preview as a substitute for the final published terms.'],
    privacy: ['PRIVACY', 'Your data deserves careful handling.', 'The privacy policy will explain what data is collected, why it is needed, how long it is retained and how users can exercise their rights.', 'Policy publication pending', 'Account registration and data collection will remain gated until the final policy and operational controls are reviewed.'],
    game: ['GAME HUB', 'Explore this game.', 'Discover the categories and marketplace services related to this title.', 'Related games', 'Marketplace categories', 'Game listings are not connected yet', 'Published offers for this game will appear after the live catalogue is connected.'],
  },
  ar: {
    marketplace: ['السوق', 'اعثر على عرضك القادم.', 'اكتشف الألعاب والتصنيفات والخدمات الرقمية في سوق واحد منظم.', 'تصفح التصنيفات', 'الألعاب الشائعة', 'المنتجات غير متصلة بعد', 'ستظهر المنتجات المنشورة بعد تجهيز حسابات البائعين ومراجعة الكتالوج.'],
    categories: ['التصنيفات', 'تصفح حسب احتياجك.', 'اختر تصنيفاً لتحديد نوع المنتج الرقمي أو الخدمة التي تبحث عنها.', 'استكشف التصنيف'],
    offers: ['العروض المختارة', 'اكتشف ما يستحق التجربة.', 'مساحة للعروض التي تمت مراجعتها. ستظهر العروض بعد ربط منتجات البائعين وقواعد الترويج.', 'لا توجد عروض نشطة بعد', 'سنعرض العروض المنشورة والسارية فقط مع شروط واضحة، دون خصومات أو مؤقتات وهمية.'],
    community: ['مجتمع VORTEX', 'مجتمع يجمع اللاعبين.', 'مساحة لتبادل المعرفة واكتشاف صناع المحتوى والتواصل حول الألعاب.', 'المجتمع قيد التجهيز', 'ستظهر ساحات النقاش والملفات الشخصية وأدوات الإشراف بعد تجهيز الحسابات وضوابط السلامة.'],
    about: ['عن VORTEX', 'سوق صُمم لعالم الألعاب.', 'نعمل على جعل اكتشاف المنتجات والخدمات الرقمية للألعاب أوضح وأكثر تنظيماً وأماناً.', 'مبادئنا', 'الوضوح قبل الشراء', 'يجب أن يوضح كل عرض محتواه والبائع المسؤول عنه وما يمكن للمشتري توقعه.', 'الأمان أساس التصميم', 'يجب حماية الحسابات وتغييرات الطلبات ومراجعة الدفع على الخادم.', 'أداء سريع', 'صفحات سريعة وتصميم متجاوب وتفاعلات خفيفة على الهواتف.'],
    contact: ['تواصل معنا', 'نحن هنا للمساعدة.', 'اختر قناة الدعم المناسبة. وسائل التواصل الرسمية موجودة بالأسفل. تواصل معنا بخصوص الطلبات أو التحويلات اليدوية، ولا ترسل كلمات المرور أو رموز التحقق.', 'قنوات التواصل الرسمية', 'استخدم البيانات الرسمية أدناه. صورة الإيصال لا تعني تأكيد الدفع؛ سيظل الطلب قيد المراجعة حتى مطابقة المبلغ المستلم.'],
    help: ['مركز المساعدة', 'إجابات قبل الشراء.', 'إرشادات للتصفح وأمان الحسابات والطلبات وتنفيذ البائعين.', 'الأسئلة الشائعة', 'كيف أعرف أن العرض حقيقي؟', 'يجب اعتبار العروض المنشورة عبر كتالوج السوق الذي تمت مراجعته فقط عروضاً نشطة. اقرأ الوصف وشروط البائع بالكامل.', 'هل صورة الإيصال تؤكد الدفع؟', 'لا. يجب على مسؤول مخوّل مطابقة الدفع مع الحساب المستلم.', 'متى يمكنني إنشاء طلب؟', 'سيتم تفعيل إنشاء الطلبات بعد اختبار تسجيل الدخول وقاعدة بيانات السوق بالكامل.', 'هل يمكنني البيع على VORTEX؟', 'سيتم فتح طلبات البائعين بعد تجهيز التحقق والإشراف.'],
    terms: ['شروط الاستخدام', 'يتم إعداد شروط السوق.', 'سيتم نشر الشروط النهائية قبل تفعيل التسجيل العام والوظائف التجارية.', 'تنبيه المعاينة', 'هذه الصفحة مجرد مخطط وليست اتفاقية قانونية ملزمة. لا تعتمد على المعاينة بدلاً من الشروط النهائية المنشورة.'],
    privacy: ['الخصوصية', 'بياناتك تستحق الحماية.', 'ستوضح سياسة الخصوصية البيانات التي نجمعها وأسباب جمعها ومدة الاحتفاظ بها وحقوق المستخدمين.', 'نشر السياسة قيد التجهيز', 'سيظل التسجيل وجمع البيانات متوقفين حتى مراجعة السياسة النهائية وضوابط التشغيل.'],
    game: ['مركز اللعبة', 'استكشف هذه اللعبة.', 'اكتشف التصنيفات وخدمات السوق المرتبطة بهذا العنوان.', 'ألعاب ذات صلة', 'تصنيفات السوق', 'عروض اللعبة غير متصلة بعد', 'ستظهر العروض المنشورة لهذه اللعبة بعد ربط كتالوج السوق الفعلي.'],
  }
};
function Heading({ eyebrow, title, description, ar }: { eyebrow: string; title: string; description: string; ar: boolean }) {
  return <div className="page-section-heading mb-7 max-w-3xl"><p className="tech-label text-vortex-red">{eyebrow}</p><h2 className="vortex-section-title mt-3 text-3xl font-extrabold text-white md:text-4xl">{title}</h2><p className="mt-3 text-sm leading-7 text-vortex-muted md:text-base">{description}</p></div>;
}
function EmptyState({ title, description, ar }: { title: string; description: string; ar: boolean }) {
  return <div className="vortex-card flex flex-col items-center px-6 py-12 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-vortex-red/25 bg-vortex-red/10"><Layers3 className="h-5 w-5 text-vortex-red"/></span><h3 className="mt-5 text-base font-bold text-white">{title}</h3><p className="mt-2 max-w-lg text-sm leading-7 text-vortex-muted">{description}</p><span className="mt-5 rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-vortex-muted">{ar ? 'قيد التطوير' : 'IN DEVELOPMENT'}</span></div>;
}
export function StorePageExperience({ locale, segments }: Props) {
  const ar = locale === 'ar';
  const t = copy[ar ? 'ar' : 'en'];
  const key = segments[0] ?? 'marketplace';
  const sub = segments[1] ?? '';
  const game = key === 'games' ? games.find((item) => item.slug === sub) : undefined;
  const category = key === 'categories' ? categoryData[ar ? 'ar' : 'en'].find((item) => item.slug === sub) : undefined;
  const categoriesList = categoryData[ar ? 'ar' : 'en'];
  const headerTitle = key === 'marketplace' ? t.marketplace[1]
    : key === 'categories' ? (category?.title ?? t.categories[1])
    : key === 'offers' ? t.offers[1]
    : key === 'community' ? t.community[1]
    : key === 'about' ? t.about[1]
    : key === 'contact' ? t.contact[1]
    : key === 'help' ? t.help[1]
    : key === 'terms' ? t.terms[1]
    : key === 'privacy' ? t.privacy[1]
    : game?.name ?? t.game[1];
  const headerDesc = key === 'marketplace' ? t.marketplace[2]
    : key === 'categories' ? (category?.desc ?? t.categories[2])
    : key === 'offers' ? t.offers[2]
    : key === 'community' ? t.community[2]
    : key === 'about' ? t.about[2]
    : key === 'contact' ? t.contact[2]
    : key === 'help' ? t.help[2]
    : key === 'terms' ? t.terms[2]
    : key === 'privacy' ? t.privacy[2]
    : t.game[2];
  const eyebrow = key === 'marketplace' ? t.marketplace[0]
    : key === 'categories' ? t.categories[0]
    : key === 'offers' ? t.offers[0]
    : key === 'community' ? t.community[0]
    : key === 'about' ? t.about[0]
    : key === 'contact' ? t.contact[0]
    : key === 'help' ? t.help[0]
    : key === 'terms' ? t.terms[0]
    : key === 'privacy' ? t.privacy[0]
    : t.game[0];

  return <div className="min-h-[70vh]">
    <section className="page-intro relative isolate overflow-hidden bg-grid-dots">
      <div aria-hidden="true" className="pointer-events-none absolute -end-20 top-4 h-64 w-64 rounded-full border border-vortex-red/20"/>
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <p className="tech-label text-vortex-red">{eyebrow}</p>
        <h1 className="vortex-section-title mt-4 max-w-4xl text-4xl font-black leading-tight text-white md:text-6xl">{headerTitle}</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-vortex-muted md:text-base">{headerDesc}</p>
        {(key === 'marketplace' || key === 'categories') && <form action={`/${locale}/search`} method="get" className="mt-7 flex max-w-xl gap-2">
          <div className="glass flex min-w-0 flex-1 items-center gap-3 rounded-xl px-4"><Search className="h-4 w-4 shrink-0 text-vortex-muted"/><input name="q" maxLength={80} placeholder={ar ? 'ابحث عن لعبة أو منتج أو بائع' : 'Search games, products or sellers'} className="h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-vortex-muted"/></div>
          <button className="vortex-button-primary">{ar ? 'بحث' : 'Search'}</button>
        </form>}
        {key === 'marketplace' && <div className="mt-7 flex flex-wrap gap-3"><Link href="/games" className="vortex-button-primary">{ar ? 'استكشف الألعاب' : 'Explore games'} <ArrowUpRight className="h-4 w-4"/></Link><Link href="/categories" className="inline-flex h-11 items-center justify-center rounded-xl border border-white/15 px-5 text-sm font-semibold text-white">{ar ? 'كل التصنيفات' : 'All categories'}</Link></div>}
      </div>
    </section>

    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {key === 'marketplace' && <>
        <section><Heading eyebrow={ar ? 'تصفح حسب النوع' : 'BROWSE BY TYPE'} title={t.marketplace[3]} description={ar ? 'ابدأ من التصنيف الأقرب لما تبحث عنه.' : 'Start with the category closest to what you need.'} ar={ar}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categoriesList.map((item, i) => {const Icon=item.icon;return <Link key={item.slug} href={`/categories/${item.slug}`} className="vortex-card group p-5"><div className="flex items-center justify-between"><span className="font-display text-xs font-bold text-vortex-red">0{i+1}</span><Icon className="h-5 w-5 text-vortex-muted transition-colors group-hover:text-white"/></div><h3 className="mt-6 font-bold text-white">{item.title}</h3><p className="mt-2 text-xs leading-6 text-vortex-muted">{item.desc}</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-white">{ar ? 'استكشف' : 'Explore'} <ArrowUpRight className="h-3.5 w-3.5"/></span></Link>})}</div></section>
        <section><Heading eyebrow={ar ? 'الألعاب' : 'GAME DIRECTORY'} title={t.marketplace[4]} description={ar ? 'اختر لعبتك للوصول إلى الخدمات والتصنيفات المرتبطة بها.' : 'Choose a game to reach its related services and categories.'} ar={ar}/><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{curatedGames.slice(0,8).map(game=><GameCard key={game.id} game={game} label={ar ? 'عرض اللعبة' : 'View game'}/>)}</div><Link href="/games" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white">{ar ? 'عرض كل الألعاب' : 'View all games'} <ArrowUpRight className="h-4 w-4"/></Link></section>
        <EmptyState title={t.marketplace[5]} description={t.marketplace[6]} ar={ar}/>
        <div className="grid gap-3 sm:grid-cols-3">{[[ShieldCheck,ar?'مراجعة العروض':'Reviewed listings',ar?'مراجعة بيانات العرض قبل نشره.':'Listing details reviewed before publication.'],[LockKeyhole,ar?'حماية الحساب':'Account protection',ar?'ضوابط وصول وتحقق على الخادم.':'Server-enforced access and verification.'],[Zap,ar?'تجربة سريعة':'Fast experience',ar?'واجهة خفيفة تناسب الهاتف.':'A lightweight interface built for mobile.']].map(([Icon,title,desc])=>{const I=Icon as typeof ShieldCheck;return <div key={String(title)} className="vortex-card p-5"><I className="h-5 w-5 text-vortex-red"/><h3 className="mt-4 text-sm font-bold text-white">{String(title)}</h3><p className="mt-2 text-xs leading-6 text-vortex-muted">{String(desc)}</p></div>})}</div>
      </>}
      {key === 'categories' && <section><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categoriesList.map((item,i)=>{const Icon=item.icon;return <Link key={item.slug} href={`/categories/${item.slug}`} className={`vortex-card group p-5 ${sub===item.slug?'border-vortex-red/50 bg-vortex-red/[0.06]':''}`}><div className="flex items-center justify-between"><span className="font-display text-xs font-bold text-vortex-red">0{i+1}</span><Icon className="h-5 w-5 text-vortex-muted"/></div><h2 className="mt-6 font-bold text-white">{item.title}</h2><p className="mt-2 text-xs leading-6 text-vortex-muted">{item.desc}</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-white">{t.categories[3]} <ArrowUpRight className="h-3.5 w-3.5"/></span></Link>})}</div><div className="mt-8"><EmptyState title={ar?'لا توجد منتجات منشورة في هذا التصنيف':'No published listings in this category'} description={ar?'سيتم عرض المنتجات بعد مراجعتها ونشرها في الكتالوج.':'Listings will appear after they are reviewed and published in the catalogue.'} ar={ar}/></div></section>}
      {key === 'offers' && <><div className="grid gap-3 sm:grid-cols-3">{[[Sparkles,ar?'عروض واضحة':'Clear offers'],[ShieldCheck,ar?'شروط معلنة':'Visible terms'],[Clock3,ar?'صلاحية محددة':'Defined validity']].map(([Icon,label])=>{const I=Icon as typeof Sparkles;return <div key={String(label)} className="vortex-card p-5"><I className="h-5 w-5 text-vortex-red"/><p className="mt-4 text-sm font-semibold text-white">{String(label)}</p></div>})}</div><EmptyState title={t.offers[3]} description={t.offers[4]} ar={ar}/></>}
      {key === 'community' && <><div className="grid gap-3 md:grid-cols-3">{[[Users,ar?'اللاعبون':'Players',ar?'مساحات نقاش مرتبطة بالألعاب.':'Game-focused discussion spaces.'],[MessageCircle,ar?'النقاشات':'Discussions',ar?'مشاركة النصائح والخبرات.':'Share tips and experience.'],[ShieldCheck,ar?'مجتمع آمن':'Safer community',ar?'إشراف وإبلاغ وضوابط واضحة.':'Moderation, reporting and clear rules.']].map(([Icon,title,desc])=>{const I=Icon as typeof Users;return <div key={String(title)} className="vortex-card p-5"><I className="h-5 w-5 text-vortex-red"/><h3 className="mt-4 font-bold text-white">{String(title)}</h3><p className="mt-2 text-xs leading-6 text-vortex-muted">{String(desc)}</p></div>})}</div><EmptyState title={t.community[3]} description={t.community[4]} ar={ar}/></>}
      {key === 'games' && <><div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"><div className="vortex-card overflow-hidden"><div className="aspect-[16/7] bg-vortex-black-3">{game?.imageUrl ? <img src={game.imageUrl} alt={game.name} loading="lazy" decoding="async" className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_70%_20%,rgba(179,19,53,.28),transparent_55%),linear-gradient(145deg,#171D28,#080A0F)]"><Gamepad2 className="h-14 w-14 text-white/35" strokeWidth={1.2}/></div>}</div><div className="p-5"><p className="tech-label text-vortex-red">{t.game[0]}</p><h2 className="mt-3 text-xl font-bold text-white">{game?.name ?? (ar?'اللعبة غير موجودة':'Game not found')}</h2><p className="mt-2 text-sm leading-7 text-vortex-muted">{t.game[2]}</p></div></div><div className="vortex-card flex flex-col justify-between p-5"><div><ShieldCheck className="h-6 w-6 text-vortex-red"/><h2 className="mt-4 font-bold text-white">{ar?'تسوق بوعي':'Shop with clarity'}</h2><p className="mt-2 text-sm leading-7 text-vortex-muted">{ar?'راجع تفاصيل العرض وشروط التسليم وهوية البائع قبل اتخاذ قرار الشراء.':'Review listing details, fulfilment terms and seller identity before making a purchase.'}</p></div><Link href="/categories" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white">{ar?'تصفح التصنيفات':'Browse categories'} <ArrowUpRight className="h-4 w-4"/></Link></div></div><section><Heading eyebrow={ar?'اكتشف المزيد':'KEEP EXPLORING'} title={t.game[3]} description={ar?'ألعاب أخرى متاحة في دليل VORTEX.':'More titles available in the VORTEX directory.'} ar={ar}/><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{curatedGames.filter(item=>item.slug!==sub).slice(0,4).map(item=><GameCard key={item.id} game={item} label={ar?'عرض اللعبة':'View game'}/>)}</div></section><section><Heading eyebrow={ar?'السوق':'MARKETPLACE'} title={t.game[4]} description={ar?'اختر نوع المنتج أو الخدمة التي تبحث عنها.':'Choose the type of product or service you need.'} ar={ar}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categoriesList.map(item=>{const I=item.icon;return <Link key={item.slug} href={`/categories/${item.slug}`} className="vortex-card p-4"><I className="h-5 w-5 text-vortex-red"/><h3 className="mt-3 text-sm font-bold text-white">{item.title}</h3><p className="mt-2 text-xs leading-5 text-vortex-muted">{item.desc}</p></Link>})}</div></section><EmptyState title={t.game[5]} description={t.game[6]} ar={ar}/></>}
      {key === 'about' && <><section><Heading eyebrow={t.about[0]} title={t.about[3]} description={ar?'ثلاثة مبادئ توجه بناء كل جزء من المنصة.':'Three principles guide how each part of the platform is built.'} ar={ar}/><div className="grid gap-3 md:grid-cols-3">{[[ShieldCheck,t.about[4],t.about[5]],[LockKeyhole,t.about[6],t.about[7]],[Zap,t.about[8],t.about[9]]].map(([Icon,title,desc])=>{const I=Icon as typeof ShieldCheck;return <article key={String(title)} className="vortex-card p-5"><I className="h-5 w-5 text-vortex-red"/><h3 className="mt-5 font-bold text-white">{String(title)}</h3><p className="mt-2 text-sm leading-7 text-vortex-muted">{String(desc)}</p></article>})}</div></section><Link href="/marketplace" className="vortex-button-primary">{ar?'استكشف السوق':'Explore marketplace'} <ArrowUpRight className="h-4 w-4"/></Link></>}
      {key === 'contact' && <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]"><div className="vortex-card p-5"><Mail className="h-6 w-6 text-vortex-red"/><h2 className="mt-4 font-bold text-white">{t.contact[3]}</h2><p className="mt-3 text-sm leading-7 text-vortex-muted">{t.contact[4]}</p><div className="mt-5 space-y-4"><div className="border-b border-white/[0.07] pb-3"><p className="text-xs text-vortex-muted">{ar?'البريد الإلكتروني':'Email'}</p><a className="mt-1 block break-all text-sm font-semibold text-white hover:text-vortex-red" href={'mailto:' + siteConfig.contact.email}>{siteConfig.contact.email}</a></div><div className="border-b border-white/[0.07] pb-3"><p className="text-xs text-vortex-muted">{ar?'اتصالات كاش':'Etisalat Cash'}</p><a className="mt-1 block text-sm font-semibold text-white hover:text-vortex-red" href={'tel:' + siteConfig.contact.phone}>{siteConfig.contact.phone}</a></div><div><p className="text-xs text-vortex-muted">InstaPay</p><a className="mt-1 inline-flex text-sm font-semibold text-white hover:text-vortex-red" href={siteConfig.contact.instapayUrl} target="_blank" rel="noreferrer">{ar?'فتح رابط التحويل':'Open transfer link'} <ArrowUpRight className="ms-2 h-4 w-4"/></a></div></div></div><div className="vortex-card p-5"><h2 className="font-bold text-white">{ar?'قبل التواصل':'Before contacting us'}</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-vortex-muted">{(ar?['لا تشارك كلمة المرور أو رموز التحقق.','لا تعتبر إرسال صورة الإيصال تأكيداً للدفع.','احتفظ برقم الطلب عند توفره.','يتم تأكيد الدفع بعد مراجعة التحويل الفعلي فقط.']:['Never share your password or verification codes.','A receipt image is not payment confirmation.','Keep your order reference when one is available.','Payment is confirmed only after the actual incoming transfer is verified.']).map(x=><li key={x} className="border-b border-white/[0.07] pb-3">{x}</li>)}</ul></div></div>}
      {key === 'help' && <section className="mx-auto max-w-4xl"><Heading eyebrow={t.help[0]} title={t.help[3]} description={ar?'معلومات أساسية قبل استخدام السوق.':'Essential information before using the marketplace.'} ar={ar}/><div className="space-y-3">{[[t.help[4],t.help[5]],[t.help[6],t.help[7]],[t.help[8],t.help[9]],[t.help[10],t.help[11]]].map(([q,a],i)=><details key={q} className="vortex-card group p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white"><span>{q}</span><ChevronDown className="h-4 w-4 shrink-0 text-vortex-muted transition-transform group-open:rotate-180"/></summary><p className="mt-4 border-t border-white/[0.07] pt-4 text-sm leading-7 text-vortex-muted">{a}</p></details>)}</div></section>}
      {(key === 'terms' || key === 'privacy') && <div className="vortex-card max-w-3xl p-6"><div className="flex h-11 w-11 items-center justify-center rounded-xl border border-vortex-red/25 bg-vortex-red/10"><FileText className="h-5 w-5 text-vortex-red"/></div><h2 className="mt-5 text-lg font-bold text-white">{key==='terms'?t.terms[3]:t.privacy[3]}</h2><p className="mt-3 text-sm leading-7 text-vortex-muted">{key==='terms'?t.terms[4]:t.privacy[4]}</p></div>}
      <div className="border-t border-white/[0.07] pt-5 text-xs leading-6 text-vortex-muted">{ar?'وضع التطوير · لا توجد عمليات بيع أو مدفوعات أو بيانات مخزون فعلية في هذه الصفحات.':'Development mode · These pages do not perform sales, payments or display live inventory.'}</div>
    </div>
  </div>;
}
