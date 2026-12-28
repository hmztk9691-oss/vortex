'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock3, CreditCard, RefreshCw, RotateCcw, ShieldCheck } from 'lucide-react';
import { PaymentReceiptAccess } from '@/components/admin/payment-receipt-access';

type OperationType = 'payments' | 'disputes' | 'refunds';
type Payment = {
  id: string; order_id: string; buyer_id: string; transfer_reference: string;
  claimed_amount_minor: number; currency: string; status: string; buyer_message: string | null;
  submitted_at: string; reviewed_at: string | null; receipt_available?: boolean;
  verification_events?: Array<{
    id: string; reviewer_id: string; decision: string; received_amount_minor: number | null;
    currency: string; internal_note: string | null; created_at: string;
  }>;
};
type Dispute = {
  id: string; order_id: string; opened_by: string; reason: string; status: string;
  resolution: string | null; resolution_note: string | null; created_at: string; resolved_at: string | null;
  events?: Array<{
    id: string; event_type: string; visibility: string; actor_id: string | null;
    body: string | null; metadata: Record<string, unknown>; created_at: string;
  }>;
};
type Refund = {
  id: string; order_id: string; dispute_id: string; requested_by: string; amount_minor: number;
  currency: string; reason: string; status: string; external_transfer_reference: string | null;
  created_at: string; processed_at: string | null;
};
type RecordItem = Payment | Dispute | Refund;

