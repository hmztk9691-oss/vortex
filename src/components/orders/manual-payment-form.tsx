'use client';

import { useState } from 'react';
import { UploadCloud, ShieldCheck } from 'lucide-react';

type Props = {
  orderId: string;
  totalMinor: number;
  locale: 'ar' | 'en';
};

export function ManualPaymentForm({ orderId, totalMinor, locale }: Props) {
  const ar = locale === 'ar';
  const [reference, setReference] = useState('');
  const [amount, setAmount] = useState((totalMinor / 100).toFixed(2));
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function uploadReceipt(id: string) {
    if (!file) return;
    const form = new FormData();
    form.set('submissionId', id);
    form.set('file', file);
    const response = await fetch('/api/orders/' + orderId + '/payments/receipt', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      body: form,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || (ar ? 'تعذر رفع الإيصال.' : 'Receipt upload failed.'));
  }

  async function submit() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      let id = submissionId;
      if (!id) {
        const amountText = amount.trim();
        if (!/^\\d+(?:\\.\\d{1,2})?$/.test(amountText)) {
          throw new Error(ar ? 'أدخل مبلغاً صحيحاً بالجنيه وبحد أقصى منزلتين عشريتين.' : 'Enter a valid EGP amount with at most two decimal places.');
        }
        const amountParts = amountText.split('.');
        const claimedAmountMinor = Number(amountParts[0]) * 100 + Number((amountParts[1] ?? '').padEnd(2, '0'));
        if (!Number.isSafeInteger(claimedAmountMinor) || claimedAmountMinor <= 0) {
          throw new Error(ar ? 'أدخل مبلغاً صحيحاً بالجنيه.' : 'Enter a valid amount in EGP.');
        }
        const response = await fetch('/api/orders/' + orderId + '/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          cache: 'no-store',
          body: JSON.stringify({
            transferReference: reference.trim(),
            claimedAmountMinor,
            buyerMessage: message.trim() || undefined,
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || (ar ? 'تعذر إرسال بيانات التحويل.' : 'Payment submission failed.'));
        id = result.data.submissionId as string;
        setSubmissionId(id);
      }
      if (file && id) {
        await uploadReceipt(id);
        setFile(null);
        setNotice(ar ? 'تم إرسال بيانات التحويل وربط الإيصال الخاص بنجاح.' : 'Transfer details and private receipt were submitted successfully.');
      } else {
        setNotice(ar ? 'تم إرسال بيانات التحويل. يمكنك إرفاق الإيصال لاحقاً.' : 'Transfer details submitted. You can attach the receipt later.');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="vortex-card space-y-4 p-5">
      <div className="flex items-center gap-2 text-vortex-red">
        <UploadCloud className="h-4 w-4" />
        <p className="text-xs font-bold">{ar ? 'إرسال بيانات التحويل' : 'SUBMIT TRANSFER DETAILS'}</p>
      </div>
      <p className="text-xs leading-6 text-vortex-muted">
        {ar
          ? 'أدخل مرجع التحويل والمبلغ، ويمكنك إرفاق صورة أو ملف PDF. لا يُعد الإيصال تأكيداً للدفع؛ تتم المطابقة يدوياً.'
          : 'Enter the transfer reference and amount. You may attach an image or PDF. A receipt is not proof of settlement; funds are verified manually.'}
      </p>
      {!submissionId ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-vortex-muted">
            {ar ? 'مرجع التحويل' : 'Transfer reference'}
            <input value={reference} onChange={event => setReference(event.target.value)} minLength={5} maxLength={128} required className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red" />
          </label>
          <label className="block text-xs text-vortex-muted">
            {ar ? 'المبلغ بالجنيه المصري' : 'Amount (EGP)'}
            <input type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} required className="mt-2 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red" />
          </label>
          <label className="block text-xs text-vortex-muted sm:col-span-2">
            {ar ? 'رسالة إضافية (اختياري)' : 'Additional message (optional)'}
            <textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={1000} rows={2} className="mt-2 w-full resize-y rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-vortex-red" />
          </label>
        </div>
      ) : (
        <p className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white">
          {ar ? 'تم تسجيل مطالبة التحويل. يمكنك الآن إرفاق الإيصال.' : 'Transfer claim recorded. You can now attach its receipt.'}
        </p>
      )}
      <label className="block text-xs text-vortex-muted">
        {ar ? 'إيصال التحويل (اختياري)' : 'Transfer receipt (optional)'}
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={event => setFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs text-vortex-muted file:me-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white" />
        <span className="mt-1 block text-[10px] text-vortex-muted">{ar ? 'JPEG أو PNG أو WebP أو PDF — بحد أقصى 5 ميجابايت.' : 'JPEG, PNG, WebP or PDF — maximum 5 MB.'}</span>
      </label>
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-white/10 p-3 text-xs text-white">{notice}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[10px] text-vortex-muted"><ShieldCheck className="h-3.5 w-3.5 text-vortex-red" />{ar ? 'الإيصال خاص ولا يظهر إلا للمسؤول بعد MFA.' : 'Private evidence; administrators need MFA to view it.'}</p>
        <button type="button" disabled={busy || (!submissionId && reference.trim().length < 5) || (!!submissionId && !file)} onClick={() => void submit()} className="rounded-lg bg-vortex-red px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
          {busy ? (ar ? 'جارٍ الإرسال…' : 'Submitting…') : submissionId ? (ar ? 'رفع الإيصال' : 'Upload receipt') : (ar ? 'إرسال بيانات التحويل' : 'Submit transfer')}
        </button>
      </div>
    </section>
  );
}
