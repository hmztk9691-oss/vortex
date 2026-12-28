'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { MessageSquare, RefreshCw, Send, ShieldCheck } from 'lucide-react';

type Dispute = {
  id: string;
  reason: string;
  status: string;
  resolution: string | null;
  resolution_note: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
};

type Refund = { id: string; amount_minor: number; currency: string; reason: string; status: string; created_at: string; updated_at: string; processed_at: string | null };

type Event = {
  id: string;
  event_type: string;
  visibility: string;
  actor_id: string | null;
  body: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

type Props = {
  orderId: string;
  userId: string;
  locale: 'ar' | 'en';
  isBuyer: boolean;
  totalMinor: number;
  currency: string;
};

export function OrderDisputePanel({ orderId, userId, locale, isBuyer, totalMinor, currency }: Props) {
  const ar = locale === 'ar';
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [refund, setRefund] = useState<Refund | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundBusy, setRefundBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/orders/' + orderId + '/disputes', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر تحميل النزاع.' : 'Unable to load dispute.'));
      setError('');
      const nextDispute = result.data?.dispute ?? null;
      setDispute(nextDispute);
      setEvents(Array.isArray(result.data?.events) ? result.data.events : []);
      if (isBuyer && nextDispute?.status === 'RESOLVED' && nextDispute?.resolution === 'BUYER_FAVOR') {
        const refundResponse = await fetch('/api/orders/' + orderId + '/refunds', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        });
        const refundResult = await refundResponse.json();
        if (!refundResponse.ok) throw new Error(refundResult.error || (ar ? 'تعذر تحميل حالة الاسترداد.' : 'Unable to load refund status.'));
        setRefund(Array.isArray(refundResult.data) ? (refundResult.data[0] ?? null) : null);
      } else {
        setRefund(null);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setLoading(false);
    }
  }, [orderId, ar, isBuyer]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = body.trim();
    if (!dispute || !message || message.length > 4000) return;
    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/orders/' + orderId + '/disputes/' + dispute.id + '/messages', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ body: message }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر إرسال الرسالة.' : 'Unable to send message.'));
      setBody('');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setSending(false);
    }
  }

  async function requestRefund(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = refundReason.trim();
    if (!dispute || reason.length < 5 || reason.length > 2000) return;
    setRefundBusy(true);
    setError('');
    try {
      const response = await fetch('/api/orders/' + orderId + '/refunds', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ disputeId: dispute.id, amountMinor: totalMinor, reason }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر إرسال طلب الاسترداد.' : 'Unable to submit refund request.'));
      setRefundReason('');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setRefundBusy(false);
    }
  }

  const refundStatusLabel = (status: string) => {
    const labels: Record<string, [string, string]> = {
      REQUESTED: ['Requested', 'تم الإرسال'],
      UNDER_REVIEW: ['Under review', 'قيد المراجعة'],
      APPROVED: ['Approved — awaiting transfer', 'تمت الموافقة — في انتظار التحويل'],
      PAID: ['Refund paid', 'تم تحويل المبلغ'],
      REJECTED: ['Rejected', 'مرفوض'],
    };
    return labels[status]?.[ar ? 1 : 0] ?? status.replaceAll('_', ' ').toLowerCase();
  };

  const statusLabel = (status: string) => {
    const labels: Record<string, [string, string]> = {
      OPEN: ['Open', 'مفتوح'],
      UNDER_REVIEW: ['Under review', 'قيد المراجعة'],
      RESOLVED: ['Resolved', 'تم حسمه'],
      REJECTED: ['Rejected', 'مرفوض'],
      CLOSED: ['Closed', 'مغلق'],
    };
    return labels[status]?.[ar ? 1 : 0] ?? status.replaceAll('_', ' ').toLowerCase();
  };

  if (loading) {
    return <section className="vortex-card p-5"><p className="text-xs text-vortex-muted">{ar ? 'جارٍ التحقق من وجود نزاع...' : 'Checking for a dispute...'}</p></section>;
  }
  if (!dispute && !error) return null;

  return (
    <section className="vortex-card overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-white/10 p-5">
        <div>
          <p className="tech-label text-vortex-red">VORTEX / {ar ? 'متابعة النزاع' : 'DISPUTE TRACKING'}</p>
          <h2 className="mt-2 text-base font-bold text-white">{ar ? 'ملف النزاع' : 'Dispute case'}</h2>
          {dispute && <p className="mt-1 text-xs text-vortex-muted">{ar ? 'الحالة:' : 'Status:'} <span className="font-semibold text-white">{statusLabel(dispute.status)}</span></p>}
        </div>
        <button type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading} aria-label={ar ? 'تحديث النزاع' : 'Refresh dispute'} className="rounded-lg border border-white/10 p-2 text-vortex-muted hover:border-vortex-red/40 hover:text-white disabled:opacity-50">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {error && <p role="alert" className="m-4 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs text-red-200">{error}</p>}

      {dispute && (
        <>
          <div className="space-y-3 border-b border-white/10 p-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-vortex-muted">{ar ? 'سبب النزاع' : 'DISPUTE REASON'}</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-white">{dispute.reason}</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-vortex-muted">
              <span>{ar ? 'تاريخ الفتح' : 'Opened'}: {new Date(dispute.created_at).toLocaleString(ar ? 'ar-EG' : 'en-EG')}</span>
              {dispute.resolved_at && <span>{ar ? 'تاريخ الحسم' : 'Resolved'}: {new Date(dispute.resolved_at).toLocaleString(ar ? 'ar-EG' : 'en-EG')}</span>}
            </div>
            {dispute.resolution && (
              <div className="rounded-lg border border-white/10 p-3">
                <p className="text-[10px] font-semibold text-vortex-red">{ar ? 'القرار' : 'RESOLUTION'}: {dispute.resolution.replaceAll('_', ' ')}</p>
                {dispute.resolution_note && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-white">{dispute.resolution_note}</p>}
              </div>
            )}
            {isBuyer && dispute.status === 'RESOLVED' && dispute.resolution === 'BUYER_FAVOR' && (
              <div className="rounded-xl border border-vortex-red/25 bg-black/20 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-vortex-red">{ar ? 'استرداد المبلغ' : 'REFUND REQUEST'}</p>
                {refund ? (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm font-semibold text-white">{refundStatusLabel(refund.status)}</p>
                    <p className="text-xs text-vortex-muted">{ar ? 'المبلغ الكامل' : 'Full amount'}: {new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { style: 'currency', currency: refund.currency, maximumFractionDigits: 2 }).format(refund.amount_minor / 100)}</p>
                    <p className="whitespace-pre-wrap text-xs leading-5 text-vortex-muted">{refund.reason}</p>
                    <p className="text-[10px] text-vortex-muted">{new Date(refund.updated_at).toLocaleString(ar ? 'ar-EG' : 'en-EG')}</p>
                    {refund.status === 'REJECTED' && (
                      <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                        <p className="text-xs leading-5 text-amber-200/90">
                          {ar
                            ? 'تم رفض طلب الاسترداد السابق، لكن ملف النزاع ما زال قيد المعالجة. يمكنك تقديم طلب جديد مع توضيح إضافي.'
                            : 'The previous refund request was rejected, but the dispute remains open for refund processing. You may submit a new request with additional explanation.'}
                        </p>
                        <form onSubmit={requestRefund} className="space-y-3">
                          <label htmlFor="refund-reason-retry" className="block text-xs font-semibold text-white">{ar ? 'سبب طلب الاسترداد الجديد' : 'Reason for the new refund request'}</label>
                          <textarea id="refund-reason-retry" value={refundReason} onChange={event => setRefundReason(event.target.value)} minLength={5} maxLength={2000} rows={3} required className="w-full resize-y rounded-lg border border-white/10 bg-black/30 p-3 text-sm text-white outline-none focus:border-vortex-red/50" placeholder={ar ? 'أضف توضيحاً جديداً...' : 'Add further explanation...'} />
                          <button type="submit" disabled={refundBusy || refundReason.trim().length < 5} className="inline-flex h-10 items-center justify-center rounded-lg border border-vortex-red/40 bg-vortex-red/15 px-4 text-xs font-bold text-white disabled:opacity-40">{refundBusy ? (ar ? 'جارٍ الإرسال...' : 'Submitting...') : (ar ? 'إعادة طلب الاسترداد' : 'Submit a new refund request')}</button>
                        </form>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={requestRefund} className="mt-3 space-y-3">
                    <p className="text-xs leading-5 text-vortex-muted">{ar ? 'القرار لصالحك. يمكنك طلب استرداد كامل قيمة الطلب، وسيُراجع المسؤول التحويل يدوياً.' : 'The decision is in your favor. You may request a full refund; an administrator will review and process the transfer manually.'}</p>
                    <p className="text-sm font-bold text-white">{new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(totalMinor / 100)}</p>
                    <label htmlFor="refund-reason" className="block text-xs font-semibold text-white">{ar ? 'سبب طلب الاسترداد' : 'Refund reason'}</label>
                    <textarea id="refund-reason" value={refundReason} onChange={event => setRefundReason(event.target.value)} minLength={5} maxLength={2000} rows={3} required className="w-full resize-y rounded-lg border border-white/10 bg-black/30 p-3 text-sm text-white outline-none focus:border-vortex-red/50" placeholder={ar ? 'اكتب سبب طلب الاسترداد...' : 'Explain why you are requesting the refund...'} />
                    <button type="submit" disabled={refundBusy || refundReason.trim().length < 5} className="inline-flex h-10 items-center justify-center rounded-lg border border-vortex-red/40 bg-vortex-red/15 px-4 text-xs font-bold text-white disabled:opacity-40">{refundBusy ? (ar ? 'جارٍ الإرسال...' : 'Submitting...') : (ar ? 'طلب استرداد كامل' : 'Request full refund')}</button>
                    <p className="text-[10px] leading-5 text-vortex-muted">{ar ? 'الطلب لا يعني أن التحويل تم. لن تتغير حالة الطلب إلى مسترد إلا بعد تأكيد المسؤول إتمام التحويل.' : 'Submitting does not mean money has been transferred. The order is marked refunded only after an administrator confirms the outgoing transfer.'}</p>
                  </form>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-white"><MessageSquare className="h-4 w-4 text-vortex-red" /><h3 className="text-sm font-semibold">{ar ? 'سجل المتابعة' : 'Case activity'}</h3></div>
            {events.length === 0 ? (
              <p className="py-5 text-center text-xs text-vortex-muted">{ar ? 'لا توجد تحديثات بعد.' : 'No updates yet.'}</p>
            ) : events.map(item => (
              <article key={item.id} className="rounded-lg border border-white/10 bg-white/[0.025] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold text-vortex-red">{item.event_type.replaceAll('_', ' ')}</p>
                  <time className="text-[10px] text-vortex-muted" dateTime={item.created_at}>{new Date(item.created_at).toLocaleString(ar ? 'ar-EG' : 'en-EG', { dateStyle: 'medium', timeStyle: 'short' })}</time>
                </div>
                {item.body && <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-white">{item.body}</p>}
                {typeof item.metadata?.resolution === 'string' && <p className="mt-2 text-[10px] text-vortex-muted">{ar ? 'القرار' : 'Resolution'}: {item.metadata.resolution.replaceAll('_', ' ')}</p>}
                <p className="mt-2 text-[10px] text-vortex-muted">{item.actor_id === userId ? (ar ? 'بواسطتك' : 'By you') : (ar ? 'تحديث من الطرف الآخر أو فريق المراجعة' : 'Update from the other party or review team')}</p>
              </article>
            ))}
          </div>

          {!['RESOLVED', 'REJECTED', 'CLOSED'].includes(dispute.status) && (
            <form onSubmit={sendMessage} className="border-t border-white/10 p-4 sm:p-5">
              <label htmlFor="dispute-message" className="mb-2 block text-xs font-semibold text-white">{ar ? 'إضافة رسالة إلى ملف النزاع' : 'Add a message to the case'}</label>
              <div className="flex items-end gap-2">
                <textarea id="dispute-message" value={body} onChange={event => setBody(event.target.value)} maxLength={4000} rows={2} placeholder={ar ? 'اكتب تحديثاً أو توضيحاً...' : 'Write an update or clarification...'} className="min-h-12 max-h-32 flex-1 resize-y rounded-xl border border-white/10 bg-black/30 px-3 py-3 text-sm text-white outline-none placeholder:text-vortex-muted focus:border-vortex-red/50" />
                <button type="submit" disabled={!body.trim() || sending} aria-label={ar ? 'إرسال الرسالة' : 'Send message'} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-vortex-red/40 bg-vortex-red/15 text-white disabled:opacity-40">
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[10px] text-vortex-muted"><ShieldCheck className="h-3 w-3 text-vortex-red" />{ar ? 'الرسائل تظهر لأطراف الطلب فقط، ولا تغيّر قرار النزاع.' : 'Messages are visible only to order participants and do not change the dispute decision.'}</p>
            </form>
          )}
        </>
      )}
    </section>
  );
}
