'use client';

import { useState, type FormEvent } from 'react';
import { useLocale } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

type ApiError = { error?: string };

export function SignInForm() {
  const locale = useLocale();
  const router = useRouter();
  const isArabic = locale === 'ar';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const copy = isArabic
    ? {
        eyebrow: 'مساحة الأعضاء',
        title: 'مرحباً بعودتك',
        subtitle: 'سجّل دخولك للمتابعة إلى حسابك في VORTEX.',
        email: 'البريد الإلكتروني',
        emailPlaceholder: 'name@example.com',
        password: 'كلمة المرور',
        passwordPlaceholder: 'أدخل كلمة المرور',
        submit: 'تسجيل الدخول',
        loading: 'جارٍ تسجيل الدخول...',
        disabled: 'إنشاء الحسابات غير متاح حالياً.',
        invalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        unavailable: 'تسجيل الدخول غير متاح حالياً. حاول لاحقاً.',
        generic: 'تعذر تسجيل الدخول. حاول مرة أخرى.',
        required: 'أدخل البريد الإلكتروني وكلمة المرور.',
      }
    : {
        eyebrow: 'MEMBER ACCESS',
        title: 'Welcome back',
        subtitle: 'Sign in to continue to your VORTEX account.',
        email: 'Email address',
        emailPlaceholder: 'name@example.com',
        password: 'Password',
        passwordPlaceholder: 'Enter your password',
        submit: 'Sign in',
        loading: 'Signing in...',
        disabled: 'New account registration is currently unavailable.',
        invalid: 'Email or password is incorrect.',
        unavailable: 'Sign in is currently unavailable. Please try again later.',
        generic: 'Unable to sign in. Please try again.',
        required: 'Enter your email and password.',
      };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');

    if (!email.trim() || !password) {
      setError(copy.required);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch('/api/auth/sign-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json().catch(() => ({}))) as ApiError;
      if (!response.ok) {
        if (response.status === 401) setError(copy.invalid);
        else if (response.status === 503) setError(copy.unavailable);
        else if (response.status === 429) setError(isArabic ? 'محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.' : 'Too many attempts. Wait a moment and try again.');
        else setError(payload.error || copy.generic);
        return;
      }

      const meResponse = await fetch('/api/auth/me', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const me = await meResponse.json().catch(() => ({}));
      if (meResponse.ok && me.user?.role === 'admin') {
        router.replace('/admin/overview');
      } else {
        router.replace('/');
      }
      router.refresh();
    } catch {
      setError(copy.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 start-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-vortex-red/15 blur-3xl" />
        <div className="absolute inset-0 bg-grid-dots opacity-50" />
      </div>

      <section className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-6 inline-flex items-center gap-2">
            <span className="h-7 w-1.5 bg-vortex-red" />
            <span className="brand-wordmark text-2xl text-white">VORTEX</span>
          </div>
          <p className="tech-label mb-3 text-vortex-red">{copy.eyebrow}</p>
          <h1 className="text-3xl font-black tracking-tight text-white">{copy.title}</h1>
          <p className="mt-3 text-sm leading-6 text-vortex-muted">{copy.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="vortex-card space-y-5 p-6 sm:p-8" noValidate>
          <div className="space-y-2">
            <label htmlFor="vortex-email" className="block text-sm font-semibold text-white">{copy.email}</label>
            <div className="relative">
              <Mail aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vortex-muted" />
              <input
                id="vortex-email"
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                dir="ltr"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={copy.emailPlaceholder}
                disabled={busy}
                className="relative z-10 min-h-12 w-full rounded-xl border border-white/10 bg-black/40 ps-11 pe-4 text-left text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-vortex-red focus:ring-2 focus:ring-vortex-red/20 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="vortex-password" className="block text-sm font-semibold text-white">{copy.password}</label>
            <div className="relative">
              <LockKeyhole aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vortex-muted" />
              <input
                id="vortex-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={copy.passwordPlaceholder}
                disabled={busy}
                className="relative z-10 min-h-12 w-full rounded-xl border border-white/10 bg-black/40 ps-11 pe-12 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-vortex-red focus:ring-2 focus:ring-vortex-red/20 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? (isArabic ? 'إخفاء كلمة المرور' : 'Hide password') : (isArabic ? 'إظهار كلمة المرور' : 'Show password')}
                className="absolute end-2 top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-vortex-muted hover:bg-white/5 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" aria-live="polite" className="rounded-lg border border-vortex-red/30 bg-vortex-red/10 px-3 py-2.5 text-sm leading-6 text-red-200">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="vortex-button-primary w-full disabled:cursor-wait">
            {busy ? copy.loading : copy.submit}
          </button>
        </form>

        <div className="mt-6 space-y-3 text-center text-xs leading-6 text-vortex-muted">
          <p><Link href="/forgot-password" className="font-semibold text-vortex-red">{isArabic ? 'نسيت كلمة المرور؟' : 'Forgot password?'}</Link></p>
          <p>{isArabic ? 'ليس لديك حساب؟' : "Don't have an account?"} <Link href="/register" className="font-semibold text-vortex-red">{isArabic ? 'إنشاء حساب' : 'Create account'}</Link></p>
          <p>{copy.disabled}</p>
        </div>
      </section>
    </main>
  );
}