const labels = {
  en: {
    eyebrow: 'VORTEX / FINANCIAL OPERATIONS',
    title: { payments: 'Payment verification', disputes: 'Dispute resolution', refunds: 'Manual refunds' },
    subtitle: {
      payments: 'Match each submitted transfer against funds actually received by the operator.',
      disputes: 'Review the case history and record a reasoned, auditable resolution.',
      refunds: 'Review full-refund requests and record the verified outgoing transfer reference.',
    },
    refresh: 'Refresh queue', loading: 'Loading queue…', empty: 'No records in this queue.',
    retry: 'Try again', failed: 'Could not load this queue.', actionFailed: 'The operation could not be completed.',
    updated: 'Queue updated.', busy: 'Saving…', order: 'Order', submittedBy: 'Submitted by',
    openedBy: 'Opened by', requestedBy: 'Requested by', reference: 'Transfer reference',
    amount: 'Claimed amount', reason: 'Reason', buyerMessage: 'Buyer message', status: 'Status',
    created: 'Created', received: 'Amount actually received (EGP)', internalNote: 'Internal note',
    buyerReply: 'Message to buyer (optional)', resolutionNote: 'Resolution note',
    outgoingRef: 'Outgoing transfer reference', enterAmount: 'Enter exact received amount',
    markReview: 'Move to review', confirmPayment: 'Confirm funds received', rejectPayment: 'Reject claim',
    resolveBuyer: 'Resolve for buyer', resolveSeller: 'Resolve for seller', noAction: 'No action',
    rejectCase: 'Reject dispute', approve: 'Approve refund', markPaid: 'Mark as paid',
    rejectRefund: 'Reject refund', review: 'Move to review', resolution: 'Decision',
    confirmPrompt: 'Confirm this action? It will be recorded in the financial audit trail.',
    paymentCaution: 'Never confirm from a receipt image alone. Verify the incoming transaction in the operator bank or wallet account first.',
    refundCaution: 'Mark a refund as paid only after the outgoing transfer is completed and its reference is available.',
    disputeCaution: 'A buyer-favour resolution keeps the order in DISPUTED until the full refund is paid.',
    aal: 'Admin MFA (AAL2) is required for every review action.',
    piastres: 'Amounts are stored in integer piastres; display values are EGP.',
    history: 'Audit history', noHistory: 'No review events have been recorded yet.',
    reviewer: 'Reviewer', internal: 'Staff-only note', actor: 'Actor',
  },
  ar: {
    eyebrow: 'VORTEX / العمليات المالية',
    title: { payments: 'التحقق من المدفوعات', disputes: 'حل النزاعات', refunds: 'الاستردادات اليدوية' },
    subtitle: {
      payments: 'طابق كل تحويل مُرسل مع الأموال التي وصلت فعلياً إلى حساب المشغّل.',
      disputes: 'راجع تفاصيل الحالة وسجّل قراراً مسبباً وموثقاً.',
      refunds: 'راجع طلبات الاسترداد الكامل وسجّل مرجع التحويل الصادر بعد التحقق منه.',
    },
    refresh: 'تحديث القائمة', loading: 'جارٍ تحميل القائمة…', empty: 'لا توجد سجلات في هذه القائمة.',
    retry: 'حاول مجدداً', failed: 'تعذر تحميل القائمة.', actionFailed: 'تعذر تنفيذ العملية.',
    updated: 'تم تحديث القائمة.', busy: 'جارٍ الحفظ…', order: 'الطلب', submittedBy: 'مقدم الطلب',
    openedBy: 'فاتح النزاع', requestedBy: 'مقدم الطلب', reference: 'مرجع التحويل',
    amount: 'المبلغ المعلن', reason: 'السبب', buyerMessage: 'رسالة المشتري', status: 'الحالة',
    created: 'تاريخ الإنشاء', received: 'المبلغ المستلم فعلياً (جنيه)', internalNote: 'ملاحظة داخلية',
    buyerReply: 'رسالة للمشتري (اختياري)', resolutionNote: 'ملاحظة القرار',
    outgoingRef: 'مرجع التحويل الصادر', enterAmount: 'أدخل المبلغ المستلم بدقة',
    markReview: 'نقل للمراجعة', confirmPayment: 'تأكيد استلام الأموال', rejectPayment: 'رفض المطالبة',
    resolveBuyer: 'الحكم لصالح المشتري', resolveSeller: 'الحكم لصالح البائع', noAction: 'دون إجراء',
    rejectCase: 'رفض النزاع', approve: 'اعتماد الاسترداد', markPaid: 'تأكيد إتمام الاسترداد',
    rejectRefund: 'رفض الاسترداد', review: 'نقل للمراجعة', resolution: 'القرار',
    confirmPrompt: 'هل تؤكد هذا الإجراء؟ سيتم تسجيله في سجل المراجعة المالية.',
    paymentCaution: 'لا تعتمد على صورة الإيصال وحدها. تحقق أولاً من التحويل الوارد في الحساب البنكي أو المحفظة الخاصة بالمشغّل.',
    refundCaution: 'لا تؤكد دفع الاسترداد إلا بعد تنفيذ التحويل الصادر ووجود مرجعه.',
    disputeCaution: 'القرار لصالح المشتري يبقي الطلب في حالة DISPUTED حتى دفع الاسترداد بالكامل.',
    aal: 'يتطلب كل إجراء مراجعة إدارية مع التحقق الثنائي AAL2.',
    piastres: 'تُخزن المبالغ بالقروش كأعداد صحيحة، وتُعرض بالجنيه المصري.',
    history: 'سجل المراجعة', noHistory: 'لم يتم تسجيل أحداث مراجعة حتى الآن.',
    reviewer: 'المراجع', internal: 'ملاحظة داخلية للفريق', actor: 'المنفذ',
  },
};

function formatMoney(value: number, locale: string) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    style: 'currency', currency: 'EGP', minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(value / 100);
}
function shortId(value: string) { return value.slice(0, 8).toUpperCase(); }

