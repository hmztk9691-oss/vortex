import { Link } from '@/i18n/navigation';
import { Package, ClipboardList } from 'lucide-react';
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
  const current = sections.includes(section as Section) ? section as Section : 'dashboard';
  const auth = isSupabaseConfigured() ? await getAuthorizationContext() : null;
  const allowed = Boolean(auth && (auth.role === 'seller' || auth.role === 'admin'));

  let games: { id: string; name: string }[] = [];
  let categories: { id: string; game_id: string; name: string }[] = [];
  let listings: SellerListingRow[] = [];

  if (allowed && auth) {
    const supabase = await createClient();
    const [gameResult, categoryResult, listingResult] = await Promise.all([
      supabase.from('games').select('id, name').eq('is_active', true).order('name', { ascending: true }),
      supabase.from('categories').select('id, game_id, name').eq('is_active', true).order('name', { ascending: true }),
      supabase.from('listings').select('id, title, description, price_minor, currency, status, created_at, games(name), categories(name)').eq('seller_id', auth.userId).order('created_at', { ascending: false }).limit(100),
    ]);
    if (!gameResult.error) games = gameResult.data ?? [];
    if (!categoryResult.error) categories = categoryResult.data ?? [];
    if (!listingResult.error) listings = (listingResult.data ?? []) as unknown as SellerListingRow[];
    if (gameResult.error) console.error('[seller.games] query failed', { code: gameResult.error.code });
    if (categoryResult.error) console.error('[seller.categories] query failed', { code: categoryResult.error.code });
    if (listingResult.error) console.error('[seller.listings] query failed', { code: listingResult.error.code });
  }

  const tr = (en: string, arabic: string) => ar ? arabic : en;
  return (
    <div className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="tech-label mb-3 text-vortex-red">VORTEX / {tr('SELLER CENTER', 'مركز البائع')}</p>
          <h1 className="vortex-section-title font-display text-3xl font-black text-white md:text-5xl">{labels[lang][current]}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{descriptions[lang][current]}</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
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
            {current === 'products' && <SellerListingsManager locale={lang} games={games} categories={categories} listings={listings} />}
            {current === 'dashboard' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Link href="/seller/products" className="vortex-card p-5">
                  <Package className="h-5 w-5 text-vortex-red" />
                  <h2 className="mt-3 font-semibold text-white">{tr('Manage your listings', 'إدارة عروضك')}</h2>
                  <p className="mt-2 text-xs leading-5 text-vortex-muted">{tr('Add products and set your own EGP prices.', 'أضف المنتجات وحدد أسعارك بنفسك بالجنيه المصري.')}</p>
                </Link>
                <Link href="/seller/orders" className="vortex-card p-5">
                  <ClipboardList className="h-5 w-5 text-vortex-red" />
                  <h2 className="mt-3 font-semibold text-white">{tr('Fulfilment', 'تنفيذ الطلبات')}</h2>
                  <p className="mt-2 text-xs leading-5 text-vortex-muted">{tr('Review orders assigned to your store.', 'راجع الطلبات المسندة إلى متجرك.')}</p>
                </Link>
              </div>
            )}
            {current === 'orders' && <div className="vortex-card p-6 text-sm text-vortex-muted">{tr('No assigned orders yet.', 'لا توجد طلبات مسندة إليك حالياً.')}</div>}
            {current === 'earnings' && <div className="vortex-card p-6 text-sm leading-6 text-vortex-muted">{tr('Financial totals will appear only after payment verification and commission configuration. No estimated seller balance is shown.', 'ستظهر الإجماليات المالية بعد التحقق من الدفع وتحديد العمولة. لن يتم عرض مستحقات تقديرية.')}</div>}
            {current === 'payouts' && <div className="vortex-card p-6 text-sm leading-6 text-vortex-muted">{tr('Payout history will appear after an authorized operator records an actual transfer.', 'سيظهر سجل المستحقات بعد تسجيل تحويل فعلي بواسطة مسؤول مخوّل.')}</div>}
            {current === 'profile' && <div className="vortex-card p-6 text-sm text-vortex-muted">{tr('Store profile editing will be connected to verified seller profile records.', 'سيتم ربط تعديل ملف المتجر ببيانات البائع المعتمدة.')}</div>}
            {current === 'settings' && <div className="vortex-card p-6 text-sm text-vortex-muted">{tr('Seller preferences will be connected here.', 'سيتم ربط تفضيلات البائع هنا.')}</div>}
          </>
        )}
      </div>
    </div>
  );
}
