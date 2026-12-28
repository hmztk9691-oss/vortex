'use client';

import { useState } from 'react';

type Action = 'CANCEL' | 'START_WORK' | 'CONFIRM_COMPLETION';

type Props = {
  orderId: string;
  initialStatus: string;
  isBuyer: boolean;
  isSeller: boolean;
  enabled: boolean;
  locale: 'ar' | 'en';
};

export function OrderActions({ orderId, initialStatus, isBuyer, isSeller, enabled, locale }: Props) {
  const ar = locale === 'ar';
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);
  const [disputeBusy, setDisputeBusy] = useState(false);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const actions: { action: Action; label: string; style: string }[] = [];
  if (isBuyer && status === 'PENDING_PAYMENT') actions.push({ action: 'CANCEL', label: ar ? 'إلغاء الطلب' : 'Cancel order', style: 'border border-white/15 text-white' });
  if (isSeller && status === 'PAID') actions.push({ action: 'START_WORK', label: ar ? 'بدء التنفيذ' : 'Start fulfilment', style: 'bg-vortex-red text-white' });
  if (isBuyer && status === 'IN_PROGRESS') actions.push({ action: 'CONFIRM_COMPLETION', label: ar ? 'تأكيد اكتمال الطلب' : 'Confirm completion', style: 'bg-vortex-red text-white' });
  const canOpenDispute = (isBuyer || isSeller) && ['PAID', 'IN_PROGRESS', 'COMPLETED'].includes(status);

  async function run(action: Action) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/orders/' + orderId + '/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ action }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر تحديث الطلب.' : 'Unable to update order.'));
      setStatus(result.data.status);
      setNotice(ar ? 'تم تحديث حالة الطلب.' : 'Order status updated.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  }

  async function openDispute() {
    if (disputeReason.trim().length < 10 || disputeReason.trim().length > 3000) {
      setError(ar ? 'اكتب سبب النزاع في 10 أحرف على الأقل.' : 'Enter a dispute reason of at least 10 characters.');
      return;
    }
    setDisputeBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/orders/' + orderId + '/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ reason: disputeReason.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر فتح النزاع.' : 'Unable to open dispute.'));
      setStatus('DISPUTED');
      setShowDisputeForm(false);
      setDisputeReason('');
      setNotice(ar ? 'تم تسجيل النزاع وإيقاف مسار الطلب للمراجعة.' : 'Dispute recorded. The order is now on hold for review.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setDisputeBusy(false);
    }
  }

  return (
    <section className="vortex-card space-y-3 p-5">
      <div>
        <p className="tech-label text-vortex-red">{ar ? 'إجراءات الطلب' : 'ORDER ACTIONS'}</p>
        <p className="mt-2 text-xs leading-5 text-vortex-muted">
          {!enabled
            ? (ar ? 'إجراءات الطلبات مغلقة حالياً حتى اكتمال جاهزية السوق.' : 'Order actions are currently disabled until marketplace launch readiness is complete.')
            : (ar ? 'تظهر الإجراءات المسموح بها حسب دورك وحالة الطلب الحالية.' : 'Available actions depend on your role and the current order status.')}
        </p>
      </div>
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-white/10 p-3 text-xs text-white">{notice}</p>}
      {enabled && actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.map(item => (
            <button key={item.action} type="button" disabled={busy || disputeBusy} onClick={() => void run(item.action)} className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-xs font-bold disabled:opacity-50 ${item.style}`}>
              {busy ? (ar ? 'جارٍ التحديث...' : 'Updating...') : item.label}
            </button>
          ))}
        </div>
      )}
      {enabled && canOpenDispute && (
        <div className="space-y-3 border-t border-white/10 pt-3">
          {!showDisputeForm ? (
            <button type="button" disabled={busy || disputeBusy} onClick={() => { setError(''); setShowDisputeForm(true); }} className="inline-flex h-10 items-center justify-center rounded-lg border border-vortex-red/40 px-4 text-xs font-bold text-red-200 disabled:opacity-50">
              {ar ? 'فتح نزاع' : 'Open a dispute'}
            </button>
          ) : (
            <>
              <label htmlFor="order-dispute-reason" className="block text-xs font-semibold text-white">{ar ? 'اشرح المشكلة' : 'Describe the issue'}</label>
              <textarea
                id="order-dispute-reason"
                value={disputeReason}
                onChange={event => setDisputeReason(event.target.value)}
                maxLength={3000}
                rows={4}
                className="w-full resize-y rounded-lg border border-white/15 bg-black/40 p-3 text-sm text-white outline-none focus:border-vortex-red"
                placeholder={ar ? 'اكتب تفاصيل المشكلة بوضوح (10 أحرف على الأقل)...' : 'Explain what happened (at least 10 characters)...'}
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={disputeBusy || disputeReason.trim().length < 10} onClick={() => void openDispute()} className="inline-flex h-10 items-center justify-center rounded-lg bg-vortex-red px-4 text-xs font-bold text-white disabled:opacity-50">
                  {disputeBusy ? (ar ? 'جارٍ التسجيل...' : 'Submitting...') : (ar ? 'إرسال النزاع' : 'Submit dispute')}
                </button>
                <button type="button" disabled={disputeBusy} onClick={() => { setShowDisputeForm(false); setDisputeReason(''); setError(''); }} className="inline-flex h-10 items-center justify-center rounded-lg border border-white/15 px-4 text-xs font-semibold text-white disabled:opacity-50">
                  {ar ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {enabled && actions.length === 0 && !canOpenDispute && <p className="text-xs text-vortex-muted">{ar ? 'لا توجد إجراءات متاحة لهذه الحالة.' : 'No actions are available for this order state.'}</p>}
    </section>
  );
}
