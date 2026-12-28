'use client';

import { useState } from 'react';

type Action = 'CANCEL' | 'START_WORK' | 'CONFIRM_COMPLETION' | 'OPEN_DISPUTE';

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
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const actions: { action: Action; label: string; style: string }[] = [];
  if (isBuyer && status === 'PENDING_PAYMENT') actions.push({ action: 'CANCEL', label: ar ? 'إلغاء الطلب' : 'Cancel order', style: 'border border-white/15 text-white' });
  if (isSeller && status === 'PAID') actions.push({ action: 'START_WORK', label: ar ? 'بدء التنفيذ' : 'Start fulfilment', style: 'bg-vortex-red text-white' });
  if (isBuyer && status === 'IN_PROGRESS') actions.push({ action: 'CONFIRM_COMPLETION', label: ar ? 'تأكيد اكتمال الطلب' : 'Confirm completion', style: 'bg-vortex-red text-white' });
  if ((isBuyer || isSeller) && ['PAID', 'IN_PROGRESS', 'COMPLETED'].includes(status)) actions.push({ action: 'OPEN_DISPUTE', label: ar ? 'فتح نزاع' : 'Open a dispute', style: 'border border-vortex-red/40 text-red-200' });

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
            <button key={item.action} type="button" disabled={busy} onClick={() => void run(item.action)} className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-xs font-bold disabled:opacity-50 ${item.style}`}>
              {busy ? (ar ? 'جارٍ التحديث...' : 'Updating...') : item.label}
            </button>
          ))}
        </div>
      )}
      {enabled && actions.length === 0 && <p className="text-xs text-vortex-muted">{ar ? 'لا توجد إجراءات متاحة لهذه الحالة.' : 'No actions are available for this order state.'}</p>}
    </section>
  );
}
