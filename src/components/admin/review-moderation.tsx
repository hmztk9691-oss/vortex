'use client';

import { useCallback, useEffect, useState } from 'react';

type Review = {
  id: string;
  order_id: string;
  buyer_id: string;
  seller_id: string;
  rating: number;
  body: string;
  is_published: boolean;
  created_at: string;
};

export function ReviewModeration({ locale }: { locale: 'ar' | 'en' }) {
  const ar = locale === 'ar';
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/reviews', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load reviews.');
      setItems(Array.isArray(result.data) ? result.data : []);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function moderate(review: Review, isPublished: boolean) {
    setBusyId(review.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/reviews/' + review.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ isPublished }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to update review.');
      setItems(current => current.map(item => item.id === review.id ? { ...item, is_published: result.data.is_published } : item));
      setNotice(ar ? 'تم تحديث حالة نشر التقييم.' : 'Review publication status updated.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update review.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <div className="vortex-card p-6 text-sm text-vortex-muted">{ar ? 'جارٍ تحميل التقييمات...' : 'Loading reviews...'}</div>;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-vortex-muted">{ar ? 'التقييمات المحمّلة: ' + items.length : 'Reviews loaded: ' + items.length}</p>
        <button type="button" onClick={() => { setLoading(true); void load(); }} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/5">{ar ? 'تحديث القائمة' : 'Refresh list'}</button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-sm text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-white/10 p-3 text-sm text-white">{notice}</p>}
      {items.length === 0 ? (
        <div className="vortex-card p-8 text-center">
          <h3 className="font-semibold text-white">{ar ? 'لا توجد تقييمات بعد' : 'No reviews yet'}</h3>
          <p className="mt-2 text-sm text-vortex-muted">{ar ? 'ستظهر تقييمات المشترين هنا بعد إتمام الطلبات.' : 'Buyer reviews will appear here after orders are completed.'}</p>
        </div>
      ) : items.map(item => (
        <article key={item.id} className="vortex-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-white">{ar ? 'التقييم: ' + item.rating + ' / 5' : 'Rating: ' + item.rating + ' / 5'}</p>
              <p className="mt-1 text-[10px] text-vortex-muted">{new Date(item.created_at).toLocaleString(ar ? 'ar-EG' : 'en-GB')}</p>
            </div>
            <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] text-vortex-muted">{item.is_published ? (ar ? 'منشور' : 'Published') : (ar ? 'مخفي / بانتظار المراجعة' : 'Hidden / pending review')}</span>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-7 text-vortex-muted">{item.body}</p>
          <div className="grid gap-2 border-t border-white/10 pt-3 text-[10px] text-vortex-muted sm:grid-cols-2">
            <p>{ar ? 'رقم الطلب: ' : 'Order: '}<span className="break-all font-mono">{item.order_id}</span></p>
            <p>{ar ? 'معرّف المشتري: ' : 'Buyer ID: '}<span className="break-all font-mono">{item.buyer_id}</span></p>
            <p className="sm:col-span-2">{ar ? 'معرّف البائع: ' : 'Seller ID: '}<span className="break-all font-mono">{item.seller_id}</span></p>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
            {item.is_published ? (
              <button type="button" disabled={busyId !== null} onClick={() => void moderate(item, false)} className="rounded-lg border border-vortex-red/40 px-3 py-2 text-xs font-semibold text-red-200 disabled:opacity-50">{busyId === item.id ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'إخفاء التقييم' : 'Unpublish review')}</button>
            ) : (
              <button type="button" disabled={busyId !== null} onClick={() => void moderate(item, true)} className="rounded-lg bg-vortex-red px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === item.id ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'اعتماد ونشر' : 'Approve & publish')}</button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