export function FinancialOperations({ type, locale }: { type: OperationType; locale: 'ar' | 'en' }) {
  const ar = locale === 'ar';
  const t = labels[locale];
  const [items, setItems] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [references, setReferences] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [buyerMessages, setBuyerMessages] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/operations?type=' + type, { cache: 'no-store', credentials: 'same-origin' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.failed);
      setItems(Array.isArray(result.data) ? result.data as RecordItem[] : []);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.failed);
    } finally {
      setLoading(false);
    }
  }, [type, t.failed]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const pendingCount = useMemo(() => items.filter(item => ['SUBMITTED', 'OPEN', 'REQUESTED'].includes(item.status)).length, [items]);

  async function act(item: RecordItem, body: Record<string, unknown>) {
    if (!window.confirm(t.confirmPrompt)) return;
    setBusyId(item.id); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/operations/' + type + '/' + item.id, {
        method: 'PATCH', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.actionFailed);
      setNotice(t.updated);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.actionFailed);
    } finally { setBusyId(null); }
  }

  function date(value: string) {
    return new Date(value).toLocaleString(ar ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  }
  function meta(label: string, value: string | null | undefined) {
    return <div className="min-w-0"><p className="text-[10px] uppercase tracking-wider text-vortex-muted">{label}</p><p className="mt-1 break-all text-xs text-white">{value || '—'}</p></div>;
  }
  function statusBadge(status: string) {
    const positive = ['CONFIRMED', 'RESOLVED', 'PAID', 'APPROVED'].includes(status);
    const warning = ['SUBMITTED', 'OPEN', 'REQUESTED', 'UNDER_REVIEW'].includes(status);
    return <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wide ${positive ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : warning ? 'border-amber-500/30 bg-amber-500/10 text-amber-200' : 'border-white/15 bg-white/[0.04] text-vortex-muted'}`}>{status.replaceAll('_', ' ')}</span>;
  }
  function button(label: string, onClick: () => void, variant: 'primary' | 'danger' | 'neutral' = 'neutral') {
    const styles = variant === 'primary' ? 'bg-vortex-red text-white hover:bg-red-800' : variant === 'danger' ? 'border border-red-500/30 text-red-200 hover:bg-red-500/10' : 'border border-white/15 text-white hover:bg-white/5';
    return <button type="button" disabled={busyId !== null} onClick={onClick} className={`rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles}`}>{label}</button>;
  }

  if (loading) return <div className="vortex-card flex items-center gap-3 p-6 text-sm text-vortex-muted"><RefreshCw className="h-4 w-4 animate-spin" />{t.loading}</div>;

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="vortex-card p-4"><p className="text-xs text-vortex-muted">{t.title[type]}</p><p className="mt-2 font-display text-3xl font-black text-white">{items.length}</p><p className="mt-1 text-[11px] text-vortex-muted">{ar ? 'سجل محمّل' : 'Loaded records'}</p></div>
        <div className="vortex-card p-4"><p className="text-xs text-vortex-muted">{ar ? 'تحتاج إجراء' : 'Need attention'}</p><p className="mt-2 font-display text-3xl font-black text-white">{pendingCount}</p><p className="mt-1 text-[11px] text-vortex-muted">{ar ? 'حالات مفتوحة أو جديدة' : 'New or open states'}</p></div>
        <div className="vortex-card flex items-center gap-3 p-4"><ShieldCheck className="h-6 w-6 text-vortex-red" /><div><p className="text-xs font-semibold text-white">AAL2</p><p className="mt-1 text-[11px] text-vortex-muted">{t.aal}</p></div></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-xs leading-6 text-vortex-muted">{t.subtitle[type]}</p>
        <button type="button" onClick={() => { setLoading(true); void load(); }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/5"><RefreshCw className="h-3.5 w-3.5" />{t.refresh}</button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm text-emerald-200">{notice}</p>}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.045] p-4 text-xs leading-6 text-amber-100/80">
        <div className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /><p>{type === 'payments' ? t.paymentCaution : type === 'refunds' ? t.refundCaution : t.disputeCaution}</p></div>
      </div>
      {items.length === 0 ? (
        <div className="vortex-card p-10 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]"><Clock3 className="h-5 w-5 text-vortex-muted" /></div><h3 className="mt-4 font-semibold text-white">{t.empty}</h3><p className="mt-2 text-xs text-vortex-muted">{t.piastres}</p></div>
      ) : items.map(item => (
        <article key={item.id} className="vortex-card space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-vortex-red/20 bg-vortex-red/10 text-vortex-red">{type === 'payments' ? <CreditCard className="h-4 w-4" /> : type === 'refunds' ? <RotateCcw className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}</div>
              <div><p className="text-sm font-bold text-white">{type === 'payments' ? 'PAY-' : type === 'refunds' ? 'REF-' : 'DSP-'}{shortId(item.id)}</p><p className="mt-1 text-[10px] text-vortex-muted">{t.created}: {date(type === 'payments' ? (item as Payment).submitted_at : (item as Dispute | Refund).created_at)}</p></div>
            </div>
            {statusBadge(item.status)}
          </div>
          <div className="grid gap-4 border-y border-white/10 py-4 sm:grid-cols-2 lg:grid-cols-3">
            {meta(t.order, item.order_id)}
            {meta(type === 'payments' ? t.submittedBy : type === 'refunds' ? t.requestedBy : t.openedBy, type === 'payments' ? (item as Payment).buyer_id : type === 'refunds' ? (item as Refund).requested_by : (item as Dispute).opened_by)}
            {type === 'payments' ? meta(t.reference, (item as Payment).transfer_reference) : type === 'disputes' ? meta(t.resolution, (item as Dispute).resolution) : meta(t.outgoingRef, (item as Refund).external_transfer_reference)}
            {type === 'payments' ? meta(t.amount, formatMoney((item as Payment).claimed_amount_minor, locale)) : type === 'refunds' ? meta(t.amount, formatMoney((item as Refund).amount_minor, locale)) : meta(t.status, (item as Dispute).status)}
            {type === 'payments' && meta(t.buyerMessage, (item as Payment).buyer_message)}
            {type === 'disputes' && <div className="sm:col-span-2 lg:col-span-3">{meta(t.reason, (item as Dispute).reason)}</div>}
            {type === 'refunds' && <div className="sm:col-span-2 lg:col-span-3">{meta(t.reason, (item as Refund).reason)}</div>}
          </div>
          {type === 'payments' && (item as Payment).receipt_available && (
            <section className="rounded-lg border border-white/10 bg-black/20 p-3">
              <p className="mb-3 text-xs text-vortex-muted">{ar ? 'الإيصال محفوظ في مساحة خاصة، والرابط مؤقت ويتطلب MFA.' : 'The receipt is stored privately. Its temporary link requires MFA.'}</p>
              <PaymentReceiptAccess submissionId={item.id} locale={locale} />
            </section>
          )}
          {type === 'payments' && (
            <section className="space-y-3 rounded-lg border border-white/10 bg-black/20 p-3">
              <h4 className="text-xs font-bold text-white">{t.history}</h4>
              {(item as Payment).verification_events?.length ? (
                <ol className="space-y-3">
                  {(item as Payment).verification_events?.map(event => (
                    <li key={event.id} className="border-s-2 border-vortex-red/40 ps-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{event.decision.replaceAll('_', ' ')}</span>
                        <time className="text-[10px] text-vortex-muted">{date(event.created_at)}</time>
                      </div>
                      <p className="mt-1 text-[10px] text-vortex-muted">{t.reviewer}: {event.reviewer_id}</p>
                      {event.received_amount_minor !== null && <p className="mt-1 text-xs text-white">{t.received}: {formatMoney(event.received_amount_minor, locale)}</p>}
                      {event.internal_note && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-vortex-muted">{t.internal}: {event.internal_note}</p>}
                    </li>
                  ))}
                </ol>
              ) : <p className="text-xs text-vortex-muted">{t.noHistory}</p>}
            </section>
          )}
          {type === 'disputes' && (
            <section className="space-y-3 rounded-lg border border-white/10 bg-black/20 p-3">
              <h4 className="text-xs font-bold text-white">{t.history}</h4>
              {(item as Dispute).events?.length ? (
                <ol className="space-y-3">
                  {(item as Dispute).events?.map(event => (
                    <li key={event.id} className="border-s-2 border-vortex-red/40 ps-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{event.event_type.replaceAll('_', ' ')}</span>
                        <time className="text-[10px] text-vortex-muted">{date(event.created_at)}</time>
                      </div>
                      <p className="mt-1 text-[10px] text-vortex-muted">{t.actor}: {event.actor_id || '—'} · {event.visibility}</p>
                      {event.body && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-vortex-muted">{event.body}</p>}
                      {typeof event.metadata?.resolution === 'string' && <p className="mt-1 text-xs text-white">{t.resolution}: {event.metadata.resolution.replaceAll('_', ' ')}</p>}
                    </li>
                  ))}
                </ol>
              ) : <p className="text-xs text-vortex-muted">{t.noHistory}</p>}
            </section>
          )}
          {type === 'payments' && ['SUBMITTED', 'UNDER_REVIEW'].includes(item.status) && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-vortex-muted">{t.received}<input type="number" min="0.01" step="0.01" inputMode="decimal" value={amounts[item.id] ?? ''} onChange={e=>setAmounts(v=>({...v,[item.id]:e.target.value}))} placeholder={t.enterAmount} className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red/60" /></label>
                <label className="block text-xs text-vortex-muted">{t.buyerReply}<input value={buyerMessages[item.id] ?? ''} onChange={e=>setBuyerMessages(v=>({...v,[item.id]:e.target.value}))} maxLength={1000} className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red/60" /></label>
              </div>
              <label className="block text-xs text-vortex-muted">{t.internalNote}<textarea value={notes[item.id] ?? ''} onChange={e=>setNotes(v=>({...v,[item.id]:e.target.value}))} maxLength={2000} rows={2} className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red/60" /></label>
              <div className="flex flex-wrap gap-2">
                {button(t.markReview,()=>void act(item,{decision:'UNDER_REVIEW',internalNote:notes[item.id]||undefined}), 'neutral')}
                {button(t.confirmPayment,()=>{const n=Number(amounts[item.id]); if(!Number.isFinite(n)||n<=0||Math.abs(n*100-Math.round(n*100))>0.000001){setError(t.enterAmount);return;} void act(item,{decision:'CONFIRMED',receivedAmountMinor:Math.round(n*100),internalNote:notes[item.id]||undefined,buyerMessage:buyerMessages[item.id]||undefined});},'primary')}
                {button(t.rejectPayment,()=>void act(item,{decision:'REJECTED',internalNote:notes[item.id]||undefined,buyerMessage:buyerMessages[item.id]||undefined}),'danger')}
              </div>
            </div>
          )}
          {type === 'disputes' && ['OPEN', 'UNDER_REVIEW'].includes(item.status) && (
            <div className="space-y-3">
              <label className="block text-xs text-vortex-muted">{t.resolutionNote}<textarea value={notes[item.id] ?? ''} onChange={e=>setNotes(v=>({...v,[item.id]:e.target.value}))} maxLength={3000} rows={2} className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red/60" /></label>
              <div className="flex flex-wrap gap-2">
                {button(t.markReview,()=>void act(item,{action:'UNDER_REVIEW',resolutionNote:notes[item.id]||undefined}))}
                {button(t.resolveBuyer,()=>void act(item,{action:'RESOLVE',resolution:'BUYER_FAVOR',resolutionNote:notes[item.id]||undefined}),'primary')}
                {button(t.resolveSeller,()=>void act(item,{action:'RESOLVE',resolution:'SELLER_FAVOR',resolutionNote:notes[item.id]||undefined}))}
                {button(t.noAction,()=>void act(item,{action:'RESOLVE',resolution:'NO_ACTION',resolutionNote:notes[item.id]||undefined}))}
                {button(t.rejectCase,()=>void act(item,{action:'REJECT',resolutionNote:notes[item.id]||undefined}),'danger')}
              </div>
            </div>
          )}
          {type === 'refunds' && ['REQUESTED', 'UNDER_REVIEW', 'APPROVED'].includes(item.status) && (
            <div className="space-y-3">
              {item.status === 'APPROVED' && <label className="block text-xs text-vortex-muted">{t.outgoingRef}<input value={references[item.id] ?? ''} onChange={e=>setReferences(v=>({...v,[item.id]:e.target.value}))} minLength={5} maxLength={128} className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red/60" /></label>}
              <div className="flex flex-wrap gap-2">
                {item.status === 'REQUESTED' && button(t.review,()=>void act(item,{action:'UNDER_REVIEW'}))}
                {item.status !== 'APPROVED' && button(t.approve,()=>void act(item,{action:'APPROVE'}),'primary')}
                {item.status !== 'APPROVED' && button(t.rejectRefund,()=>void act(item,{action:'REJECT'}),'danger')}
                {item.status === 'APPROVED' && button(t.markPaid,()=>void act(item,{action:'MARK_PAID',externalTransferReference:references[item.id]||''}),'primary')}
              </div>
            </div>
          )}
        </article>
      ))}
      <p className="text-[11px] leading-5 text-vortex-muted">{t.piastres}</p>
    </section>
  );
}
