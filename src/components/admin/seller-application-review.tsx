"use client";

import { useCallback, useEffect, useState } from 'react';

type Application = {
  id: string;
  user_id: string;
  business_name: string;
  about: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submitted_at: string;
  reviewed_at: string | null;
};

type Props = { locale: 'ar' | 'en' };

export function SellerApplicationReview({ locale }: Props) {
  const ar = locale === 'ar';
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/seller-applications', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load applications.');
      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function review(id: string, decision: 'APPROVE' | 'REJECT') {
    setActiveId(id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/seller-applications/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ decision }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to review this application.');
      setItems((current) => current.map((item) => item.id === id
        ? { ...item, status: result.status, reviewed_at: new Date().toISOString() }
        : item));
      setNotice(ar ? 'تم حفظ قرار المراجعة وتحديث صلاحيات الحساب عند الاعتماد.' : 'Review decision saved. Seller access is updated when approved.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to review this application.');
    } finally {
      setActiveId(null);
    }
  }

  const statusLabel = (status: Application['status']) => {
    if (status === 'APPROVED') return ar ? 'مقبول' : 'Approved';
    if (status === 'REJECTED') return ar ? 'مرفوض' : 'Rejected';
    return ar ? 'بانتظار المراجعة' : 'Pending review';
  };

  if (loading) {
    return <div className="vortex-card p-6 text-sm text-vortex-muted">{ar ? 'جارٍ تحميل طلبات البائعين...' : 'Loading seller applications...'}</div>;
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-vortex-muted">{ar ? `عدد الطلبات: ${items.length}` : `Applications: ${items.length}`}</p>
        <button type="button" onClick={() => { setLoading(true); setError(''); void load(); }} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/5">
          {ar ? 'تحديث القائمة' : 'Refresh list'}
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-white/10 p-3 text-sm text-white">{notice}</p>}

      {items.length === 0 ? (
        <div className="vortex-card p-8 text-center">
          <h3 className="font-semibold text-white">{ar ? 'لا توجد طلبات بائعين' : 'No seller applications'}</h3>
          <p className="mt-2 text-sm text-vortex-muted">{ar ? 'ستظهر الطلبات الجديدة هنا بعد فتح التقديم.' : 'New applications will appear here when seller applications are enabled.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article key={item.id} className="vortex-card space-y-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white">{item.business_name}</h3>
                  <p className="mt-1 break-all font-mono text-[10px] text-vortex-muted">{item.id}</p>
                </div>
                <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold text-vortex-muted">{statusLabel(item.status)}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-7 text-vortex-muted">{item.about}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="text-[11px] leading-5 text-vortex-muted">
                  <p>{ar ? 'تاريخ التقديم: ' : 'Submitted: '}{new Date(item.submitted_at).toLocaleString(ar ? 'ar-EG' : 'en-GB')}</p>
                  <p>{ar ? 'معرّف الحساب: ' : 'Account ID: '}{item.user_id}</p>
                </div>
                {item.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button type="button" disabled={activeId !== null} onClick={() => void review(item.id, 'REJECT')} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                      {activeId === item.id ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'رفض' : 'Reject')}
                    </button>
                    <button type="button" disabled={activeId !== null} onClick={() => void review(item.id, 'APPROVE')} className="rounded-lg bg-vortex-red px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                      {activeId === item.id ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'اعتماد البائع' : 'Approve seller')}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
