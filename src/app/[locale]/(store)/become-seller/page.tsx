import { Link } from '@/i18n/navigation';
import { ArrowRight, BadgeCheck, BarChart3, Headset, ShieldCheck, Wallet } from 'lucide-react';

export default async function BecomeSellerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ar = locale === 'ar';

  const benefits = ar
    ? [
        { icon: ShieldCheck, title: 'طلبات واضحة', body: 'تابع حالة كل طلب ومراحله وسجل التعاملات المرتبط به.' },
        { icon: Wallet, title: 'مستحقات قابلة للمراجعة', body: 'اعرف قيمة المبيعات والعمولة والمدفوعات المسجلة.' },
        { icon: BarChart3, title: 'إدارة منتجاتك', body: 'جهّز عروضك وتفاصيل التنفيذ قبل إتاحة النشر.' },
        { icon: Headset, title: 'مساحة دعم', body: 'مسار واضح للمساعدة وحل مشكلات الطلبات.' },
      ]
    : [
        { icon: ShieldCheck, title: 'Clear order tracking', body: 'Follow each order, its milestones and related activity history.' },
        { icon: Wallet, title: 'Traceable seller payouts', body: 'Review sales, platform commission and recorded payouts.' },
        { icon: BarChart3, title: 'Listing management', body: 'Prepare your offers and fulfilment details before publishing.' },
        { icon: Headset, title: 'Seller support', body: 'A clear path for help with orders and marketplace issues.' },
      ];

  return (
    <div className="min-h-[75vh]">
      <section className="relative overflow-hidden border-b border-white/[0.07] bg-vortex-black">
        <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-24 h-80 w-80 rounded-full border border-vortex-red/20" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <p className="tech-label text-vortex-yellow">{ar ? 'مركز البائعين / ابدأ' : 'SELLER CENTER / GET STARTED'}</p>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-black leading-tight text-white sm:text-5xl md:text-6xl">
            {ar ? 'حوّل خبرتك في الألعاب إلى متجر منظم.' : 'Turn your gaming expertise into a focused store.'}
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-vortex-muted md:text-base">
            {ar
              ? 'جهّز ملف البائع وعروضك وطريقة تنفيذ الطلبات. طلبات الانضمام والنشر ستُفتح بعد تجهيز بيئة الاختبار ومراجعة إجراءات البائعين.'
              : 'Prepare your seller profile, listings and fulfilment approach. Applications and publishing will open after the seller review workflow and isolated test environment are ready.'}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#seller-requirements" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-vortex-yellow bg-vortex-yellow px-6 text-sm font-extrabold text-vortex-black hover:bg-[#FFE04A]">
              {ar ? 'متطلبات البائع' : 'Seller requirements'} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </a>
            <Link href="/seller/dashboard" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 px-6 text-sm font-semibold text-white hover:bg-white/[0.04]">
              {ar ? 'معاينة مركز البائع' : 'Preview seller center'}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-vortex-yellow/20 bg-vortex-yellow/[0.07] text-vortex-yellow">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-5 text-base font-bold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-vortex-muted">{body}</p>
            </article>
          ))}
        </section>

        <section id="seller-requirements" className="grid gap-8 lg:grid-cols-[1fr_0.85fr]">
          <div>
            <p className="tech-label text-vortex-yellow">{ar ? 'قبل التقديم' : 'BEFORE YOU APPLY'}</p>
            <h2 className="mt-3 font-display text-2xl font-black text-white md:text-3xl">
              {ar ? 'جهّز أساسيات متجرك' : 'Get your store essentials ready'}
            </h2>
            <ul className="mt-6 space-y-4">
              {(ar
                ? ['اسم متجر واضح ووصف دقيق لما تبيعه.', 'تفاصيل كل منتج وشروط التسليم ومدة التنفيذ.', 'وسيلة تواصل صالحة لمتابعة الطلبات.', 'الاستعداد لمراجعة هوية البائع وفق سياسة المنصة.']
                : ['A clear store name and an accurate description of what you sell.', 'Listing details, fulfilment terms and expected delivery time.', 'A reliable contact method for order coordination.', 'Readiness for seller identity review under marketplace policy.']
              ).map((item, index) => (
                <li key={item} className="flex gap-3 rounded-xl border border-white/[0.07] p-4">
                  <span className="font-display text-sm font-bold text-vortex-yellow">0{index + 1}</span>
                  <span className="text-sm leading-6 text-vortex-muted">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="h-fit rounded-2xl border border-vortex-yellow/20 bg-vortex-yellow/[0.035] p-6">
            <div className="flex items-center gap-3">
              <BadgeCheck className="h-5 w-5 text-vortex-yellow" />
              <p className="tech-label text-vortex-yellow">{ar ? 'حالة التقديم' : 'APPLICATION STATUS'}</p>
            </div>
            <h3 className="mt-5 text-xl font-bold text-white">{ar ? 'التقديم غير متاح حالياً' : 'Applications are not open yet'}</h3>
            <p className="mt-3 text-sm leading-7 text-vortex-muted">
              {ar
                ? 'هذه صفحة تعريفية وتجهيزية فقط. لا يتم إرسال بيانات أو إنشاء طلب بائع في المعاينة الحالية.'
                : 'This is an informational preparation page only. No personal data is submitted and no seller application is created in this preview.'}
            </p>
            <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs text-vortex-muted">{ar ? 'الخطوة التالية' : 'NEXT STEP'}</p>
              <p className="mt-2 text-sm font-semibold text-white">{ar ? 'تفعيل مراجعة البائعين بعد تجهيز بيئة الاختبار.' : 'Enable seller review after the isolated test environment is ready.'}</p>
            </div>
            <button disabled className="mt-5 h-12 w-full cursor-not-allowed rounded-xl bg-vortex-yellow/40 text-sm font-bold text-black/60">
              {ar ? 'التقديم قريباً' : 'Application opening soon'}
            </button>
          </aside>
        </section>
      </div>
    </div>
  );
}
