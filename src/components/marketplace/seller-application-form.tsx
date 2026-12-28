"use client";

import { useEffect, useState } from 'react';

type Application = {
  id: string;
  business_name: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submitted_at: string;
};

type Props = { locale: 'ar' | 'en'; enabled: boolean };

export function SellerApplicationForm({ locale, enabled }: Props) {
  const ar = locale === 'ar';
  const [businessName, setBusinessName] = useState('');
  const [about, setAbout] = useState('');
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/seller-applications', { cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to load application.');
        if (active) setApplication(result.data);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : 'Unable to load application.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/seller-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessName, about }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر إرسال الطلب.' : 'Unable to submit application.'));
      setApplication({
        id: result.data.id,
        business_name: businessName.trim(),
        status: 'PENDING',
        submitted_at: new Date().toISOString(),
      });
      setMessage(ar ? 'تم إرسال طلبك للمراجعة.' : 'Your application has been submitted for review.');
      setBusinessName('');
      setAbout('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  }

  const status = application?.status === 'APPROVED'
    ? (ar ? 'تم اعتمادك كبائع' : 'Seller approved')
    : application?.status === 'REJECTED'
      ? (ar ? 'تم رفض الطلب' : 'Application rejected')
      : (ar ? 'طلبك قيد المراجعة' : 'Application under review');

  if (loading) {
    return <div className="rounded-xl border border-white/10 p-5 text-sm text-vortex-muted">{ar ? 'جارٍ تحميل حالة الطلب...' : 'Loading application status...'}</div>;
  }

  if (application) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-vortex-red/30 bg-vortex-red/5 p-5">
          <p className="text-xs font-bold tracking-wider text-vortex-red">{ar ? 'حالة طلب البائع' : 'SELLER APPLICATION STATUS'}</p>
          <h3 className="mt-3 text-xl font-bold text-white">{status}</h3>
          <p className="mt-2 text-sm text-vortex-muted">{application.business_name}</p>
          <p className="mt-3 text-xs text-vortex-muted">{ar ? 'تاريخ التقديم: ' : 'Submitted: '}{new Date(application.submitted_at).toLocaleDateString(ar ? 'ar-EG' : 'en-GB')}</p>
        </div>
        {message && <p role="status" className="text-sm text-vortex-muted">{message}</p>}
      </div>
    );
  }

  if (!enabled) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.025] p-5">
        <p className="text-xs font-bold tracking-wider text-vortex-red">{ar ? 'التقديم غير متاح حالياً' : 'APPLICATIONS CURRENTLY CLOSED'}</p>
        <h3 className="mt-3 text-base font-bold text-white">{ar ? 'سيتم فتح استقبال طلبات البائعين لاحقاً' : 'Seller applications are not open yet'}</h3>
        <p className="mt-2 text-sm leading-6 text-vortex-muted">{ar ? 'نراجع جاهزية السوق قبل استقبال طلبات جديدة. لن يتم إرسال بيانات أو إنشاء طلب أثناء إغلاق التقديم.' : 'We are completing marketplace readiness checks before accepting new applications. No application is submitted while this gate is closed.'}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-xs text-vortex-muted">
        {ar ? 'اسم المتجر' : 'Store name'}
        <input required minLength={2} maxLength={120} value={businessName} onChange={(event) => setBusinessName(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-vortex-red" />
      </label>
      <label className="block text-xs text-vortex-muted">
        {ar ? 'عرّفنا بمتجرك وخبرتك وطريقة تنفيذ الطلبات' : 'Tell us about your store, experience and fulfilment process'}
        <textarea required minLength={20} maxLength={3000} rows={5} value={about} onChange={(event) => setAbout(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-3 text-sm text-white outline-none focus:border-vortex-red" />
      </label>
      {message && <p role="status" className="rounded-lg border border-white/10 p-3 text-xs leading-5 text-white">{message}</p>}
      <button type="submit" disabled={busy} className="vortex-button-primary inline-flex h-11 w-full items-center justify-center px-5 text-sm disabled:opacity-50">
        {busy ? (ar ? 'جارٍ الإرسال...' : 'Submitting...') : (ar ? 'إرسال طلب الانضمام' : 'Submit seller application')}
      </button>
      <p className="text-xs leading-5 text-vortex-muted">{ar ? 'سيظل حسابك مشترياً حتى تراجع الإدارة الطلب وتعتمده.' : 'Your account remains a buyer account until an administrator reviews and approves the application.'}</p>
    </form>
  );
}
