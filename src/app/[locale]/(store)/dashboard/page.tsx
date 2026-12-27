import { Link } from '@/i18n/navigation';
import { ClipboardList, Heart, Settings, UserRound, Store, Headset } from 'lucide-react';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default async function AccountDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const auth = isSupabaseConfigured() ? await getAuthorizationContext() : null;
  const items = [
    { href: '/orders', title: ar ? 'طلباتي' : 'My orders', body: ar ? 'تابع حالة مشترياتك.' : 'Track your purchases and order status.', icon: ClipboardList },
    { href: '/wishlist', title: ar ? 'المحفوظات' : 'Saved items', body: ar ? 'ارجع للعروض التي حفظتها.' : 'Return to listings you saved.', icon: Heart },
    { href: '/profile', title: ar ? 'الملف الشخصي' : 'Profile', body: ar ? 'راجع بيانات حسابك.' : 'Review your account details.', icon: UserRound },
    { href: '/settings', title: ar ? 'الإعدادات' : 'Settings', body: ar ? 'إدارة تفضيلاتك وأمان الحساب.' : 'Manage preferences and account security.', icon: Settings },
    { href: '/seller/dashboard', title: ar ? 'مركز البائع' : 'Seller center', body: ar ? 'إدارة عروضك وطلبات البيع.' : 'Manage your listings and seller orders.', icon: Store },
    { href: '/help', title: ar ? 'المساعدة' : 'Help center', body: ar ? 'اعثر على إجابات للأسئلة الشائعة.' : 'Find answers to common questions.', icon: Headset },
  ];

  return (
    <main className="min-h-[70vh]">
      <section className="border-b border-white/[0.06] bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="tech-label text-vortex-red">VORTEX / {ar ? 'مساحة الحساب' : 'ACCOUNT SPACE'}</p>
          <h1 className="vortex-section-title mt-3 text-3xl font-black text-white md:text-5xl">{ar ? 'حسابك في VORTEX' : 'Your VORTEX account'}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{auth ? (ar ? 'كل أدوات حسابك وروابطك الأساسية في مكان واحد.' : 'Your account tools and essential destinations in one place.') : (ar ? 'استكشف الموقع بحرية. سجّل الدخول عند تفعيل الوصول إلى الحسابات والطلبات.' : 'Explore the marketplace freely. Sign in when account and order access is enabled.')}</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        {!auth && <div className="mb-6 flex flex-col gap-3 rounded-xl border border-vortex-red/25 bg-vortex-red/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-vortex-muted">{ar ? 'تسجيل الحسابات العامة ما زال متوقفاً حتى اكتمال تجهيز بيئة الاختبار.' : 'Public account registration remains gated until the isolated test environment is ready.'}</p><Link href="/login" className="text-sm font-semibold text-vortex-red">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link></div>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ href, title, body, icon: Icon }) => (
            <Link key={href} href={href} className="vortex-card group p-5 transition-colors hover:border-vortex-red/40">
              <Icon className="h-5 w-5 text-vortex-red"/>
              <h2 className="mt-4 text-sm font-bold text-white group-hover:text-vortex-red">{title}</h2>
              <p className="mt-2 text-xs leading-6 text-vortex-muted">{body}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
