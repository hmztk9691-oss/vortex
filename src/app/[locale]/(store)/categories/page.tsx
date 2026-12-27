import { Link } from '@/i18n/navigation';
import { ArrowUpRight, Layers3 } from 'lucide-react';

const categoryItems = {
  en: [
    ['Digital accounts', 'digital-accounts', 'Browse digital accounts and access listings.'],
    ['Top-ups & gift cards', 'top-ups', 'Find game currency and digital balance products.'],
    ['Gaming services', 'gaming-services', 'Explore player services and fulfilment offers.'],
    ['Items & collectibles', 'items', 'Browse in-game items and collectibles.'],
  ],
  ar: [
    ['الحسابات الرقمية', 'digital-accounts', 'تصفح الحسابات الرقمية وعروض الوصول.'],
    ['الشحن وبطاقات الهدايا', 'top-ups', 'اعثر على عملات الألعاب ومنتجات الرصيد الرقمي.'],
    ['خدمات الألعاب', 'gaming-services', 'استكشف خدمات اللاعبين وعروض التنفيذ.'],
    ['العناصر والمقتنيات', 'items', 'تصفح العناصر والمقتنيات داخل الألعاب.'],
  ],
};

export default async function CategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const items = categoryItems[ar ? 'ar' : 'en'];

  return (
    <main className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="tech-label text-vortex-red">VORTEX / {ar ? 'التصنيفات' : 'CATEGORIES'}</p>
          <h1 className="vortex-section-title mt-3 text-3xl font-black text-white md:text-5xl">{ar ? 'اختر نوع المنتج' : 'Choose a category'}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{ar ? 'كل تصنيف يجمع نفس نوع العروض عبر الألعاب المختلفة. اختر التصنيف ثم استعرض العروض النشطة.' : 'Each category groups the same type of offer across different games. Choose one to browse active listings.'}</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-3 px-4 py-9 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map(([title, slug, description], index) => <Link key={slug} href={`/categories/${slug}`} className="vortex-card group p-5 transition-colors hover:border-vortex-red/40"><div className="flex items-center justify-between"><span className="font-display text-xs font-bold text-vortex-red">0{index + 1}</span><Layers3 className="h-5 w-5 text-vortex-muted group-hover:text-vortex-red"/></div><h2 className="mt-6 text-base font-bold text-white group-hover:text-vortex-red">{title}</h2><p className="mt-2 text-sm leading-6 text-vortex-muted">{description}</p><span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-vortex-red">{ar ? 'استكشف التصنيف' : 'Explore category'} <ArrowUpRight className="h-4 w-4"/></span></Link>)}
      </section>
      <div className="mx-auto max-w-7xl px-4 pb-9 sm:px-6 lg:px-8"><Link href="/games" className="text-sm font-semibold text-white hover:text-vortex-red">{ar ? 'أو ابدأ باختيار اللعبة' : 'Or start by choosing a game'} <ArrowUpRight className="ms-1 inline h-4 w-4"/></Link></div>
    </main>
  );
}
