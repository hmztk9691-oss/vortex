import { getTranslations } from 'next-intl/server';
import { Search, ArrowRight, ShieldCheck, Zap, Gamepad2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export async function Hero() {
  const t = await getTranslations('home');
  const tc = await getTranslations('common');

  return (
    <section className="relative isolate overflow-hidden border-b border-white/[0.07] bg-vortex-black">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dots opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-28 top-8 h-72 w-72 rounded-full border border-vortex-red/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-16 top-20 h-48 w-48 rounded-full border border-vortex-yellow/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-vortex-yellow/25 bg-vortex-yellow/[0.07] px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-vortex-yellow" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-vortex-yellow">
              {t('heroBadge')}
            </span>
          </div>

          <h1 className="mb-6 max-w-3xl font-display text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl">
            {t('heroTitle')}
          </h1>
          <p className="mb-8 max-w-xl text-base leading-8 text-vortex-muted md:text-lg">
            {t('heroSubtitle')}
          </p>

          <form action="/search" method="get" className="mb-5 flex max-w-xl flex-col gap-2 sm:flex-row">
            <div className="glass relative min-w-0 flex-1 rounded-xl">
              <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vortex-muted" />
              <input
                type="search"
                name="q"
                placeholder={t('heroSearchPlaceholder')}
                aria-label={t('heroSearchPlaceholder')}
                className="h-12 w-full rounded-xl bg-transparent ps-11 pe-4 text-sm text-white outline-none placeholder:text-vortex-muted focus:ring-1 focus:ring-vortex-yellow/60"
              />
            </div>
            <button type="submit" className="h-12 rounded-xl border border-vortex-yellow bg-vortex-yellow px-7 text-sm font-extrabold text-vortex-black transition-colors hover:bg-[#FFE04A]">
              {tc('search')}
            </button>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/marketplace" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-vortex-yellow bg-vortex-yellow px-6 text-sm font-extrabold text-vortex-black transition-colors hover:bg-[#FFE04A]">
              {t('browseMarketplace')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href="/become-seller" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-6 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.06]">
              {t('becomeSeller')}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-vortex-black-2 p-5 sm:p-6">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <span className="tech-label text-vortex-yellow">{t("heroCardEyebrow")}</span>
                <h2 className="mt-2 font-display text-xl font-bold text-white">{t("heroCardTitle")}</h2>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-vortex-yellow/25 bg-vortex-yellow/10 text-vortex-yellow">
                <Gamepad2 className="h-5 w-5" />
              </span>
            </div>

            <div className="relative mb-5 overflow-hidden rounded-xl border border-white/10 bg-vortex-black-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg"
                alt="Counter-Strike 2 game artwork"
                className="aspect-[16/8] w-full object-cover"
                loading="eager"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4">
                <span className="text-[10px] font-bold tracking-[0.2em] text-vortex-yellow">{t("heroDiscoverGames")}</span>
                <p className="mt-1 font-display text-lg font-black text-white">{t("heroCardTagline")}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                <ShieldCheck className="mb-2 h-5 w-5 text-vortex-yellow" />
                <p className="text-xs font-bold text-white">{t("heroTrustTitle")}</p>
                <p className="mt-1 text-[11px] leading-5 text-vortex-muted">{t("heroTrustDescription")}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                <Zap className="mb-2 h-5 w-5 text-vortex-yellow" />
                <p className="text-xs font-bold text-white">{t("heroBuiltTitle")}</p>
                <p className="mt-1 text-[11px] leading-5 text-vortex-muted">{t("heroBuiltDescription")}</p>
              </div>
            </div>

            <Link href="/games" className="mt-4 inline-flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:border-vortex-yellow/40 hover:text-vortex-yellow">
              {t("heroExploreGames")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
