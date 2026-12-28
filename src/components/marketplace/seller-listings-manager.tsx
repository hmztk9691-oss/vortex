"use client";

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Save, Tag } from 'lucide-react';

type GameOption = { id: string; name: string };
type CategoryOption = { id: string; game_id: string; name: string; slug: string };
type SellerListing = {
  id: string;
  title: string;
  description: string;
  price_minor: number;
  currency: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'REMOVED';
  created_at: string;
  games: { name: string } | null;
  categories: { name: string } | null;
};

type Props = {
  locale: 'ar' | 'en';
  games: GameOption[];
  categories: CategoryOption[];
  listings: SellerListing[];
  listingsUnavailable: boolean;
};

export function SellerListingsManager({ locale, games, categories, listings, listingsUnavailable }: Props) {
  const ar = locale === 'ar';
  const router = useRouter();
  const [gameId, setGameId] = useState(games[0]?.id ?? '');
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [message, setMessage] = useState('');

  const availableCategories = useMemo(
    () => categories.filter((category) => category.game_id === gameId),
    [categories, gameId],
  );
  const listingType = useMemo(() => {
    const slug = categories.find((category) => category.id === categoryId)?.slug;
    if (slug === 'top-ups') return 'GAME_TOPUP' as const;
    if (slug === 'gaming-services') return 'SERVICE' as const;
    return 'DIGITAL_ITEM' as const;
  }, [categories, categoryId]);

  const money = (minor: number, currency = 'EGP') =>
    new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(minor / 100);

  async function createListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const numericPrice = Number(price);
    const priceMinor = Math.round(numericPrice * 100);

    if (!gameId || !categoryId || !Number.isFinite(numericPrice) || priceMinor < 1 || priceMinor > 100_000_000) {
      setMessage(ar ? 'راجع اللعبة والتصنيف والسعر قبل الحفظ.' : 'Check the game, category and price before saving.');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, categoryId, title, description, priceMinor, listingType }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر إنشاء العرض.' : 'Could not create the listing.'));
      setTitle('');
      setDescription('');
      setPrice('');
      setMessage(ar ? 'تم حفظ العرض كمسودة. لن يظهر للعملاء قبل اعتماده.' : 'Listing saved as a draft. It will not appear to customers until approved.');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  }

  async function savePrice(listingId: string) {
    const numericPrice = Number(editPrice);
    const priceMinor = Math.round(numericPrice * 100);
    if (!Number.isFinite(numericPrice) || priceMinor < 1 || priceMinor > 100_000_000) {
      setMessage(ar ? 'أدخل سعراً صحيحاً بالجنيه المصري.' : 'Enter a valid price in EGP.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceMinor }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر تحديث السعر.' : 'Could not update the price.'));
      setEditing(null);
      setMessage(ar ? 'تم تحديث السعر. الطلبات السابقة تحتفظ بسعرها وقت إنشائها.' : 'Price updated. Existing orders keep their original price snapshot.');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (ar ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  }

  const statusLabel = (status: SellerListing['status']) => {
    const labels = ar
      ? { DRAFT: 'مسودة · بانتظار الاعتماد', ACTIVE: 'منشور', PAUSED: 'متوقف', REMOVED: 'محذوف' }
      : { DRAFT: 'Draft · awaiting approval', ACTIVE: 'Published', PAUSED: 'Paused', REMOVED: 'Removed' };
    return labels[status];
  };

  return (
    <div className="space-y-6">
      <form onSubmit={createListing} className="vortex-card space-y-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-vortex-red/30 bg-vortex-red/10">
            <Plus className="h-5 w-5 text-vortex-red" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{ar ? 'إضافة عرض جديد' : 'Create a listing'}</h3>
            <p className="mt-1 text-xs text-vortex-muted">{ar ? 'أنت تحدد السعر بالجنيه المصري.' : 'You set the price in Egyptian pounds.'}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-vortex-muted">
            {ar ? 'اللعبة' : 'Game'}
            <select required value={gameId} onChange={(event) => { setGameId(event.target.value); setCategoryId(''); }} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white">
              <option value="">{ar ? 'اختر اللعبة' : 'Choose a game'}</option>
              {games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
            </select>
          </label>
          <label className="block text-xs text-vortex-muted">
            {ar ? 'التصنيف' : 'Category'}
            <select required value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white">
              <option value="">{ar ? 'اختر التصنيف' : 'Choose a category'}</option>
              {availableCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="block text-xs text-vortex-muted sm:col-span-2">
            {ar ? 'عنوان العرض' : 'Listing title'}
            <input required minLength={4} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-vortex-red" placeholder={ar ? 'مثال: شحن  UC' : 'Example: PUBG UC top-up'} />
          </label>
          <label className="block text-xs text-vortex-muted sm:col-span-2">
            {ar ? 'تفاصيل العرض' : 'Description'}
            <textarea required minLength={10} maxLength={5000} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-3 text-sm text-white outline-none focus:border-vortex-red" />
          </label>
          <label className="block text-xs text-vortex-muted">
            {ar ? 'نوع العرض' : 'Listing type'}
            <select value={listingType} disabled className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white disabled:opacity-70">
              <option value="GAME_TOPUP">{ar ? 'شحن ألعاب' : 'Game top-up'}</option>
              <option value="DIGITAL_ITEM">{ar ? 'منتج رقمي' : 'Digital product'}</option>
              <option value="SERVICE">{ar ? 'خدمة ألعاب' : 'Gaming service'}</option>
            </select>
            <span className="mt-1 block text-[10px] text-vortex-muted">{ar ? 'يُحدد النوع تلقائياً حسب التصنيف المختار.' : 'Listing type is determined by the selected category.'}</span>
          </label>
          <label className="block text-xs text-vortex-muted">
            {ar ? 'السعر بالجنيه المصري' : 'Price in EGP'}
            <input required type="number" min="0.01" max="1000000" step="0.01" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-vortex-red" placeholder="0.00" />
          </label>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.025] p-3 text-xs leading-5 text-vortex-muted">
          {ar ? 'العرض يُحفظ كمسودة للمراجعة. لن يظهر في السوق إلا بعد اعتماد الإدارة. السعر الذي تحدده يُحفظ مع الطلب عند إنشائه ولا يتغير بأثر رجعي.' : 'The listing is saved as a draft for review. It will only appear in the marketplace after admin approval. Each order keeps the price captured when it was created.'}
        </div>
        {message && <p role="status" className="rounded-lg border border-white/10 p-3 text-xs leading-5 text-white">{message}</p>}
        <button type="submit" disabled={busy || !games.length || !categories.length} className="vortex-button-primary inline-flex h-11 items-center justify-center gap-2 px-5 text-sm disabled:opacity-50">
          <Plus className="h-4 w-4" />{busy ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'حفظ العرض' : 'Save listing')}
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white">{ar ? 'عروضي' : 'My listings'}</h3>
            <p className="mt-1 text-xs text-vortex-muted">{ar ? 'الأسعار والحالات الخاصة بعروضك فقط.' : 'Only your own listing prices and statuses are shown here.'}</p>
          </div>
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-vortex-muted">{listings.length}</span>
        </div>
        {listingsUnavailable ? (
          <div role="alert" className="vortex-card px-5 py-9 text-center text-sm leading-6 text-vortex-muted">{ar ? 'تعذر تحميل عروضك الحالية. لم نعرضها كأنها غير موجودة.' : 'Your existing listings could not be loaded. They are not being presented as if none exist.'}</div>
        ) : listings.length === 0 ? (
          <div className="vortex-card px-5 py-9 text-center text-sm text-vortex-muted">{ar ? 'لم تضف أي عروض بعد.' : 'You have not created any listings yet.'}</div>
        ) : listings.map((listing) => (
          <article key={listing.id} className="vortex-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-semibold text-white">{listing.title}</h4>
                <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-vortex-muted">{statusLabel(listing.status)}</span>
              </div>
              <p className="mt-2 text-xs text-vortex-muted">{listing.games?.name ?? '—'} · {listing.categories?.name ?? '—'}</p>
              <p className="mt-2 text-sm font-bold text-white">{money(listing.price_minor, listing.currency)}</p>
            </div>
            <div className="flex items-center gap-2">
              {editing === listing.id ? (
                <>
                  <input type="number" min="0.01" max="1000000" step="0.01" inputMode="decimal" value={editPrice} onChange={(event) => setEditPrice(event.target.value)} className="h-10 w-28 rounded-lg border border-white/10 bg-black/40 px-2 text-sm text-white" aria-label={ar ? 'السعر الجديد' : 'New price'} />
                  <button type="button" disabled={busy} onClick={() => savePrice(listing.id)} className="rounded-lg border border-vortex-red/40 p-2 text-white disabled:opacity-50" aria-label={ar ? 'حفظ السعر' : 'Save price'}><Save className="h-4 w-4"/></button>
                </>
              ) : (
                <button type="button" onClick={() => { setEditing(listing.id); setEditPrice((listing.price_minor / 100).toFixed(2)); }} disabled={busy || listing.status === 'REMOVED'} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-xs text-white disabled:opacity-40">
                  <Tag className="h-3.5 w-3.5"/>{ar ? 'تعديل السعر' : 'Edit price'}
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
