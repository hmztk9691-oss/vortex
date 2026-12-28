import { Link } from '@/i18n/navigation';
import {
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  ClipboardCheck,
  CircleHelp,
  CreditCard,
  Gem,
  Headset,
  KeyRound,
  Store,
} from 'lucide-react';

const copy = {
  en: {
    eyebrow: 'MARKETPLACE / DISCOVERY',
    categories: 'Explore by category',
    categoryDescription: 'Choose the kind of digital product or service you need.',
    items: [
      ['Digital accounts', 'Accounts and digital access listings.', 'digital-accounts', KeyRound, 'cyan'],
      ['Top-ups & gift cards', 'Game currency and digital balance.', 'top-ups', CreditCard, 'lime'],
      ['Gaming services', 'Player services with seller-defined terms.', 'gaming-services', Headset, 'violet'],
      ['Items & collectibles', 'In-game items and digital collectibles.', 'items', Gem, 'coral'],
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
    categories: 'تصفح حسب التصنيف',
    categoryDescription: 'اختر نوع المنتج الرقمي أو الخدمة التي تبحث عنها.',
    items: [
      ['الحسابات الرقمية', 'حسابات ومنتجات الوصول الرقمي.', 'digital-accounts', KeyRound, 'cyan'],
      ['الشحن وبطاقات الهدايا', 'عملات الألعاب والأرصدة الرقمية.', 'top-ups', CreditCard, 'lime'],
      ['خدمات الألعاب', 'خدمات اللاعبين بشروط يحددها البائع.', 'gaming-services', Headset, 'violet'],
      ['العناصر والمقتنيات', 'عناصر الألعاب والمقتنيات الرقمية.', 'items', Gem, 'coral'],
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

const accents = {
  cyan: 'border-vortex-red/25 bg-vortex-black-3 text-vortex-red group-hover:border-vortex-red/50',
  lime: 'border-vortex-border-strong bg-vortex-black-3 text-vortex-yellow group-hover:border-vortex-red/40',
  violet: 'border-vortex-border-strong bg-vortex-black-3 text-vortex-white group-hover:border-vortex-red/40',
  coral: 'border-vortex-red/20 bg-vortex-black-2 text-vortex-red group-hover:border-vortex-red/50',
};

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-vortex-red" aria-hidden="true" />
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-vortex-red">{eyebrow}</p>
      </div>
      <h2 className="vortex-section-title mt-4 text-2xl font-black text-white md:text-3xl">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-vortex-muted">{description}</p>
    </div>
  );
}

export function HomeSections({ locale }: { locale: string }) {
  const ar = locale === 'ar';
  const t = copy[ar ? 'ar' : 'en'];

  return (
    <>
      <section className="border-t border-vortex-border bg-vortex-black py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow={t.eyebrow} title={t.categories} description={t.categoryDescription} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {t.items.map(([title, description, slug, Icon, accent], index) => (
              <Link
                key={slug}
                href={`/categories/${slug}`}
                className="group rounded-2xl border border-vortex-border bg-vortex-black-2 p-5 transition-colors hover:border-vortex-red/25"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${accents[accent]}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-vortex-muted">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-6 text-sm font-extrabold text-white transition-colors group-hover:text-vortex-red">{title}</h3>
                <p className="mt-2 min-h-10 text-xs leading-6 text-vortex-muted">{description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-vortex-red">
                  {ar ? 'استكشف' : 'Explore'} <ArrowUpRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/categories" className="inline-flex h-11 items-center justify-center rounded-xl border border-vortex-border-strong bg-vortex-black-2 px-5 text-sm font-semibold text-white transition-colors hover:border-vortex-red/40">
              {ar ? 'كل التصنيفات' : 'All categories'}
            </Link>
            <Link href="/marketplace" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-vortex-red/30 bg-vortex-red px-5 text-sm font-extrabold text-vortex-black transition-colors hover:bg-vortex-yellow">
              {ar ? 'فتح السوق' : 'Open marketplace'} <ArrowUpRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-vortex-border bg-vortex-black-2 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={ar ? 'كيف يعمل السوق' : 'HOW IT WORKS'}
            title={t.process}
            description={t.processDescription}
          />
          <ol className="grid gap-3 md:grid-cols-3">
            {t.steps.map(([title, description, Icon], index) => (
              <li key={String(title)} className="rounded-2xl border border-vortex-border bg-vortex-black-2 p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-3xl font-black text-vortex-muted">{String(index + 1).padStart(2, '0')}</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-vortex-border-strong bg-vortex-black-3 text-vortex-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-8 text-sm font-extrabold text-white">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-vortex-muted">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-vortex-border bg-vortex-black py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-vortex-border bg-vortex-black-3 p-6 sm:p-8">
            <Store className="h-6 w-6 text-vortex-red" aria-hidden="true" />
            <h2 className="mt-5 text-lg font-bold text-white">{t.sellers}</h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-vortex-muted">{t.sellerDescription}</p>
            <Link href="/become-seller" className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border border-vortex-red/30 bg-vortex-red px-5 text-sm font-extrabold text-vortex-black transition-colors hover:bg-vortex-yellow">
              {t.sellerAction} <ArrowUpRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="rounded-2xl border border-vortex-border bg-vortex-black-3 p-6 sm:p-8">
            <CircleHelp className="h-6 w-6 text-vortex-white" aria-hidden="true" />
            <h2 className="mt-5 text-lg font-bold text-white">{t.help}</h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-vortex-muted">{t.helpDescription}</p>
            <Link href="/help" className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border border-vortex-border-strong bg-vortex-black-2 px-5 text-sm font-semibold text-vortex-white transition-colors hover:border-vortex-red/40">
              {t.helpAction} <ArrowUpRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
