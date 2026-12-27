import { getTranslations } from 'next-intl/server';

const sections = ['users','sellers','seller-applications','products','categories','games','coupons','orders','payments','refunds','disputes','commissions','payouts','kyc','support','audit-logs','reports','settings'];
export default async function AdminSectionPage({params}:{params:Promise<{locale:string;section?:string[]}>}) {
  const {section=[]}=await params;
  const key=section[0] ?? '';
  const valid=sections.includes(key);
  const t=await getTranslations('admin.nav');
  const title=valid?t(key==='seller-applications'?'applications':key==='audit-logs'?'audit':key):'Admin section';
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="tech-label text-vortex-red mb-2">ADMIN / {key.toUpperCase()}</p><h2 className="text-2xl font-display font-black text-white">{title}</h2><p className="mt-2 text-sm text-vortex-muted">Management workspace preview. Live actions are disabled.</p></div><span className="rounded border border-vortex-red/30 bg-vortex-red/10 px-3 py-1.5 text-xs text-vortex-red">DEMO DATA</span></div>
    <div className="grid sm:grid-cols-3 gap-4">{['Total records','Pending review','Updated today'].map((x,i)=><div key={x} className="glass rounded-xl p-5"><p className="text-xs text-vortex-muted">{x}</p><p className="mt-3 font-display text-2xl font-black text-white">{['—','—','—'][i]}</p></div>)}</div>
    <div className="glass rounded-xl p-5"><div className="flex justify-between items-center mb-5"><h3 className="font-semibold text-white">Records</h3><span className="text-xs text-vortex-muted">No live database connected</span></div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-white/10 text-start text-vortex-muted"><th className="py-3 text-start">Reference</th><th className="py-3 text-start">Name</th><th className="py-3 text-start">Status</th><th className="py-3 text-start">Updated</th></tr></thead><tbody><tr><td colSpan={4} className="py-10 text-center text-vortex-muted">No records available in preview mode.</td></tr></tbody></table></div></div>
    <p className="text-xs text-vortex-muted">Production admin operations require role verification, audited server actions and a separately tested database environment.</p>
  </div>;
}
