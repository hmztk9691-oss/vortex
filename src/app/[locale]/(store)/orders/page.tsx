import { Link } from '@/i18n/navigation';
import { ClipboardList, Clock3, PackageCheck, ShieldCheck } from 'lucide-react';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type OrderRow = {
  id: string;
  listing_id: string;
  quantity: number;
  unit_price_minor: number;
  total_price_minor: number;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
};

function money(value: number, currency: string, ar: boolean) {
  return new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
    style: 'currency', currency, maximumFractionDigits: 2,
  }).format(value / 100);
}

function statusLabel(status: string, ar: boolean) {
  const labels: Record<string, [string, string]> = {
    PENDING_PAYMENT: ['Awaiting payment', 'في انتظار الدفع'],
    PAID: ['Paid', 'تم الدفع'],
    IN_PROGRESS: ['In progress', 'قيد التنفيذ'],
    COMPLETED: ['Completed', 'مكتمل'],
    CANCELLED: ['Cancelled', 'ملغي'],
    REFUNDED: ['Refunded', 'مسترد'],
    DISPUTED: ['Under dispute', 'قيد النزاع'],
  };
  const value = labels[status];
  return value ? value[ar ? 1 : 0] : status.replaceAll('_', ' ').toLowerCase();
}

export default async function OrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const auth = isSupabaseConfigured() ? await getAuthorizationContext() : null;
  let orders: OrderRow[] = [];
  let unavailable = false;

  if (auth) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('id, listing_id, quantity, unit_price_minor, total_price_minor, currency, status, created_at, updated_at')
      .eq('buyer_id', auth.userId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      unavailable = true;
      console.error('[orders.page] query failed', { code: error.code });
    } else {
      orders = (data ?? []) as OrderRow[];
    }
  }

  return (
    <main className="min-h-[70vh]">
      <section className="page-intro bg-grid-dots">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <p className="tech-label text-vortex-red">VORTEX / {ar ? 'حسابك' : 'YOUR ACCOUNT'}</p>
          <h1 className="vortex-section-title mt-3 text-4xl font-black text-white md:text-6xl">{ar ? 'طلباتي' : 'My orders'}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-vortex-muted">{ar ? 'تابع حالة مشترياتك وسجل الطلبات من مكان واحد.' : 'Follow your purchases and order history in one place.'}</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        {!auth ? (
          <div className="vortex-card mx-auto max-w-xl p-7 text-center">
            <ClipboardList className="mx-auto h-8 w-8 text-vortex-red" />
            <h2 className="mt-4 text-lg font-bold text-white">{ar ? 'سجّل الدخول لعرض طلباتك' : 'Sign in to view your orders'}</h2>
            <p className="mt-2 text-sm leading-6 text-vortex-muted">{ar ? 'سجل الطلبات مرتبط بحسابك ولا يظهر إلا بعد التحقق من جلسة الدخول.' : 'Order history is private to your account and appears only after authentication.'}</p>
            <Link href="/login" className="vortex-button-primary mt-5 inline-flex h-11 items-center px-5 text-sm">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link>
          </div>
        ) : unavailable ? (
          <div className="vortex-card p-7 text-center text-sm text-vortex-muted">{ar ? 'تعذر تحميل الطلبات حالياً. حاول مرة أخرى لاحقاً.' : 'Orders could not be loaded right now. Please try again later.'}</div>
        ) : orders.length === 0 ? (
          <div className="vortex-card p-8 text-center">
            <PackageCheck className="mx-auto h-8 w-8 text-vortex-red" />
            <h2 className="mt-4 text-lg font-bold text-white">{ar ? 'لا توجد طلبات حتى الآن' : 'No orders yet'}</h2>
            <p className="mt-2 text-sm text-vortex-muted">{ar ? 'عندما تنشئ طلباً ستظهر تفاصيله وحالته هنا.' : 'When you place an order, its details and status will appear here.'}</p>
            <Link href="/marketplace" className="mt-5 inline-flex text-sm font-semibold text-vortex-red">{ar ? 'استكشف السوق' : 'Explore marketplace'}</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <article key={order.id} className="vortex-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-vortex-red/30 bg-vortex-red/10 px-3 py-1 text-[10px] font-semibold text-vortex-red">{statusLabel(order.status, ar)}</span>
                    <span className="text-[11px] text-vortex-muted">{new Date(order.created_at).toLocaleDateString(ar ? 'ar-EG' : 'en-EG')}</span>
                  </div>
                  <p className="mt-3 text-xs text-vortex-muted">{ar ? 'رقم الطلب' : 'Order reference'}</p>
                  <Link href={`/orders/${order.id}`} className="mt-1 inline-flex break-all font-mono text-xs text-white underline decoration-vortex-red/50 underline-offset-4 hover:text-vortex-red">{order.id} · {ar ? "عرض التفاصيل والمحادثة" : "View details & chat"}</Link>
                  <p className="mt-2 text-xs text-vortex-muted">{ar ? `الكمية: ${order.quantity}` : `Quantity: ${order.quantity}`}</p>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] pt-3 sm:min-w-44 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                  <div className="text-end"><p className="text-[10px] text-vortex-muted">{ar ? 'إجمالي الطلب' : 'Order total'}</p><p className="mt-1 text-lg font-bold text-white">{money(order.total_price_minor, order.currency, ar)}</p></div>
                  <span className="inline-flex items-center gap-1 text-[10px] text-vortex-muted"><Clock3 className="h-3 w-3"/>{ar ? 'آخر تحديث' : 'Updated'} {new Date(order.updated_at).toLocaleDateString(ar ? 'ar-EG' : 'en-EG')}</span>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 p-4 text-xs leading-6 text-vortex-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red"/>
          {ar ? 'حالة الدفع لا تتغير بمجرد إرسال صورة إيصال؛ يجب مطابقة التحويل الفعلي بواسطة مسؤول مخوّل.' : 'A receipt image never changes payment status by itself; an authorized reviewer must verify the actual incoming transfer.'}
        </div>
      </section>
    </main>
  );
}
