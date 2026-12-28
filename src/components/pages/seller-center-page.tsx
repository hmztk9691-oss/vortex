import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { Package, ClipboardList, ShieldCheck, Store, Clock3, AlertCircle } from 'lucide-react';
import { SellerListingsManager } from '@/components/marketplace/seller-listings-manager';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type Section = 'dashboard' | 'products' | 'orders' | 'earnings' | 'payouts' | 'profile' | 'settings';
type SellerListingRow = {
  id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'REMOVED';
  created_at: string;
  games: { name: string } | null;
  categories: { name: string } | null;
};
type SellerOrderRow = {
  id: string;
  listing_id: string;
  quantity: number;
  total_price_minor: number;
  currency: string;
  status: string;
  created_at: string;
};

const sections: Section[] = ['dashboard', 'products', 'orders', 'earnings', 'payouts', 'profile', 'settings'];
const labels = {
  en: { dashboard: 'Overview', products: 'My listings', orders: 'Orders', earnings: 'Earnings', payouts: 'Payouts', profile: 'Store profile', settings: 'Settings' },
  ar: { dashboard: 'نظرة عامة', products: 'عروضي', orders: 'الطلبات', earnings: 'الأرباح', payouts: 'المستحقات', profile: 'ملف المتجر', settings: 'الإعدادات' },
};
const descriptions = {
  en: { dashboard: 'Manage your store and follow your next actions.', products: 'Create offers and set your own prices in Egyptian pounds.', orders: 'Orders assigned to your seller account.', earnings: 'A clear view of reconciled sales and seller balances.', payouts: 'Manual seller transfers recorded by the platform.', profile: 'Your public store identity.', settings: 'Seller preferences and account security.' },
  ar: { dashboard: 'أدر متجرك وتابع الخطوات المطلوبة.', products: 'أنشئ عروضك وحدد أسعارك بنفسك بالجنيه المصري.', orders: 'الطلبات المسندة إلى حساب البائع الخاص بك.', earnings: 'عرض المبيعات التي تمت مطابقتها والمستحقات.', payouts: 'التحويلات اليدوية المسجلة من المنصة.', profile: 'هوية متجرك الظاهرة للعملاء.', settings: 'تفضيلات البائع وأمان الحساب.' },
};

