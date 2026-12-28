"use client";

import { useState } from 'react';

type Review = {
  id: string;
  rating: number;
  body: string;
  created_at: string;
  is_published: boolean;
};

type Props = {
  orderId: string;
  locale: 'ar' | 'en';
  initialReview: Review | null;
};

export function OrderReviewForm({ orderId, locale, initialReview }: Props) {
  const ar = locale === 'ar';
  const [review, setReview] = useState<Review | null>(initialReview);
  const [rating, setRating] = useState('5');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ orderId, rating: Number(rating), body }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر إرسال التقييم.' : 'Unable to submit review.'));
      setReview({ ...result.data, is_published: false });
      setBody('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  }

  if (review) {
    return (
      <section className="vortex-card space-y-3 p-5">
        <div>
          <p className="tech-label text-vortex-red">{ar ? 'تقييم البائع' : 'SELLER REVIEW'}</p>
          <h2 className="mt-2 text-base font-bold text-white">{ar ? 'تم إرسال تقييمك' : 'Your review is submitted'}</h2>
        </div>
        <p className="text-sm font-semibold text-white">{ar ? 'التقييم: ' + review.rating + ' من 5' : 'Rating: ' + review.rating + ' out of 5'}</p>
        <p className="whitespace-pre-wrap text-sm leading-6 text-vortex-muted">{review.body}</p>
        <p className="rounded-lg border border-white/10 px-3 py-2 text-xs leading-5 text-vortex-muted">
          {review.is_published
            ? (ar ? 'هذا التقييم منشور حالياً.' : 'This review is currently published.')
            : (ar ? 'التقييم محفوظ وينتظر مراجعة الإدارة قبل ظهوره للعامة.' : 'Your review is saved and awaits moderation before becoming public.')}
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="vortex-card space-y-4 p-5">
      <div>
        <p className="tech-label text-vortex-red">{ar ? 'تقييم البائع' : 'SELLER REVIEW'}</p>
        <h2 className="mt-2 text-base font-bold text-white">{ar ? 'قيّم تجربتك بعد اكتمال الطلب' : 'Review your completed order'}</h2>
        <p className="mt-2 text-xs leading-5 text-vortex-muted">{ar ? 'لن يظهر التقييم للعامة قبل مراجعة الإدارة.' : 'Your review will not be public until it has been moderated.'}</p>
      </div>
      <label className="block text-xs text-vortex-muted">
        {ar ? 'التقييم' : 'Rating'}
        <select value={rating} onChange={(event) => setRating(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white">
          <option value="5">{ar ? '5 — ممتاز' : '5 — Excellent'}</option>
          <option value="4">{ar ? '4 — جيد جداً' : '4 — Very good'}</option>
          <option value="3">{ar ? '3 — جيد' : '3 — Good'}</option>
          <option value="2">{ar ? '2 — ضعيف' : '2 — Poor'}</option>
          <option value="1">{ar ? '1 — سيئ' : '1 — Very poor'}</option>
        </select>
      </label>
      <label className="block text-xs text-vortex-muted">
        {ar ? 'اكتب تجربتك' : 'Your review'}
        <textarea required minLength={5} maxLength={2000} rows={4} value={body} onChange={(event) => setBody(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-3 text-sm text-white outline-none focus:border-vortex-red" placeholder={ar ? 'اكتب تفاصيل تجربتك مع البائع...' : 'Describe your experience with the seller...'} />
      </label>
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs leading-5 text-red-200">{error}</p>}
      <button type="submit" disabled={busy || body.trim().length < 5} className="vortex-button-primary inline-flex h-11 items-center justify-center px-5 text-sm disabled:opacity-50">
        {busy ? (ar ? 'جارٍ الإرسال...' : 'Submitting...') : (ar ? 'إرسال التقييم' : 'Submit review')}
      </button>
    </form>
  );
}
