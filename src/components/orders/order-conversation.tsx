'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { MessageSquare, RefreshCw, Send, ShieldCheck } from 'lucide-react';

type Message = {
  id: string;
  order_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export function OrderConversation({ orderId, userId, locale }: {
  orderId: string;
  userId: string;
  locale: string;
}) {
  const ar = locale === 'ar';
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    setError('');
    try {
      const response = await fetch(`/api/orders/${orderId}/messages?limit=50`, {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load messages.');
      setMessages(Array.isArray(result.data) ? result.data : []);
    } catch {
      setError(ar ? 'تعذر تحميل المحادثة. حاول مرة أخرى.' : 'Could not load the conversation. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [ar, orderId]);

  useEffect(() => { void loadMessages(); }, [loadMessages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = body.trim();
    if (!value || sending || value.length > 4000) return;
    setSending(true);
    setError('');
    try {
      const response = await fetch(`/api/orders/${orderId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ body: value }),
      });
      const result = await response.json();
      if (!response.ok || !result.data) throw new Error(result.error || 'Unable to send message.');
      setMessages((current) => [...current, result.data as Message]);
      setBody('');
    } catch {
      setError(ar ? 'لم يتم إرسال الرسالة. تحقق من اتصالك وحاول مجدداً.' : 'Message was not sent. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="vortex-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-vortex-red/30 bg-vortex-red/10"><MessageSquare className="h-5 w-5 text-vortex-red" /></span>
          <div>
            <h2 className="font-semibold text-white">{ar ? 'محادثة الطلب' : 'Order conversation'}</h2>
            <p className="mt-1 text-xs text-vortex-muted">{ar ? 'تواصل مباشر بين طرفي الطلب' : 'Private chat between the order participants'}</p>
          </div>
        </div>
        <button type="button" onClick={() => { setLoading(true); void loadMessages(); }} disabled={loading} aria-label={ar ? 'تحديث المحادثة' : 'Refresh conversation'} className="rounded-lg border border-white/10 p-2 text-vortex-muted transition hover:border-vortex-red/40 hover:text-white disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="max-h-[480px] min-h-48 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {loading ? (
          <p className="py-12 text-center text-sm text-vortex-muted">{ar ? 'جارٍ تحميل الرسائل...' : 'Loading messages...'}</p>
        ) : messages.length === 0 ? (
          <div className="py-10 text-center">
            <MessageSquare className="mx-auto h-7 w-7 text-vortex-red/70" />
            <p className="mt-3 text-sm font-medium text-white">{ar ? 'لا توجد رسائل بعد' : 'No messages yet'}</p>
            <p className="mt-1 text-xs text-vortex-muted">{ar ? 'ابدأ المحادثة بخصوص هذا الطلب.' : 'Start the conversation about this order.'}</p>
          </div>
        ) : messages.map((message) => {
          const own = message.sender_id === userId;
          return (
            <div key={message.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
              <article className={`max-w-[88%] rounded-2xl border px-4 py-3 sm:max-w-[75%] ${own ? 'border-vortex-red/30 bg-vortex-red/[0.10]' : 'border-white/10 bg-white/[0.035]'}`}>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-white">{message.body}</p>
                <time className="mt-2 block text-end text-[10px] text-vortex-muted" dateTime={message.created_at}>
                  {new Date(message.created_at).toLocaleString(ar ? 'ar-EG' : 'en-EG', { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
              </article>
            </div>
          );
        })}
      </div>

      {error && <p role="alert" className="mx-4 mb-3 rounded-lg border border-vortex-red/30 bg-vortex-red/10 p-3 text-xs text-vortex-muted sm:mx-5">{error}</p>}

      <form onSubmit={sendMessage} className="border-t border-white/[0.08] p-3 sm:p-4">
        <label htmlFor="order-message" className="sr-only">{ar ? 'اكتب رسالة' : 'Write a message'}</label>
        <div className="flex items-end gap-2">
          <textarea
            id="order-message"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={4000}
            rows={2}
            placeholder={ar ? 'اكتب رسالتك...' : 'Write your message...'}
            className="min-h-12 max-h-32 flex-1 resize-y rounded-xl border border-white/10 bg-black/30 px-3 py-3 text-sm text-white outline-none placeholder:text-vortex-muted focus:border-vortex-red/50"
          />
          <button type="submit" disabled={!body.trim() || sending} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-vortex-red/40 bg-vortex-red/15 text-white transition hover:bg-vortex-red/25 disabled:cursor-not-allowed disabled:opacity-40" aria-label={ar ? 'إرسال الرسالة' : 'Send message'}>
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-vortex-muted"><ShieldCheck className="h-3 w-3 text-vortex-red" />{ar ? 'المحادثة متاحة لطرفي الطلب فقط.' : 'Only the order participants can access this conversation.'}</p>
      </form>
    </section>
  );
}
