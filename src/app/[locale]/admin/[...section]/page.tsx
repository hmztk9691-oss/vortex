import { Link } from '@/i18n/navigation';
import { requireAdmin } from '@/lib/auth/authorization';
import { ShieldCheck, ClipboardList } from 'lucide-react';
import { SellerApplicationReview } from '@/components/admin/seller-application-review';
import { ListingModeration } from '@/components/admin/listing-moderation';
import { ReviewModeration } from '@/components/admin/review-moderation';
import { FinancialOperations } from '@/components/admin/financial-operations';

const sections = ['users','sellers','seller-applications','products','categories','games','coupons','orders','reviews','payments','refunds','disputes','commissions','payouts','kyc','support','audit-logs','reports','settings'];

const copy = {
  en: {
    eyebrow:'ADMINISTRATION / WORKSPACE',
    preview:'DESIGN PREVIEW · DATA NOT CONNECTED',
    navLabel:'Administration sections',
    empty:'No connected records are available in this preview.',
    status:'Read-only preview. No administrative or financial action is performed here.',
    safeguard:'Security and audit controls',
    safeguardText:'Real administrative operations require server-side role verification, immutable audit events, idempotent state transitions and a separately tested database environment. All controls in this preview are read-only.',
    records:'Records',
    metrics:['Total records','Pending review','Recently updated'],
    metricDetails:['Loaded from an authorized data source','Requires staff attention','Audit-backed activity'],
    titles:{
      users:'Users',sellers:'Sellers','seller-applications':'Seller applications',products:'Products',reviews:'Reviews',
      categories:'Categories',games:'Games',coupons:'Coupons',orders:'Orders',payments:'Payment review',
      refunds:'Refunds',disputes:'Disputes',commissions:'Commission rules',payouts:'Seller payouts',
      kyc:'Seller verification',support:'Support','audit-logs':'Audit log',reports:'Reports',settings:'Settings'
    },
    descriptions:{
      users:'Review account records, roles and account status. Role changes require privileged audited actions.',
      sellers:'Review seller accounts, store status and marketplace eligibility.',
      'seller-applications':'Process seller applications with documented review decisions.',
      products:'Moderate submitted listings and publication status.',
      reviews:'Review buyer feedback and control public publication after moderation.',
      categories:'Organize marketplace categories and visibility.',
      games:'Manage the game catalogue and its marketplace relationships.',
      coupons:'Configure promotional rules with explicit validity and usage limits.',
      orders:'Trace order ownership, assigned seller and fulfilment events.',
      payments:'Verify buyer-submitted external transfers against the operator account.',
      refunds:'Review refund requests and record approved financial adjustments.',
      disputes:'Investigate buyer-seller disputes with an auditable case history.',
      commissions:'Manage future commission rules without recalculating historical order snapshots.',
      payouts:'Prepare and reconcile manual seller payouts with order-level allocations.',
      kyc:'Review seller verification documents with restricted access.',
      support:'Manage support conversations and escalation status.',
      'audit-logs':'Inspect privileged actions and sensitive state transitions.',
      reports:'Review reconciled marketplace and financial reporting.',
      settings:'Manage marketplace configuration and payment destination settings.'
    },
    columns:['Reference','Record','Owner','Status','Updated'],
    paymentNote:'Compare the submitted reference, claimed amount and timestamp with the actual incoming transfer in the operator account. A receipt image alone is not proof of settlement.',
    payoutNote:'A single payout can allocate funds to multiple seller order balances. One order balance can also be settled across multiple payouts. Every allocation must remain within the reconciled outstanding amount.',
    orderNote:'Each order must retain seller assignment, acceptance, work-start, completion, buyer confirmation and dispute events with their actors and timestamps.',
    commissionNote:'The commission rate and calculated amount are snapshotted when an order is created. Future rate changes must never recalculate historical orders. Store Egyptian pound values as integer piastres.'
  },
  ar: {
    eyebrow:'الإدارة / مساحة العمل',
    preview:'معاينة التصميم · البيانات غير متصلة',
    navLabel:'أقسام الإدارة',
    empty:'لا توجد سجلات متصلة في هذه المعاينة.',
    status:'معاينة للقراءة فقط. لا يتم تنفيذ أي إجراء إداري أو مالي هنا.',
    safeguard:'ضوابط الأمان والمراجعة',
    safeguardText:'تتطلب العمليات الإدارية الفعلية التحقق من الصلاحيات على الخادم، وسجلات مراجعة غير قابلة للتعديل، وانتقالات حالة تمنع التكرار، وبيئة قاعدة بيانات مستقلة تم اختبارها. جميع عناصر هذه المعاينة للقراءة فقط.',
    records:'السجلات',
    metrics:['إجمالي السجلات','بانتظار المراجعة','آخر تحديث'],
    metricDetails:['تُحمّل من مصدر بيانات معتمد','تتطلب مراجعة المسؤول','نشاط موثق في سجل المراجعة'],
    titles:{
      users:'المستخدمون',sellers:'البائعون','seller-applications':'طلبات البائعين',products:'المنتجات',reviews:'التقييمات',
      categories:'التصنيفات',games:'الألعاب',coupons:'قسائم الخصم',orders:'الطلبات',payments:'مراجعة المدفوعات',
      refunds:'المبالغ المستردة',disputes:'النزاعات',commissions:'قواعد العمولة',payouts:'مستحقات البائعين',
      kyc:'التحقق من البائعين',support:'الدعم','audit-logs':'سجل المراجعة',reports:'التقارير',settings:'الإعدادات'
    },
    descriptions:{
      users:'مراجعة سجلات الحسابات والأدوار وحالة المستخدم. تتطلب تغييرات الصلاحيات إجراءات موثقة بصلاحيات مرتفعة.',
      sellers:'مراجعة حسابات البائعين وحالة المتاجر وأهلية البيع في السوق.',
      'seller-applications':'مراجعة طلبات الانضمام واتخاذ قرارات موثقة.',
      products:'مراجعة المنتجات المقدمة وحالة نشرها.',
      reviews:'مراجعة تقييمات المشترين والتحكم في نشرها للعامة بعد المراجعة.',
      categories:'تنظيم تصنيفات السوق والتحكم في ظهورها.',
      games:'إدارة قائمة الألعاب وارتباطها بعروض السوق.',
      coupons:'إعداد قواعد الخصم مع تحديد الصلاحية وحدود الاستخدام.',
      orders:'تتبع ملكية الطلب والبائع المسؤول وأحداث التنفيذ.',
      payments:'مطابقة التحويلات الخارجية التي يرسلها المشتري مع الحساب الفعلي للمشغل.',
      refunds:'مراجعة طلبات الاسترداد وتسجيل التسويات المالية المعتمدة.',
      disputes:'فحص النزاعات بين المشتري والبائع مع الاحتفاظ بسجل موثق للحالة.',
      commissions:'إدارة قواعد العمولة المستقبلية دون إعادة احتساب الطلبات السابقة.',
      payouts:'تجهيز ومطابقة مستحقات البائعين اليدوية وتوزيعها على الطلبات.',
      kyc:'مراجعة مستندات التحقق من البائعين بصلاحيات وصول مقيدة.',
      support:'إدارة محادثات الدعم وحالات التصعيد.',
      'audit-logs':'فحص الإجراءات ذات الصلاحيات المرتفعة والتغييرات الحساسة.',
      reports:'مراجعة تقارير السوق والبيانات المالية بعد مطابقتها.',
      settings:'إدارة إعدادات السوق ووجهة استلام المدفوعات.'
    },
    columns:['المرجع','السجل','المالك','الحالة','آخر تحديث'],
    paymentNote:'يجب مطابقة مرجع التحويل والمبلغ المعلن ووقته مع التحويل الوارد فعلياً إلى حساب المشغل. صورة الإيصال وحدها لا تثبت وصول المبلغ.',
    payoutNote:'يمكن للتحويل الواحد توزيع المبلغ على مستحقات عدة طلبات للبائع، كما يمكن سداد مستحقات الطلب الواحد على عدة دفعات. يجب ألا يتجاوز أي توزيع الرصيد المتبقي بعد المطابقة.',
    orderNote:'يجب الاحتفاظ بالبائع المخصص لكل طلب، وقبول الطلب، وبدء التنفيذ، والإتمام، وتأكيد المشتري، وأحداث النزاع، مع تسجيل منفذ كل إجراء وتوقيته.',
    commissionNote:'يتم حفظ نسبة العمولة وقيمتها المحسوبة وقت إنشاء الطلب. لا يجوز أن تؤدي تغييرات النسب المستقبلية إلى إعادة احتساب الطلبات السابقة. تُحفظ قيم الجنيه المصري بالقروش كأعداد صحيحة.'
  }
};

