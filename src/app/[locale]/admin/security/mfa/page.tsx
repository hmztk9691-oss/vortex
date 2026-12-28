'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { ShieldCheck, Shield, RefreshCw } from 'lucide-react';

type Factor = { id: string; status: 'verified' | 'unverified'; friendlyName: string | null };
type Status = { factors: Factor[]; currentLevel: string; nextLevel: string };
type ApiPayload = { error?: string; factorId?: string; qrCode?: string; secret?: string; challengeId?: string; verified?: boolean };

export default function AdminMfaPage() {
  const locale = useLocale();
  const ar = locale === 'ar';
  const [status, setStatus] = useState<Status | null>(null);
  const [factorId, setFactorId] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const copy = ar ? {
    title: 'تأمين حساب المدير',
    intro: 'اربط تطبيق مصادقة بحسابك ثم أكّد الرمز. لن يتم فرض MFA على لوحة الإدارة قبل اكتمال الاختبار.',
    status: 'حالة الحماية',
    level: 'مستوى الجلسة',
    enrolled: 'تطبيق المصادقة مرتبط',
    notEnrolled: 'لم يتم ربط تطبيق مصادقة بعد',
    enroll: 'إعداد تطبيق المصادقة',
    newSetup: 'إنشاء إعداد جديد',
    scan: 'امسح رمز QR باستخدام تطبيق مصادقة مثل Google Authenticator أو 1Password.',
    manual: 'مفتاح الإعداد اليدوي',
    challenge: 'إرسال طلب تحقق',
    code: 'رمز التحقق',
    verify: 'تأكيد الرمز',
    verified: 'تم تفعيل المصادقة متعددة العوامل لهذه الجلسة.',
    refresh: 'تحديث الحالة',
    loading: 'جارٍ التنفيذ...',
    aal1: 'AAL1 — كلمة المرور فقط',
    aal2: 'AAL2 — كلمة المرور + تطبيق المصادقة',
    pending: 'في انتظار التأكيد',
  } : {
    title: 'Administrator account security',
    intro: 'Connect an authenticator app and verify a code. MFA will not be enforced across the admin area until the flow is fully tested.',
    status: 'Protection status',
    level: 'Session assurance',
    enrolled: 'Authenticator factor connected',
    notEnrolled: 'No authenticator factor connected',
    enroll: 'Set up authenticator',
    newSetup: 'Start a new setup',
    scan: 'Scan this QR code with an authenticator app such as Google Authenticator or 1Password.',
    manual: 'Manual setup key',
    challenge: 'Request verification code',
    code: 'Verification code',
    verify: 'Verify code',
    verified: 'Multi-factor authentication is active for this session.',
    refresh: 'Refresh status',
    loading: 'Working...',
    aal1: 'AAL1 — password only',
    aal2: 'AAL2 — password + authenticator',
    pending: 'Awaiting confirmation',
  };

  const load = useCallback(async () => {
    setError('');
    const response = await fetch('/api/auth/mfa', { credentials: 'same-origin', cache: 'no-store' });
    const payload = await response.json().catch(() => ({})) as Status & ApiPayload;
    if (!response.ok) throw new Error(payload.error || 'Unable to load MFA status.');
    setStatus(payload);
    const active = payload.factors.find((factor) => factor.status === 'unverified') ?? payload.factors.find((factor) => factor.status === 'verified');
    if (active) setFactorId(active.id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/mfa', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({})) as Status & ApiPayload;
        if (!response.ok) throw new Error(payload.error || 'Unable to load MFA status.');
        if (!cancelled) {
          setStatus(payload);
          const active = payload.factors.find((factor) => factor.status === 'unverified') ?? payload.factors.find((factor) => factor.status === 'verified');
          if (active) setFactorId(active.id);
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to load MFA status.');
      });
    return () => { cancelled = true; };
  }, []);

  async function post(body: Record<string, string>) {
    const response = await fetch('/api/auth/mfa', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({})) as ApiPayload;
    if (!response.ok) throw new Error(payload.error || 'The request failed.');
    return payload;
  }

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try { await action(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'The request failed.'); }
    finally { setBusy(false); }
  }

  const verified = status?.factors.some((factor) => factor.status === 'verified') ?? false;

  return <div className="mx-auto max-w-3xl space-y-6">
    <header className="space-y-2">
      <p className="tech-label text-vortex-red">SECURITY / MFA</p>
      <h2 className="vortex-section-title text-2xl font-black text-white">{copy.title}</h2>
      <p className="text-sm leading-6 text-vortex-muted">{copy.intro}</p>
    </header>

    <section className="vortex-card space-y-4 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
          {verified ? <ShieldCheck className="h-5 w-5 text-emerald-400" /> : <Shield className="h-5 w-5 text-vortex-red" />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-white">{copy.status}</h3>
          <p className="mt-1 text-xs text-vortex-muted">{verified ? copy.enrolled : copy.notEnrolled}</p>
        </div>
        <button type="button" onClick={() => void run(load)} disabled={busy} className="rounded-lg border border-white/10 p-2 text-vortex-muted hover:text-white disabled:opacity-50" aria-label={copy.refresh}><RefreshCw className="h-4 w-4" /></button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm">
        <span className="text-vortex-muted">{copy.level}</span>
        <span className="font-semibold text-white">{status?.currentLevel === 'aal2' ? copy.aal2 : copy.aal1}</span>
      </div>
    </section>

    <section className="vortex-card space-y-5 p-5 sm:p-6">
      {!qrCode && !verified && <button type="button" disabled={busy} onClick={() => void run(async () => {
        const payload = await post({ action: 'enroll' });
        if (payload.factorId) setFactorId(payload.factorId);
        if (payload.qrCode) setQrCode(payload.qrCode);
        if (payload.secret) setSecret(payload.secret);
        setChallengeId('');
        setMessage(copy.pending);
        await load();
      })} className="vortex-button-primary w-full disabled:opacity-50">{busy ? copy.loading : (status?.factors.some((factor) => factor.status === 'unverified') ? copy.newSetup : copy.enroll)}</button>}

      {qrCode && <>
        <div><h3 className="font-semibold text-white">{copy.enroll}</h3><p className="mt-2 text-sm leading-6 text-vortex-muted">{copy.scan}</p></div>
        <div className="flex justify-center rounded-xl bg-white p-4"><img src={qrCode} alt="Authenticator enrollment QR code" className="h-52 w-52 object-contain" /></div>
        <div className="space-y-2"><p className="text-xs font-semibold text-vortex-muted">{copy.manual}</p><code dir="ltr" className="block break-all rounded-lg border border-white/10 bg-black/40 p-3 text-sm text-white">{secret}</code></div>
      </>}

      {(qrCode || verified) && <>
        <button type="button" disabled={busy || !factorId} onClick={() => void run(async () => {
          const payload = await post({ action: 'challenge', factorId });
          setChallengeId(payload.challengeId ?? '');
          setMessage(copy.pending);
        })} className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white hover:bg-white/[0.08] disabled:opacity-50">{busy ? copy.loading : copy.challenge}</button>
        {challengeId && <div className="space-y-3">
          <label htmlFor="mfa-code" className="block text-sm font-semibold text-white">{copy.code}</label>
          <input id="mfa-code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 8))} dir="ltr" className="min-h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-center text-lg tracking-[0.35em] text-white outline-none focus:border-vortex-red" />
          <button type="button" disabled={busy || code.length < 6} onClick={() => void run(async () => {
            await post({ action: 'verify', factorId, challengeId, code });
            setQrCode(''); setSecret(''); setChallengeId(''); setCode('');
            setMessage(copy.verified);
            await load();
          })} className="vortex-button-primary w-full disabled:opacity-50">{busy ? copy.loading : copy.verify}</button>
        </div>}
      </>}
      {message && <p role="status" className="text-sm text-emerald-300">{message}</p>}
      {error && <p role="alert" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 px-3 py-2 text-sm text-red-200">{error}</p>}
    </section>
  </div>;
}
