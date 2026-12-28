import { getLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/authorization';
import { Link } from '@/i18n/navigation';
import { ArrowUpRight, ShieldCheck, Activity, Package, CreditCard, ShoppingBag, Users, Wallet } from 'lucide-react';

const destinations = [
  { href: '/admin/orders', en: 'Order operations', ar: 'إدارة الطلبات', detailEn: 'Review order lifecycle and seller assignment.', detailAr: 'مراجعة حالة الطلبات وتعيين البائعين.', icon: ShoppingBag },
  { href: '/admin/products', en: 'Listing moderation', ar: 'مراجعة المنتجات', detailEn: 'Prepare the product review workspace.', detailAr: 'مساحة مراجعة المنتجات واعتمادها.', icon: Package },
  { href: '/admin/payments', en: 'Payment review', ar: 'مراجعة المدفوعات', detailEn: 'Manual transfer verification workflow.', detailAr: 'مراجعة التحويلات اليدوية والتحقق منها.', icon: CreditCard },
  { href: '/admin/payouts', en: 'Seller payouts', ar: 'مستحقات البائعين', detailEn: 'Reconcile partial and batched payouts.', detailAr: 'تسوية المستحقات والدفعات الجزئية والمجمعة.', icon: Wallet },
  { href: '/admin/users', en: 'User accounts', ar: 'حسابات المستخدمين', detailEn: 'Account and role review workspace.', detailAr: 'مراجعة الحسابات والأدوار والصلاحيات.', icon: Users },
  { href: '/admin/reports', en: 'Reports & audit', ar: 'التقارير وسجل المراجعة', detailEn: 'Build reporting from verified records.', detailAr: 'التقارير المبنية على السجلات المعتمدة.', icon: Activity },
  { href: '/admin/security/mfa', en: 'Account security', ar: 'أمان الحساب', detailEn: 'Set up and verify administrator multi-factor authentication.', detailAr: 'إعداد وتأكيد المصادقة متعددة العوامل لحساب المدير.', icon: ShieldCheck },
];

export default async function AdminOverviewPage() {
  const locale = await getLocale();
  await requireAdmin(locale);
  const ar = locale === 'ar';
  const copy = ar ? {
    eyebrow: 'مساحة الإدارة / نظرة عامة',
    title: 'مركز إدارة VORTEX',
    intro: 'واجهة الإدارة جاهزة بصرياً. ستظهر الأرقام والعمليات هنا بعد ربط مصادر البيانات المعتمدة.',
    preview: 'معاينة تصميم — بيانات غير متصلة',
    integrity: 'سلامة البيانات أولاً',
    integrityText: 'لن نعرض أرقام مبيعات أو أرصدة أو مستخدمين تجريبية على أنها بيانات حقيقية. جميع مؤشرات الأداء تظل فارغة حتى تتصل بمصدر موثوق.',
    workspace: 'مساحات العمل',
    workspaceText: 'انتقل إلى القسم المطلوب لمراجعة تصميمه وحالاته الفارغة.',
    status: 'بانتظار ربط البيانات',
    metrics: ['المستخدمون','الطلبات','المدفوعات','مستحقات البائعين'],
    metricNotes: ['لا توجد بيانات متصلة','لا توجد بيانات متصلة','لا توجد بيانات متصلة','لا توجد بيانات متصلة'],
  } : {
    eyebrow: 'ADMIN / OVERVIEW',
    title: 'VORTEX Control Center',
    intro: 'The administration interface is visually prepared. Verified operational data will appear here after approved data sources are connected.',
    preview: 'DESIGN PREVIEW — DATA NOT CONNECTED',
    integrity: 'Data integrity first',
    integrityText: 'No demo sales, balances or user counts are presented as real business metrics. Operational figures remain blank until connected to an authorized source.',
    workspace: 'Workspaces',
    workspaceText: 'Open a section to review its layout and empty states.',
    status: 'Awaiting data connection',
    metrics: ['Users','Orders','Payments','Seller payable'],
    metricNotes: ['No connected records','No connected records','No connected records','No connected records'],
  };
  return <div className="space-y-7">
    <header className="space-y-3">
      <p className="tech-label text-vortex-red">{copy.eyebrow}</p>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl"><h2 className="vortex-section-title text-2xl font-black text-white sm:text-3xl">{copy.title}</h2><p className="mt-3 text-sm leading-6 text-vortex-muted">{copy.intro}</p></div>
        <span className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-[10px] font-bold tracking-wider text-vortex-muted">{copy.preview}</span>
      </div>
    </header>
    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {copy.metrics.map((label, i) => <div key={label} className="vortex-card min-w-0 p-4 sm:p-5"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 font-display text-2xl font-black text-white">—</p><p className="mt-2 text-[11px] leading-4 text-vortex-muted">{copy.metricNotes[i]}</p></div>)}
    </section>
    <section className="vortex-card p-5 sm:p-6">
      <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-vortex-red"/><div><h3 className="font-semibold text-white">{copy.integrity}</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-vortex-muted">{copy.integrityText}</p></div></div>
    </section>
    <section className="space-y-4">
      <div><h3 className="vortex-section-title text-lg font-bold text-white">{copy.workspace}</h3><p className="mt-1 text-xs text-vortex-muted">{copy.workspaceText}</p></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {destinations.map(({href,en,ar:arTitle,detailEn,detailAr,icon:Icon}) => <Link key={href} href={href} className="vortex-card group flex min-h-32 items-start gap-3 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]"><Icon className="h-5 w-5 text-vortex-red"/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-white">{ar ? arTitle : en}</span><span className="mt-2 block text-xs leading-5 text-vortex-muted">{ar ? detailAr : detailEn}</span></span><ArrowUpRight className="h-4 w-4 shrink-0 text-vortex-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-vortex-red"/></Link>)}
      </div>
    </section>
    <p className="text-[11px] leading-5 text-vortex-muted">{copy.status}</p>
  </div>;
}