export default async function AdminSectionPage({params}:{params:Promise<{locale:string;section?:string[]}>}) {
  const {locale,section=[]}=await params;
  await requireAdmin(locale);
  const lang=locale==='ar'?'ar':'en';
  const c=copy[lang];
  const key=section[0] ?? '';
  const valid=sections.includes(key);
  const title=valid ? c.titles[key as keyof typeof c.titles] : (lang==='ar'?'قسم الإدارة':'Administration section');
  const description=valid ? c.descriptions[key as keyof typeof c.descriptions] : (lang==='ar'?'هذا القسم غير متاح.':'This administration section is not available.');
  const note=key==='payments'?c.paymentNote:key==='payouts'?c.payoutNote:key==='orders'?c.orderNote:key==='commissions'?c.commissionNote:null;
  if (key === 'seller-applications') return <div className="space-y-6">
    <header className="space-y-2">
      <p className="tech-label text-vortex-red">{c.eyebrow}</p>
      <h2 className="vortex-section-title text-2xl font-black text-white">{title}</h2>
      <p className="max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p>
    </header>
    <SellerApplicationReview locale={lang} />
  </div>;
  if (key === 'reviews') return <div className="space-y-6">
    <header className="space-y-2">
      <p className="tech-label text-vortex-red">{c.eyebrow}</p>
      <h2 className="vortex-section-title text-2xl font-black text-white">{title}</h2>
      <p className="max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p>
    </header>
    <ReviewModeration locale={lang} />
  </div>;
  if (key === 'payments' || key === 'disputes' || key === 'refunds') return <div className="space-y-6">
    <header className="space-y-2">
      <p className="tech-label text-vortex-red">{c.eyebrow}</p>
      <h2 className="vortex-section-title text-2xl font-black text-white">{title}</h2>
      <p className="max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p>
    </header>
    <FinancialOperations type={key} locale={lang} />
  </div>;
  if (key === 'products') return <div className="space-y-6">
    <header className="space-y-2">
      <p className="tech-label text-vortex-red">{c.eyebrow}</p>
      <h2 className="vortex-section-title text-2xl font-black text-white">{title}</h2>
      <p className="max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p>
    </header>
    <ListingModeration locale={lang} />
  </div>;
  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="tech-label mb-2 text-vortex-red">{c.eyebrow}</p><h2 className="vortex-section-title text-2xl font-black text-white">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p></div>
      <span className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[10px] font-bold text-vortex-muted">{c.preview}</span>
    </header>
    <nav aria-label={c.navLabel} className="flex gap-2 overflow-x-auto pb-2">{sections.map(sectionKey=><Link key={sectionKey} href={`/admin/${sectionKey}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs ${key===sectionKey?'border-vortex-red/50 bg-vortex-red/10 text-white':'border-white/10 text-vortex-muted'}`}>{c.titles[sectionKey as keyof typeof c.titles]}</Link>)}</nav>
    <section className="grid gap-3 sm:grid-cols-3">{c.metrics.map((label,i)=><div key={label} className="vortex-card p-4"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 font-display text-2xl font-black text-white">—</p><p className="mt-2 text-[11px] leading-4 text-vortex-muted">{c.metricDetails[i]}</p></div>)}</section>
    {note && <section className="vortex-card p-5"><div className="flex items-start gap-3"><ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-vortex-red"/><p className="text-sm leading-7 text-vortex-muted">{note}</p></div></section>}
    <section className="vortex-card p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-semibold text-white">{c.records}: {title}</h3><span className="text-xs text-vortex-muted">{c.empty}</span></div><div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead><tr className="border-b border-white/10 text-start text-xs text-vortex-muted">{c.columns.map(column=><th key={column} className="px-3 py-3 text-start font-medium">{column}</th>)}</tr></thead><tbody><tr><td colSpan={c.columns.length} className="px-3 py-10 text-center text-xs text-vortex-muted">{c.empty}</td></tr></tbody></table></div></section>
    <section className="vortex-card p-5"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-vortex-red"/><div><h3 className="font-semibold text-white">{c.safeguard}</h3><p className="mt-2 text-sm leading-7 text-vortex-muted">{c.safeguardText}</p></div></div></section>
    <p className="text-xs leading-5 text-vortex-muted">{c.status}</p>
  </div>;
}
