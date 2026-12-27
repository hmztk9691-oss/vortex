import { Link } from '@/i18n/navigation';
import { ArrowUpRight, BadgeCheck, Boxes, CircleHelp, ClipboardCheck, Store, WalletCards } from 'lucide-react';

const copy = {
  en: {
    eyebrow: 'MARKETPLACE / DISCOVERY',
    title: 'Everything starts with the right game.',
    description: 'Browse a focused catalogue, compare seller-published offers and review the details before you decide.',
    categories: 'Explore by category',
    categoryDescription: 'Choose the kind of digital product or service you need.',
    items: [
      ['Digital accounts', 'Accounts and digital access listings.', 'digital-accounts'],
      ['Top-ups & gift cards', 'Game currency and digital balance.', 'top-ups'],
      ['Gaming services', 'Player services with seller-defined terms.', 'gaming-services'],
      ['Items & collectibles', 'In-game items and digital collectibles.', 'items'],
    ],
    process: 'A clearer way to shop',
    processDescription: 'Know what you are looking at before placing an order.',
    steps: [
      ['Find your game', 'Choose from the 30 selected popular titles and open its game hub.', Boxes],
      ['Review the offer', 'Read the seller description, category and displayed price carefully.', ClipboardCheck],
      ['Verify before paying', 'Payments are not automated. Never treat a receipt image as confirmation.', BadgeCheck],
    ],
    sellers: 'Have something gamers need?',
    sellerDescription: 'Apply to become a seller, publish clear listings and manage your offers after review.',
    sellerAction: 'Seller information',
    help: 'Need help?',
    helpDescription: 'Read marketplace guidance and payment safety notes.',
    helpAction: 'Open help center',
  },
  ar: {
    eyebrow: 'السوق / اكتشف',
    title: 'ابدأ من اللعبة المناسبة لك.',
    description: 'تصفح كتالوجاً مختاراً، وقارن عروض البائعين المنشورة، وراجع التفاصيل قبل اتخاذ قرارك.',
    categories: 'تصفح حسب التصنيف',
    categoryDescription: 'اختر نوع المنتج الرقمي أو الخدمة التي تبحث عنها.',
    items: [
      ['الحسابات الرقمية', 'حسابات ومنتجات الوصول الرقمي.', 'digital-accounts'],
      ['الشحن وبطاقات الهدايا', 'عملات الألعاب والأرصدة الرقمية.', 'top-ups'],
      ['خدمات الألعاب', 'خدمات اللاعبين بشروط يحددها البائع.', 'gaming-services'],
      ['العناصر والمقتنيات', 'عناصر الألعاب والمقتنيات الرقمية.', 'items'],
    ],
    process: 'تسوق بخطوات أوضح',
    processDescription: 'اعرف تفاصيل العرض قبل إنشاء أي طلب.',
    steps: [
      ['اختر لعبتك', 'اختر من 30 لعبة مشهورة وافتح صفحة اللعبة.', Boxes],
      ['راجع العرض', 'اقرأ وصف البائع والتصنيف والسعر المعروض بعناية.', ClipboardCheck],
      ['تحقق قبل الدفع', 'المدفوعات الآلية غير مفعلة. صورة الإيصال لا تعني تأكيد الدفع.', BadgeCheck],
    ],
    sellers: 'لديك شيء يحتاجه اللاعبون؟',
    sellerDescription: 'قدّم طلب الانضمام كبائع، وانشر عروضاً واضحة بعد مراجعتها.',
    sellerAction: 'معلومات البائعين',
    help: 'تحتاج إلى مساعدة؟',
    helpDescription: 'راجع إرشادات السوق وملاحظات أمان الدفع.',
    helpAction: 'مركز المساعدة',
  },
} as const;

export function HomeSections({ locale }: { locale: string }) {
  const ar = locale === 'ar';
  const t = copy[ar ? 'ar' : 'en'];

  return (
    <>
      <section className="border-t border-white/[0.06] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="tech-label text-vortex-red">{t.eyebrow}</p>
            <h2 className="vortex-section-title mt-3 text-2xl font-black text-white md:text-3xl">{t.categories}</h2>
            <p className="mt-3 text-sm leading-7 text-vortex-muted">{t.categoryDescription}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {t.items.map(([title, description, slug], index) => (
              <Link key={slug} href={`/categories/${slug}`} className="vortex-card group p-5 transition-colors hover:border-vortex-red/40">
                <span className="font-display text-xs font-bold text-vortex-red">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-5 text-sm font-bold text-white transition-colors group-hover:text-vortex-red">{title}</h3>
                <p className="mt-2 min-h-10 text-xs leading-6 text-vortex-muted">{description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-vortex-red">{ar ? 'استكشف' : 'Explore'} <ArrowUpRight className="h-3.5 w-3.5" /></span>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/categories" className="inline-flex h-11 items-center justify-center rounded-xl border border-white/15 px-5 text-sm font-semibold text-white transition-colors hover:border-vortex-red/40">{ar ? 'كل التصنيفات' : 'All categories'}</Link>
            <Link href="/marketplace" className="vortex-button-primary h-11 px-5">{ar ? 'فتح السوق' : 'Open marketplace'} <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] bg-white/[0.015] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="tech-label text-vortex-red">{ar ? 'كيف يعمل السوق' : 'HOW IT WORKS'}</p>
            <h2 className="vortex-section-title mt-3 text-2xl font-black text-white md:text-3xl">{t.process}</h2>
            <p className="mt-3 text-sm leading-7 text-vortex-muted">{t.processDescription}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {t.steps.map(([title, description, Icon], index) => (
              <article key={String(title)} className="vortex-card p-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs font-bold text-vortex-red">{String(index + 1).padStart(2, '0')}</span>
                  <Icon className="h-5 w-5 text-vortex-red" />
                </div>
                <h3 className="mt-6 text-sm font-bold text-white">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-vortex-muted">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-14">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="vortex-card flex flex-col items-start p-6 sm:p-7">
            <Store className="h-6 w-6 text-vortex-red" />
            <h2 className="mt-4 text-lg font-bold text-white">{t.sellers}</h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-vortex-muted">{t.sellerDescription}</p>
            <Link href="/become-seller" className="vortex-button-primary mt-5 h-11 px-5">{t.sellerAction} <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          <div className="vortex-card flex flex-col items-start p-6 sm:p-7">
            <CircleHelp className="h-6 w-6 text-vortex-red" />
            <h2 className="mt-4 text-lg font-bold text-white">{t.help}</h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-vortex-muted">{t.helpDescription}</p>
            <Link href="/help" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold text-white transition-colors hover:border-vortex-red/40">{t.helpAction} <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
