'use client';

import { useState } from 'react';
import { FileText, ExternalLink } from 'lucide-react';

export function PaymentReceiptAccess({ submissionId, locale }: { submissionId: string; locale: 'ar' | 'en' }) {
  const ar = locale === 'ar';
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function reveal() {
    setBusy(true);
    setError('');
    setUrl('');
    try {
      const response = await fetch('/api/admin/operations/payments/' + submissionId + '/receipt', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (ar ? 'تعذر فتح الإيصال.' : 'Unable to open receipt.'));
      setUrl(result.data.signedUrl as string);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'تعذر فتح الإيصال.' : 'Unable to open receipt.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={busy} onClick={() => void reveal()} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
        <FileText className="h-3.5 w-3.5" />
        {busy ? (ar ? 'جارٍ إنشاء الرابط…' : 'Creating link…') : (ar ? 'عرض الإيصال' : 'View receipt')}
      </button>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-vortex-red/30 px-3 py-2 text-xs font-semibold text-red-200"><ExternalLink className="h-3.5 w-3.5" />{ar ? 'فتح الرابط (60 ثانية)' : 'Open link (60 sec)'}</a>}
      {error && <p role="alert" className="w-full text-xs text-red-200">{error}</p>}
    </div>
  );
}
