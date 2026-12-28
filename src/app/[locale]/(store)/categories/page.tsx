import { Link } from '@/i18n/navigation';
import { ArrowUpRight, Layers3, KeyRound, CreditCard, Headset, Gem } from 'lucide-react';

const categoryItems = {
  en: [
    ['Digital accounts', 'Browse digital accounts and access listings.', 'digital-accounts', KeyRound, 'cyan'],
    ['Top-ups & gift cards', 'Find game currency and digital balance products.', 'top-ups', CreditCard, 'lime'],
    ['Gaming services', 'Explore player services and fulfilment offers.', 'gaming-services', Headset, 'violet'],
    ['Items & collectibles', 'Browse in-game items and collectibles.', 'items', Gem, 'coral'],
  ],
  ar: [
    ['الحسابات الرقمية', 'تصفح الحسابات الرقمية وعروض الوصول.', 'digital-accounts', KeyRound, 'cyan'],
    ['الشحن وبطاقات الهدايا', 'اعثر على عملات الألعاب ومنتجات الرصيد الرقمي.', 'top-ups', CreditCard, 'lime'],
    ['خدمات الألعاب', 'استكشف خدمات اللاعبين وعروض التنفيذ.', 'gaming-services', Headset, 'violet'],
    ['العناصر والمقتنيات', 'تصفح العناصر والمقتنيات داخل الألعاب.', 'items', Gem, 'coral'],
  ],
} as const;

const accent = {
  cyan: 'border-vortex-border-strong bg-vortex-black-3 text-vortex-red',
  lime: 'border-vortex-border-strong bg-vortex-black-3 text-vortex-yellow',
  violet: 'border-vortex-border-strong bg-vortex-black-3 text-vortex-white',
  coral: 'border-vortex-red/20 bg-vortex-black-2 text-vortex-red',
};

export default async function CategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const items = categoryItems[ar ? 'ar' : 'en'];

  return (
    <main className="min-h-[70vh] bg-vortex-black">
      <section className="border-b border-vortex-border bg-vortex-black-2">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-vortex-red">VORTEX / {ar ? 'التصنيفات' : 'CATEGORIES'}</p>
          <h1 className="vortex-section-title mt-4 text-4xl font-black text-white md:text-6xl">{ar ? 'اختر نوع المنتج' : 'Choose your category'}</h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-vortex-muted">{ar ? 'كل تصنيف يجمع نفس نوع العروض عبر الألعاب المختلفة. اختر التصنيف ثم استعرض العروض النشطة.' : 'Each category groups the same type of offer across different games. Choose one to browse active listings.'}</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-3 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map(([title, description, slug, Icon, tone], index) => (
          <Link key={slug} href={`/categories/${slug}`} className="group rounded-2xl border border-vortex-border bg-vortex-black-2 p-5 transition-colors hover:border-vortex-border-strong">
            <div className="flex items-center justify-between"><span className={`flex h-12 w-12 items-center justify-center rounded-xl border ${accent[tone]}`}><Icon className="h-5 w-5" /></span><span className="font-mono text-xs font-bold text-vortex-muted">{String(index + 1).padStart(2, '0')}</span></div>
            <h2 className="mt-6 text-base font-extrabold text-white group-hover:text-vortex-red">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-vortex-muted">{description}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-vortex-red">{ar ? 'استكشف التصنيف' : 'Explore category'} <ArrowUpRight className="h-4 w-4" /></span>
          </Link>
        ))}
      </section>
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8"><Link href="/games" className="inline-flex items-center gap-2 text-sm font-bold text-vortex-white hover:text-vortex-red">{ar ? 'أو ابدأ باختيار اللعبة' : 'Or start by choosing a game'} <ArrowUpRight className="h-4 w-4" /></Link></div>
    </main>
  );
}
