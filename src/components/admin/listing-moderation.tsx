'use client';

import { useCallback, useEffect, useState } from 'react';

type Listing = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  listing_type: string;
  price_minor: number;
  currency: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'REMOVED';
  created_at: string;
  games: { name: string } | null;
  categories: { name: string } | null;
};

type Decision = 'APPROVE' | 'REJECT' | 'PAUSE' | 'RESTORE' | 'REMOVE';

export function ListingModeration({ locale }: { locale: 'ar' | 'en' }) {
  const ar = locale === 'ar';
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/listings', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load listings.');
      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load listings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function decide(id: string, decision: Decision) {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/listings/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ decision }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to update listing.');
      setItems(current => current.map(item => item.id === id ? { ...item, status: result.status } : item));
      setNotice(ar ? 'تم حفظ قرار مراجعة العرض.' : 'Listing moderation decision saved.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update listing.');
    } finally {
      setBusyId(null);
    }
  }

  const statusLabel = (status: Listing['status']) => {
    const labels = ar
      ? { DRAFT: 'بانتظار الاعتماد', ACTIVE: 'منشور', PAUSED: 'متوقف', REMOVED: 'مرفوض / محذوف' }
      : { DRAFT: 'Pending approval', ACTIVE: 'Published', PAUSED: 'Paused', REMOVED: 'Rejected / removed' };
    return labels[status];
  };
  const money = (value: number, currency: string) => new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value / 100);

  if (loading) return <div className="vortex-card p-6 text-sm text-vortex-muted">{ar ? 'جارٍ تحميل العروض...' : 'Loading listings...'}</div>;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-vortex-muted">{ar ? `العروض المعروضة: ${items.length}` : `Listings loaded: ${items.length}`}</p>
        <button type="button" onClick={() => { setLoading(true); setError(''); void load(); }} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/5">{ar ? 'تحديث القائمة' : 'Refresh list'}</button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-white/10 p-3 text-sm text-white">{notice}</p>}
      {items.length === 0 ? (
        <div className="vortex-card p-8 text-center"><h3 className="font-semibold text-white">{ar ? 'لا توجد عروض بعد' : 'No listings yet'}</h3><p className="mt-2 text-sm text-vortex-muted">{ar ? 'ستظهر مسودات البائعين هنا للمراجعة.' : 'Seller drafts will appear here for review.'}</p></div>
      ) : items.map(item => (
        <article key={item.id} className="vortex-card space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0"><h3 className="text-base font-bold text-white">{item.title}</h3><p className="mt-1 break-all font-mono text-[10px] text-vortex-muted">{item.id}</p></div>
            <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold text-vortex-muted">{statusLabel(item.status)}</span>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-7 text-vortex-muted">{item.description}</p>
          <div className="grid gap-2 text-xs text-vortex-muted sm:grid-cols-2">
            <p>{ar ? 'اللعبة والتصنيف: ' : 'Game / category: '}{item.games?.name ?? '—'} / {item.categories?.name ?? '—'}</p>
            <p>{ar ? 'السعر: ' : 'Price: '}{money(item.price_minor, item.currency)}</p>
            <p>{ar ? 'البائع: ' : 'Seller: '}<span className="break-all font-mono">{item.seller_id}</span></p>
            <p>{ar ? 'تاريخ الإضافة: ' : 'Submitted: '}{new Date(item.created_at).toLocaleString(ar ? 'ar-EG' : 'en-GB')}</p>
          </div>
          {item.status !== 'REMOVED' && (
            <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
              {item.status === 'DRAFT' && <>
                <button type="button" disabled={busyId !== null} onClick={() => void decide(item.id, 'REJECT')} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busyId === item.id ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'رفض' : 'Reject')}</button>
                <button type="button" disabled={busyId !== null} onClick={() => void decide(item.id, 'APPROVE')} className="rounded-lg bg-vortex-red px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === item.id ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'اعتماد ونشر' : 'Approve & publish')}</button>
              </>}
              {item.status === 'ACTIVE' && <button type="button" disabled={busyId !== null} onClick={() => void decide(item.id, 'PAUSE')} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{ar ? 'إيقاف العرض' : 'Pause listing'}</button>}
              {item.status === 'PAUSED' && <button type="button" disabled={busyId !== null} onClick={() => void decide(item.id, 'RESTORE')} className="rounded-lg bg-vortex-red px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{ar ? 'إعادة النشر' : 'Restore listing'}</button>}
              {(item.status === 'ACTIVE' || item.status === 'PAUSED') && <button type="button" disabled={busyId !== null} onClick={() => void decide(item.id, 'REMOVE')} className="rounded-lg border border-vortex-red/40 px-3 py-2 text-xs font-semibold text-red-200 disabled:opacity-50">{ar ? 'حذف العرض' : 'Remove listing'}</button>}
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
