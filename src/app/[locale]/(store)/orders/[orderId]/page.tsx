import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { ArrowLeft, ClipboardList, ShieldCheck } from 'lucide-react';
import { OrderConversation } from '@/components/orders/order-conversation';
import { OrderReviewForm } from '@/components/orders/order-review-form';
import { OrderActions } from '@/components/orders/order-actions';
import { ManualPaymentForm } from '@/components/orders/manual-payment-form';
import { OrderDisputePanel } from '@/components/orders/order-dispute-panel';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type OrderRow = {
  id: string;
  buyer_id: string;
  seller_id: string;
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
  return labels[status]?.[ar ? 1 : 0] ?? status.replaceAll('_', ' ').toLowerCase();
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; orderId: string }>;
}) {
  const { locale, orderId } = await params;
  const ar = locale === 'ar';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)) notFound();

  const auth = isSupabaseConfigured() ? await getAuthorizationContext() : null;
  if (!auth) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-16">
        <section className="vortex-card p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-vortex-red" />
          <h1 className="mt-4 text-xl font-bold text-white">{ar ? 'سجّل الدخول لعرض الطلب' : 'Sign in to view this order'}</h1>
          <Link href="/login" className="vortex-button-primary mt-5 inline-flex h-11 items-center px-5 text-sm">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('orders')
    .select('id, buyer_id, seller_id, listing_id, quantity, unit_price_minor, total_price_minor, currency, status, created_at, updated_at')
    .eq('id', orderId)
    .maybeSingle();

  if (error) {
    console.error('[order.detail] query failed', { code: error.code });
    return (
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-16">
        <section className="vortex-card p-8 text-center text-sm text-vortex-muted">{ar ? 'تعذر تحميل الطلب حالياً.' : 'This order could not be loaded right now.'}</section>
      </main>
    );
  }
  if (!data) notFound();
  const order = data as OrderRow;
  const { data: initialMessageRows, error: messagesError } = await supabase
    .from('order_messages')
    .select('id, order_id, sender_id, body, created_at')
    .eq('order_id', order.id)
    .order('created_at', { ascending: false })
    .limit(50);
  if (messagesError) console.error('[order.detail.messages] query failed', { code: messagesError.code });
  const initialMessages = messagesError ? [] : (initialMessageRows ?? []).reverse();

  const isBuyer = order.buyer_id === auth.userId;
  const isSeller = order.seller_id === auth.userId && auth.role === 'seller';
  let existingReview: { id: string; rating: number; body: string; created_at: string; is_published: boolean } | null = null;
  let reviewLookupFailed = false;
  if (order.status === 'COMPLETED' && isBuyer) {
    const { data: reviewData, error: reviewError } = await supabase
      .from('reviews')
      .select('id, rating, body, created_at, is_published')
      .eq('order_id', order.id)
      .eq('buyer_id', auth.userId)
      .maybeSingle();
    if (reviewError) {
      reviewLookupFailed = true;
      console.error('[order.detail.review] lookup failed', { code: reviewError.code });
    } else {
      existingReview = reviewData;
    }
  }

  return (
    <main className="min-h-[70vh]">
      <section className="page-intro bg-grid-dots">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <Link href="/orders" className="inline-flex items-center gap-2 text-xs text-vortex-muted transition hover:text-white"><ArrowLeft className="h-4 w-4" />{ar ? 'العودة إلى طلباتي' : 'Back to my orders'}</Link>
          <p className="tech-label mt-6 text-vortex-red">VORTEX / {ar ? 'تفاصيل الطلب' : 'ORDER DETAILS'}</p>
          <h1 className="vortex-section-title mt-3 text-3xl font-black text-white md:text-5xl">{ar ? 'تفاصيل الطلب' : 'Order details'}</h1>
          <p className="mt-3 break-all font-mono text-xs text-vortex-muted">{order.id}</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="space-y-4">
          <article className="vortex-card p-5">
            <div className="flex items-center gap-2 text-vortex-red"><ClipboardList className="h-4 w-4" /><span className="text-xs font-semibold">{ar ? 'ملخص الطلب' : 'Order summary'}</span></div>
            <div className="mt-5 space-y-4">
              <div><p className="text-[10px] text-vortex-muted">{ar ? 'الحالة' : 'Status'}</p><p className="mt-1 text-sm font-semibold text-white">{statusLabel(order.status, ar)}</p></div>
              <div><p className="text-[10px] text-vortex-muted">{ar ? 'الكمية' : 'Quantity'}</p><p className="mt-1 text-sm font-semibold text-white">{order.quantity}</p></div>
              <div><p className="text-[10px] text-vortex-muted">{ar ? 'سعر الوحدة' : 'Unit price'}</p><p className="mt-1 text-sm font-semibold text-white">{money(order.unit_price_minor, order.currency, ar)}</p></div>
              <div className="border-t border-white/10 pt-4"><p className="text-[10px] text-vortex-muted">{ar ? 'الإجمالي' : 'Total'}</p><p className="mt-1 text-xl font-black text-white">{money(order.total_price_minor, order.currency, ar)}</p></div>
              <div><p className="text-[10px] text-vortex-muted">{ar ? 'تاريخ الإنشاء' : 'Created'}</p><p className="mt-1 text-xs text-white">{new Date(order.created_at).toLocaleString(ar ? 'ar-EG' : 'en-EG')}</p></div>
              <div><p className="text-[10px] text-vortex-muted">{ar ? 'آخر تحديث' : 'Last updated'}</p><p className="mt-1 text-xs text-white">{new Date(order.updated_at).toLocaleString(ar ? 'ar-EG' : 'en-EG')}</p></div>
            </div>
          </article>
          <OrderActions
            orderId={order.id}
            initialStatus={order.status}
            isBuyer={isBuyer}
            isSeller={isSeller}
            enabled={process.env.ORDER_CREATION_ENABLED === 'true'}
            locale={ar ? 'ar' : 'en'}
          />
          {(isBuyer || isSeller) && <OrderDisputePanel orderId={order.id} userId={auth.userId} locale={ar ? 'ar' : 'en'} isBuyer={isBuyer} totalMinor={order.total_price_minor} currency={order.currency} />}
          {order.status === 'PENDING_PAYMENT' && isBuyer && (
            <ManualPaymentForm orderId={order.id} totalMinor={order.total_price_minor} locale={ar ? 'ar' : 'en'} />
          )}
          {order.status === 'COMPLETED' && isBuyer && (
            reviewLookupFailed ? (
              <div role="alert" className="vortex-card p-5 text-xs leading-6 text-vortex-muted">
                {ar ? 'تعذر التحقق من حالة تقييم هذا الطلب. لن نعرض نموذجاً قد يؤدي إلى إرسال تقييم مكرر.' : 'Review status could not be checked. The form is hidden to avoid submitting a duplicate review.'}
              </div>
            ) : (
              <OrderReviewForm orderId={order.id} locale={ar ? 'ar' : 'en'} initialReview={existingReview} />
            )
          )}
          <div className="rounded-xl border border-white/10 p-4 text-xs leading-6 text-vortex-muted"><ShieldCheck className="mb-2 h-4 w-4 text-vortex-red" />{ar ? 'لا يتم تغيير حالة الدفع تلقائياً من المحادثة أو من إرسال إيصال. تتم المراجعة عبر مسؤول مخوّل.' : 'Payment status is never changed by chat messages or receipt uploads. An authorized operator must review it.'}</div>
        </div>
        <OrderConversation orderId={order.id} userId={auth.userId} locale={locale} initialMessages={initialMessages} />
      </section>
    </main>
  );
}