export async function SellerCenterPage({ locale, section = 'dashboard' }: { locale: string; section?: string }) {
  const ar = locale === 'ar';
  const lang = ar ? 'ar' : 'en';
  if (!sections.includes(section as Section)) notFound();
  const current = section as Section;
  const auth = isSupabaseConfigured() ? await getAuthorizationContext() : null;
  const allowed = Boolean(auth && auth.role === 'seller');

  let games: { id: string; name: string }[] = [];
  let categories: { id: string; game_id: string; name: string; slug: string }[] = [];
  let listings: SellerListingRow[] = [];
  let listingsUnavailable = false;
  let sellerOrders: SellerOrderRow[] = [];
  let profileEmail: string | null = null;
  let dataUnavailable = false;

  if (allowed && auth) {
    const supabase = await createClient();
    const [gameResult, categoryResult, listingResult] = await Promise.all([
      supabase.from('games').select('id, name').eq('is_active', true).order('name', { ascending: true }),
      supabase.from('categories').select('id, game_id, name, slug').eq('is_active', true).order('name', { ascending: true }),
      supabase.from('listings').select('id, title, description, price_minor, currency, status, created_at, games(name), categories(name)').eq('seller_id', auth.userId).order('created_at', { ascending: false }).limit(100),
    ]);
    if (!gameResult.error) games = gameResult.data ?? [];
    else dataUnavailable = true;
    if (!categoryResult.error) categories = categoryResult.data ?? [];
    else dataUnavailable = true;
    if (!listingResult.error) listings = (listingResult.data ?? []) as unknown as SellerListingRow[];
    else {
      listingsUnavailable = true;
      dataUnavailable = true;
    }
    if (gameResult.error) console.error('[seller.games] query failed', { code: gameResult.error.code });
    if (categoryResult.error) console.error('[seller.categories] query failed', { code: categoryResult.error.code });
    if (listingResult.error) console.error('[seller.listings] query failed', { code: listingResult.error.code });

    if (current === 'orders') {
      const { data, error } = await supabase
        .from('orders')
        .select('id, listing_id, quantity, total_price_minor, currency, status, created_at')
        .eq('seller_id', auth.userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) {
        dataUnavailable = true;
        console.error('[seller.orders] query failed', { code: error.code });
      } else {
        sellerOrders = (data ?? []) as SellerOrderRow[];
      }
    }

    if (current === 'profile') {
      const { data: userResult, error } = await supabase.auth.getUser();
      if (error) {
        dataUnavailable = true;
        console.error('[seller.profile] auth lookup failed');
      } else {
        profileEmail = userResult.user?.email ?? null;
      }
    }
  }

  const tr = (en: string, arabic: string) => ar ? arabic : en;
  return (
    <div className="min-h-[70vh]">
      <section className="page-intro bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <p className="tech-label mb-3 text-vortex-red">VORTEX / {tr('SELLER CENTER', 'مركز البائع')}</p>
          <h1 className="vortex-section-title font-display text-4xl font-black text-white md:text-6xl">{labels[lang][current]}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{descriptions[lang][current]}</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        {allowed && dataUnavailable && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-vortex-red/25 bg-vortex-red/[0.06] p-4 text-xs leading-6 text-vortex-muted">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red" />
            {tr('Some seller data could not be loaded. Empty states are hidden where the database request failed.', 'تعذر تحميل بعض بيانات البائع. لن نعرض رسالة تفيد بعدم وجود بيانات عندما يفشل استعلام قاعدة البيانات.')}
          </div>
        )}
        {!allowed ? (
          <section className="vortex-card mx-auto max-w-2xl p-6">
            <h2 className="text-xl font-bold text-white">{tr('Seller approval required', 'يلزم اعتماد حساب البائع')}</h2>
            <p className="mt-3 text-sm leading-7 text-vortex-muted">{tr('Seller tools are available only after an application is reviewed and the seller role is granted. Your account cannot create listings or set prices before approval.', 'تتاح أدوات البائع بعد مراجعة طلب الانضمام ومنح الحساب صلاحية البائع. لا يمكن لحسابك إنشاء عروض أو تحديد أسعار قبل الاعتماد.')}</p>
            <Link href="/become-seller" className="vortex-button-primary mt-5 inline-flex h-11 items-center justify-center px-5 text-sm">{tr('Apply to become a seller', 'قدّم طلب الانضمام كبائع')}</Link>
          </section>
        ) : (
          <>
            <nav aria-label={tr('Seller sections', 'أقسام البائع')} className="flex gap-2 overflow-x-auto pb-2">
              {sections.map((item) => <Link key={item} href={`/seller/${item}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs ${current === item ? 'border-vortex-red/50 bg-vortex-red/10 text-white' : 'border-white/10 text-vortex-muted'}`}>{labels[lang][item]}</Link>)}
            </nav>
            {current === 'products' && <SellerListingsManager locale={lang} games={games} categories={categories} listings={listings} listingsUnavailable={listingsUnavailable} />}
            {current === 'dashboard' && (dataUnavailable ? (
              <div role="alert" className="vortex-card p-7 text-center text-sm text-vortex-muted">{tr('Seller overview could not be loaded. Retry later to avoid showing incomplete totals.', 'تعذر تحميل ملخص البائع. أعد المحاولة لاحقاً حتى لا نعرض أرقاماً غير مكتملة.')}</div>
            ) : (
              <section className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: tr('Latest listings loaded', 'العروض المحمّلة مؤخراً'), value: listings.length, icon: Package },
                    { label: tr('Published in latest 100', 'منشور ضمن آخر 100'), value: listings.filter((item) => item.status === 'ACTIVE').length, icon: Store },
                    { label: tr('Drafts in latest 100', 'مسودات ضمن آخر 100'), value: listings.filter((item) => item.status === 'DRAFT').length, icon: Clock3 },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="vortex-card p-4">
                      <div className="flex items-center justify-between gap-3"><p className="text-xs text-vortex-muted">{label}</p><Icon className="h-4 w-4 text-vortex-red" /></div>
                      <p className="mt-4 font-display text-3xl font-black text-white">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Link href="/seller/products" className="vortex-card group p-5 transition-colors hover:border-vortex-red/40">
                    <Package className="h-5 w-5 text-vortex-red" />
                    <h2 className="mt-3 font-semibold text-white group-hover:text-vortex-red">{tr('Manage your listings', 'إدارة عروضك')}</h2>
                    <p className="mt-2 text-xs leading-5 text-vortex-muted">{tr('Create offers, set your own EGP prices and track review status.', 'أنشئ عروضك وحدد أسعارك بالجنيه المصري وتابع حالة المراجعة.')}</p>
                  </Link>
                  <Link href="/seller/orders" className="vortex-card group p-5 transition-colors hover:border-vortex-red/40">
                    <ClipboardList className="h-5 w-5 text-vortex-red" />
                    <h2 className="mt-3 font-semibold text-white group-hover:text-vortex-red">{tr('View assigned orders', 'عرض الطلبات المسندة')}</h2>
                    <p className="mt-2 text-xs leading-5 text-vortex-muted">{tr('Review real orders assigned to your seller account.', 'راجع الطلبات الفعلية المسندة إلى حساب البائع.')}</p>
                  </Link>
                </div>
              </section>
            ))}
            {current === 'orders' && !dataUnavailable && (sellerOrders.length === 0 ? (
              <div className="vortex-card p-8 text-center">
                <ClipboardList className="mx-auto h-8 w-8 text-vortex-red" />
                <h2 className="mt-4 text-base font-bold text-white">{tr('No assigned orders yet', 'لا توجد طلبات مسندة إليك بعد')}</h2>
                <p className="mt-2 text-sm leading-6 text-vortex-muted">{tr('Orders assigned to your seller account will appear here.', 'ستظهر هنا الطلبات التي يتم إسنادها إلى حساب البائع الخاص بك.')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sellerOrders.map((order) => (
                  <article key={order.id} className="vortex-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[10px] text-vortex-muted">{tr('Order reference', 'رقم الطلب')}</p>
                      <Link href={`/orders/${order.id}`} className="mt-1 inline-flex break-all font-mono text-xs text-white underline decoration-vortex-red/50 underline-offset-4 hover:text-vortex-red">{order.id} · {tr("Details & chat", "التفاصيل والمحادثة")}</Link>
                      <p className="mt-2 text-xs text-vortex-muted">{tr('Quantity', 'الكمية')}: {order.quantity} · {new Date(order.created_at).toLocaleDateString(ar ? 'ar-EG' : 'en-EG')}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] text-vortex-muted">{order.status.replaceAll('_', ' ')}</span>
                      <span className="text-sm font-bold text-white">{new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { style: 'currency', currency: order.currency, maximumFractionDigits: 2 }).format(order.total_price_minor / 100)}</span>
                    </div>
                  </article>
                ))}
              </div>
            ))}
            {current === 'earnings' && <div className="vortex-card p-6 text-sm leading-6 text-vortex-muted">{tr('Financial totals will appear only after payment verification and commission configuration. No estimated seller balance is shown.', 'ستظهر الإجماليات المالية بعد التحقق من الدفع وتحديد العمولة. لن يتم عرض مستحقات تقديرية.')}</div>}
            {current === 'payouts' && <div className="vortex-card p-6 text-sm leading-6 text-vortex-muted">{tr('Payout history will appear after an authorized operator records an actual transfer.', 'سيظهر سجل المستحقات بعد تسجيل تحويل فعلي بواسطة مسؤول مخوّل.')}</div>}
            {current === 'profile' && !dataUnavailable && (
              <section className="vortex-card max-w-2xl p-6">
                <div className="flex items-center gap-3"><Store className="h-5 w-5 text-vortex-red" /><h2 className="font-semibold text-white">{tr('Seller account identity', 'بيانات حساب البائع')}</h2></div>
                <div className="mt-5 border-t border-white/[0.07] pt-4">
                  <p className="text-xs text-vortex-muted">{tr('Verified sign-in email', 'بريد تسجيل الدخول')}</p>
                  <p className="mt-2 break-all text-sm font-medium text-white">{profileEmail ?? tr('No email is available for this session', 'لا يوجد بريد متاح لهذه الجلسة')}</p>
                </div>
                <p className="mt-5 flex items-start gap-2 rounded-lg border border-white/10 p-3 text-xs leading-5 text-vortex-muted"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red" />{tr('Public store name and branding remain read-only until the dedicated seller profile workflow is implemented.', 'اسم المتجر وهويته العامة يظلان للعرض فقط حتى تنفيذ إدارة ملف المتجر بشكل آمن.')}</p>
              </section>
            )}
            {current === 'settings' && (
              <section className="vortex-card max-w-2xl p-6">
                <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-vortex-red" /><h2 className="font-semibold text-white">{tr('Account and seller access', 'الحساب وصلاحيات البائع')}</h2></div>
                <p className="mt-3 text-sm leading-6 text-vortex-muted">{tr('Seller permissions are read from verified account claims. Payment gateways remain disabled, and no seller payout is calculated until a commission policy and verified transfer workflow are configured.', 'تُقرأ صلاحيات البائع من بيانات الحساب الموثقة. بوابات الدفع ما زالت متوقفة، ولا يتم حساب مستحقات قبل إعداد سياسة العمولة وآلية التحويل والتحقق.')}</p>
                <div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-white/10 px-3 py-2 text-xs text-vortex-muted">{tr('Verified role', 'صلاحية موثقة')}</span><span className="rounded-full border border-white/10 px-3 py-2 text-xs text-vortex-muted">{tr('Manual payment review', 'مراجعة دفع يدوية')}</span></div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
