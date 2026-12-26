import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import {
  adminStats, revenueData, pendingItems, recentOrders, activityFeed,
} from '@/lib/mock-admin-data';
import { StatCard } from '@/components/admin/stat-card';

export default async function AdminOverviewPage() {
  const t = await getTranslations('admin');
  const maxRevenue = Math.max(...revenueData.map((d) => d.value));

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {adminStats.map((s, i) => (
          <StatCard
            key={s.key}
            label={t(`stats.${s.key}`)}
            value={s.value}
            change={s.change}
            positive={s.positive}
            delay={i * 80}
          />
        ))}
      </div>

      {/* Revenue chart + Pending */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-xl p-6">
          <div className="mb-6">
            <h2 className="font-display font-bold text-white text-lg">
              {t('revenueChart.title')}
            </h2>
            <p className="text-vortex-muted text-xs mt-1">
              {t('revenueChart.subtitle')}
            </p>
          </div>
          <div className="flex items-end justify-between gap-2 h-48">
            {revenueData.map((d, i) => {
              const h = (d.value / maxRevenue) * 100;
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex items-end h-full">
                    <div
                      className="w-full bg-vortex-red hover:bg-vortex-red-hover rounded-t transition-all duration-500 animate-fade-up"
                      style={{
                        height: `${h}%`,
                        animationDelay: `${i * 100}ms`,
                      }}
                    />
                  </div>
                  <span className="tech-label text-vortex-muted">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <h2 className="font-display font-bold text-white text-lg mb-4">
            {t('pending.title')}
          </h2>
          <div className="space-y-2">
            {pendingItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="flex items-center justify-between p-3 rounded-lg bg-vortex-black-3/50 hover:bg-vortex-black-3 border border-white/[0.06] hover:border-vortex-red/30 transition-all group"
              >
                <span className="text-sm text-white">
                  {t(`pending.${item.key}`)}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-display font-black text-vortex-yellow text-lg">
                    {item.count}
                  </span>
                  <ArrowRight className="h-4 w-4 text-vortex-muted group-hover:text-white transition-colors rtl:rotate-180" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders + Activity */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-white text-lg">
              {t('recentOrders.title')}
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-vortex-muted hover:text-white transition-colors inline-flex items-center gap-1"
            >
              {t('recentOrders.viewAll')}
              <ArrowRight className="h-3 w-3 rtl:rotate-180" />
            </Link>
          </div>
          <div className="overflow-x-auto -mx-2">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-start text-xs font-medium text-vortex-muted pb-2 px-2">{t('table.order')}</th>
                  <th className="text-start text-xs font-medium text-vortex-muted pb-2 px-2">{t('table.buyer')}</th>
                  <th className="text-start text-xs font-medium text-vortex-muted pb-2 px-2">{t('table.seller')}</th>
                  <th className="text-start text-xs font-medium text-vortex-muted pb-2 px-2">{t('table.amount')}</th>
                  <th className="text-start text-xs font-medium text-vortex-muted pb-2 px-2">{t('table.status')}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3 px-2 text-sm text-white font-mono">{order.id}</td>
                    <td className="py-3 px-2 text-sm text-white">{order.buyer}</td>
                    <td className="py-3 px-2 text-sm text-vortex-muted">{order.seller}</td>
                    <td className="py-3 px-2 text-sm text-vortex-yellow font-semibold">
                      EGP {order.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-2">
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        order.status === 'completed' ? 'bg-vortex-red/15 text-white' :
                        order.status === 'processing' ? 'bg-white/10 text-white' :
                        'bg-vortex-black-4 text-vortex-muted'
                      }`}>
                        {t(`status.${order.status}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <h2 className="font-display font-bold text-white text-lg mb-4">
            {t('activity.title')}
          </h2>
          <ul className="space-y-4">
            {activityFeed.map((item) => (
              <li key={item.id} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-vortex-red shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-white leading-snug">{item.text}</p>
                  <p className="text-xs text-vortex-muted mt-0.5">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
