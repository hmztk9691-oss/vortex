import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { footerNav } from '@/config/nav';
import { siteConfig } from '@/config/site';

export async function Footer() {
  const t = await getTranslations('footer');
  const locale = await getLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.06] bg-vortex-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8">
          <div className="col-span-2 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <span className="h-6 w-1.5 bg-vortex-red" />
              <span className="brand-wordmark text-xl text-white">
                VORTEX
              </span>
            </Link>
            <p className="text-sm text-vortex-muted max-w-xs leading-relaxed">
              {t('tagline')}
            </p>
          </div>

          {footerNav.map((group) => (
            <div key={group.titleKey} className="md:col-span-2">
              <h3 className="text-white font-semibold text-sm mb-4">
                {t(group.titleKey as 'marketplace' | 'company' | 'legal')}
              </h3>
              <ul className="space-y-2.5">
                {group.items.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="text-sm text-vortex-muted hover:text-white transition-colors"
                    >
                      {t(
                        item.key as
                          | 'games'
                          | 'categories'
                          | 'offers'
                          | 'becomeSeller'
                          | 'about'
                          | 'contact'
                          | 'terms'
                          | 'privacy'
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="md:col-span-2">
            <h3 className="text-white font-semibold text-sm mb-4">
              {t('contact')}
            </h3>
            <ul className="space-y-3 text-sm text-vortex-muted">
              <li><a href={'mailto:' + siteConfig.contact.email} className="break-all transition-colors hover:text-white">{siteConfig.contact.email}</a></li>
              <li><a href={'tel:' + siteConfig.contact.phone} className="transition-colors hover:text-white">{locale === 'ar' ? 'اتصالات كاش' : 'Etisalat Cash'} · {siteConfig.contact.phone}</a></li>
              <li><a href={siteConfig.contact.instapayUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-white">InstaPay</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row justify-between gap-3">
          <p className="text-xs text-vortex-muted">
            {t('copyright', { year })}
          </p>
          <div className="flex items-center gap-3 text-xs text-vortex-muted">
            <span>{locale === 'ar' ? 'جنيه مصري' : siteConfig.currency.code}</span>
            <span className="h-3 w-px bg-white/10" />
            <span className="tech-label">v0.1</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
