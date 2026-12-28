import { getLocale, getTranslations } from 'next-intl/server';
import { Search, ArrowRight, ShieldCheck, Zap, Gamepad2, ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export async function Hero() {
  const locale = await getLocale();
  const t = await getTranslations('home');
  const tc = await getTranslations('common');

  return (
    <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#080d16]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 w-[42%] border-s border-cyan-300/10 bg-[#0d1724]" />
      <div aria-hidden="true" className="pointer-events-none absolute end-[12%] top-12 h-56 w-56 rounded-full border border-violet-300/15" />
      <div aria-hidden="true" className="pointer-events-none absolute end-[17%] top-20 h-40 w-40 rounded-full border border-lime-300/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-cyan-300/20 bg-[#102330] px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-lime-300" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-cyan-100">{t('heroBadge')}</span>
          </div>

          <h1 className="mb-6 max-w-3xl font-display text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl">
            {t('heroTitle')}
          </h1>
          <p className="mb-8 max-w-xl text-base leading-8 text-[#a7b7c9] md:text-lg">{t('heroSubtitle')}</p>

          <form action={`/${locale}/search`} method="get" className="mb-5 flex max-w-xl flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1 rounded-xl border border-white/10 bg-[#111c2a]">
              <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-200/70" />
              <input
                type="search"
                name="q"
                placeholder={t('heroSearchPlaceholder')}
                aria-label={t('heroSearchPlaceholder')}
                className="h-12 w-full rounded-xl bg-transparent ps-11 pe-4 text-sm text-white outline-none placeholder:text-[#8295aa] focus:ring-1 focus:ring-cyan-300/50"
              />
            </div>
            <button type="submit" className="h-12 rounded-xl border border-cyan-300/30 bg-cyan-300 px-7 text-sm font-extrabold text-[#07111b] transition-colors hover:bg-lime-300">
              {tc('search')}
            </button>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/marketplace" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-cyan-300/30 bg-cyan-300 px-6 text-sm font-extrabold text-[#07111b] transition-colors hover:bg-lime-300">
              {t('browseMarketplace')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href="/become-seller" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#111c2a] px-6 text-sm font-semibold text-white transition-colors hover:border-violet-300/40 hover:text-violet-100">
              {t('becomeSeller')} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/10 bg-[#101a28] p-5 sm:p-6">
            <div className="mb-7 flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-cyan-200">{t('heroCardEyebrow')}</span>
                <h2 className="mt-2 font-display text-xl font-bold text-white">{t('heroCardTitle')}</h2>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-300/25 bg-[#24213b] text-violet-100">
                <Gamepad2 className="h-5 w-5" />
              </span>
            </div>

            <div className="relative mb-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0a111c]">
              <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#122638]">
                <span className="brand-wordmark text-4xl font-black tracking-[0.14em] text-cyan-100 md:text-5xl">VORTEX</span>
              </div>
              <div className="absolute inset-x-4 bottom-4">
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-lime-200">{t('heroDiscoverGames')}</span>
                <p className="mt-1 font-display text-lg font-black text-white">{t('heroCardTagline')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-cyan-300/15 bg-[#112430] p-3">
                <ShieldCheck className="mb-2 h-5 w-5 text-cyan-200" />
                <p className="text-xs font-bold text-white">{t('heroTrustTitle')}</p>
                <p className="mt-1 text-[11px] leading-5 text-[#9aafc2]">{t('heroTrustDescription')}</p>
              </div>
              <div className="rounded-xl border border-violet-300/15 bg-[#201e35] p-3">
                <Zap className="mb-2 h-5 w-5 text-violet-200" />
                <p className="text-xs font-bold text-white">{t('heroBuiltTitle')}</p>
                <p className="mt-1 text-[11px] leading-5 text-[#b2aeca]">{t('heroBuiltDescription')}</p>
              </div>
            </div>

            <Link href="/games" className="mt-4 inline-flex w-full items-center justify-between rounded-xl border border-lime-300/20 bg-[#17241e] px-4 py-3 text-sm font-semibold text-lime-100 transition-colors hover:border-lime-300/45">
              {t('heroExploreGames')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
