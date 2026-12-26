import { getTranslations } from 'next-intl/server';
import { Search, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export async function Hero() {
  const t = await getTranslations('home');
  const tc = await getTranslations('common');

  return (
    <section className="relative overflow-hidden bg-vortex-black bg-grid-dots border-b border-white/[0.06]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 mb-6">
              <span className="h-1.5 w-1.5 bg-vortex-red rounded-full" />
              <span className="text-vortex-muted text-xs font-medium tracking-wide">
                {t('heroBadge')}
              </span>
            </div>

            <h1 className="font-display font-black text-white text-4xl sm:text-5xl md:text-6xl leading-[1.05] mb-5">
              {t('heroTitle')}
            </h1>

            <p className="text-base md:text-lg text-vortex-muted max-w-xl mb-8 leading-relaxed">
              {t('heroSubtitle')}
            </p>

            <form
              action="/search"
              method="get"
              className="flex flex-col sm:flex-row gap-2 mb-6 max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-vortex-muted pointer-events-none" />
                <input
                  type="text"
                  name="q"
                  placeholder={t('heroSearchPlaceholder')}
                  className="w-full h-12 ps-11 pe-3 glass rounded-lg outline-none focus:border-vortex-red text-sm text-white placeholder:text-vortex-muted transition-colors"
                />
              </div>
              <button
                type="submit"
                className="h-12 px-6 bg-vortex-red hover:bg-vortex-red-hover text-white text-sm font-bold rounded-lg transition-colors"
              >
                {tc('search')}
              </button>
            </form>

            <div className="flex flex-col sm:flex-row gap-3 mb-10">
              <Link
                href="/marketplace"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-vortex-red hover:bg-vortex-red-hover text-white text-sm font-bold rounded-lg transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                {t('browseMarketplace')}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 border border-white/20 hover:border-white text-white text-sm font-bold rounded-lg transition-colors"
              >
                {t('becomeSeller')}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                { value: '10K+', label: t('stats.products') },
                { value: '5K+', label: t('stats.sellers') },
                { value: '50K+', label: t('stats.transactions') },
                { value: '4.9', label: t('stats.rating') },
              ].map((s, i) => (
                <div key={i}>
                  <div className="font-display font-black text-2xl text-white">
                    {s.value}
                  </div>
                  <div className="text-xs text-vortex-muted mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <div className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="px-2 py-0.5 bg-vortex-red text-white text-[10px] font-bold tracking-wider rounded">
                  HOT
                </span>
                <span className="tech-label text-vortex-muted">CS2</span>
              </div>

              <div className="relative aspect-[16/9] rounded-lg overflow-hidden mb-4 bg-vortex-black-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg"
                  alt="Counter-Strike 2"
                  className="w-full h-full object-cover"
                  decoding="async"
                />
              </div>

              <h3 className="font-semibold text-white text-base mb-3">
                CS2 Prime Account
              </h3>

              <div className="flex items-end justify-between mb-4">
                <div>
                  <div className="text-vortex-muted text-xs line-through">
                    EGP 500
                  </div>
                  <div className="font-display font-black text-vortex-yellow text-2xl">
                    EGP 450
                  </div>
                </div>
                <div className="text-xs text-vortex-muted flex items-center gap-1">
                  <span className="text-vortex-yellow">★</span>
                  <span>4.9</span>
                </div>
              </div>

              <button className="w-full h-10 bg-vortex-red hover:bg-vortex-red-hover text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors">
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
