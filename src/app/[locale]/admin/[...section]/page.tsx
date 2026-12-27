import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import {
  CreditCard, Wallet, ReceiptText, ShieldCheck, ClipboardCheck,
  Clock3, AlertTriangle, ArrowUpRight, Users, Package, FileSearch
} from 'lucide-react';

const sections = ['users','sellers','seller-applications','products','categories','games','coupons','orders','payments','refunds','disputes','commissions','payouts','kyc','support','audit-logs','reports','settings'];
const labels: Record<string,string> = {
  users:'Users',sellers:'Sellers','seller-applications':'Seller applications',products:'Products',
  categories:'Categories',games:'Games',coupons:'Coupons',orders:'Orders',payments:'Payment review',
  refunds:'Refunds',disputes:'Disputes',commissions:'Commission rules',payouts:'Seller payouts',
  kyc:'Seller verification',support:'Support', 'audit-logs':'Audit log',reports:'Reports',settings:'Settings'
};
const descriptions: Record<string,string> = {
  users:'Review account records, roles and account status. Role changes require privileged audited actions.',
  sellers:'Review seller accounts, store status and marketplace eligibility.',
  'seller-applications':'Process seller applications with documented review decisions.',
  products:'Moderate submitted listings and publication status.',
  categories:'Organize marketplace taxonomy and category visibility.',
  games:'Manage the game catalogue and its marketplace relationships.',
  coupons:'Configure promotional rules with explicit validity and usage limits.',
  orders:'Trace order ownership, assigned seller and fulfilment events.',
  payments:'Verify buyer-submitted external transfers against the operator account.',
  refunds:'Review refund requests and record approved financial adjustments.',
  disputes:'Investigate buyer-seller disputes with an auditable case history.',
  commissions:'Manage future commission rules without recalculating historical order snapshots.',
  payouts:'Prepare and reconcile manual seller payouts with order-level allocations.',
  kyc:'Review seller verification documents with restricted access.',
  support:'Manage support conversations and escalation status.',
  'audit-logs':'Inspect privileged actions and sensitive state transitions.',
  reports:'Review reconciled marketplace and financial reporting.',
  settings:'Manage marketplace configuration and payment destination settings.'
};
function Metric({label,detail}:{label:string;detail:string}) {
  return <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4"><p className="text-xs text-vortex-muted">{label}</p><p className="mt-3 font-display text-2xl font-black text-white">—</p><p className="mt-2 text-[11px] leading-4 text-vortex-muted">{detail}</p></div>;
}
function EmptyState({title,description}:{title:string;description:string}) {
  return <div className="rounded-xl border border-white/[0.08] bg-white/[0.015] px-5 py-10 text-center"><FileSearch className="mx-auto h-6 w-6 text-vortex-muted"/><h3 className="mt-3 text-sm font-semibold text-white">{title}</h3><p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-vortex-muted">{description}</p></div>;
}
function TableShell({title,columns,empty}:{title:string;columns:string[];empty:string}) {
  return <section className="rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-white">{title}</h3><span className="text-xs text-vortex-muted">Live records not connected</span></div><div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead><tr className="border-b border-white/10 text-start text-xs text-vortex-muted">{columns.map(column=><th key={column} className="px-3 py-3 text-start font-medium">{column}</th>)}</tr></thead><tbody><tr><td colSpan={columns.length} className="px-3 py-10 text-center text-xs text-vortex-muted">{empty}</td></tr></tbody></table></div></section>;
}

export default async function AdminSectionPage({params}:{params:Promise<{locale:string;section?:string[]}>}) {
  const {section=[]}=await params;
  const key=section[0] ?? '';
  const valid=sections.includes(key);
  const t=await getTranslations('admin.nav');
  const title=valid ? (labels[key] ?? t(key==='seller-applications'?'applications':key==='audit-logs'?'audit':key)) : 'Admin section';
  const description=descriptions[key] ?? 'A structured administration workspace prepared for audited, role-protected operations.';
  const isPayments=key==='payments';
  const isPayouts=key==='payouts';
  const isOrders=key==='orders';
  const isCommissions=key==='commissions';
  const isDisputes=key==='disputes';
  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="tech-label mb-2 text-vortex-red">ADMIN / {key.toUpperCase()}</p><h2 className="font-display text-2xl font-black text-white">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-vortex-muted">{description}</p></div><span className="rounded border border-vortex-red/30 bg-vortex-red/10 px-3 py-1.5 text-xs text-vortex-red">PREVIEW ONLY</span></header>
    <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto pb-2">{sections.map(sectionKey=><Link key={sectionKey} href={`/admin/${sectionKey}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs ${key===sectionKey?'border-vortex-red/50 bg-vortex-red/10 text-white':'border-white/10 text-vortex-muted'}`}>{labels[sectionKey]}</Link>)}</nav>

    {isPayments ? <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Awaiting transfer" detail="Buyer checkout created"/><Metric label="Submitted references" detail="Awaiting operator review"/><Metric label="Under review" detail="Not yet confirmed"/><Metric label="Verified transfers" detail="Matched against account records"/></div>
      <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><div className="flex items-start gap-3"><CreditCard className="mt-0.5 h-5 w-5 text-vortex-red"/><div><h3 className="font-semibold text-white">Manual transfer verification</h3><p className="mt-1 text-sm leading-6 text-vortex-muted">Compare the submitted reference, claimed amount and timestamp with the actual incoming transfer in the operator account. A receipt image alone is not proof of settlement.</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Buyer submission</p><p className="mt-2 text-sm text-white">Reference and optional receipt</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Operator verification</p><p className="mt-2 text-sm text-white">Authorized staff only</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">Order transition</p><p className="mt-2 text-sm text-white">Only after verified funds</p></div></div></section>
      <TableShell title="Payment submissions queue" columns={['Order reference','Buyer','Claimed amount','Transfer reference','Status','Submitted']} empty="No payment submissions are connected in preview mode."/>
    </> : null}

    {isPayouts ? <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Seller payable" detail="Reconciled and outstanding"/><Metric label="Payouts in preparation" detail="Not yet transferred"/><Metric label="Partially paid" detail="Remaining balance retained"/><Metric label="Completed payouts" detail="Transfer reference recorded"/></div>
      <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><div className="flex items-start gap-3"><Wallet className="mt-0.5 h-5 w-5 text-vortex-red"/><div><h3 className="font-semibold text-white">Batch and partial payout workflow</h3><p className="mt-1 text-sm leading-6 text-vortex-muted">A single payout can allocate funds to multiple seller order balances. One order balance can also be settled across multiple payouts. Every allocation must remain within the reconciled outstanding amount.</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">1. Select seller</p><p className="mt-2 text-sm text-white">Review eligible payable orders</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">2. Allocate amount</p><p className="mt-2 text-sm text-white">Prevent over-allocation</p></div><div className="rounded-lg border border-white/10 p-4"><p className="text-xs text-vortex-muted">3. Record transfer</p><p className="mt-2 text-sm text-white">Reference, evidence and actor</p></div></div></section>
      <TableShell title="Seller payable balances" columns={['Seller','Reconciled payable','Already paid','Outstanding','Last payout']} empty="No seller balances are connected. Financial amounts will remain blank until ledger reconciliation is implemented."/>
      <TableShell title="Payout allocation history" columns={['Payout reference','Seller','Order reference','Allocated amount','Transfer reference','Status']} empty="No payout allocations are available in preview mode."/>
    </> : null}

    {isOrders ? <>
      <div className="grid gap-3 sm:grid-cols-3"><Metric label="Awaiting payment" detail="Not verified"/><Metric label="In fulfilment" detail="Seller assigned and working"/><Metric label="Disputed" detail="Requires case review"/></div>
      <TableShell title="Order operations" columns={['Order reference','Buyer','Assigned seller','Payment state','Fulfilment state','Updated']} empty="Order records will appear after the order API and authorization policies are connected."/>
      <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><h3 className="font-semibold text-white">Order event timeline</h3><p className="mt-2 text-sm leading-6 text-vortex-muted">Each order item must retain the seller assignment, accepting actor, work-start actor, completion actor and timestamps. Buyer confirmation and dispute events are also audited.</p></section>
    </> : null}

    {isCommissions ? <>
      <div className="grid gap-3 sm:grid-cols-3"><Metric label="Active future rules" detail="Applied to new orders only"/><Metric label="Historical snapshots" detail="Immutable per order item"/><Metric label="Pending review" detail="Awaiting authorized approval"/></div>
      <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5"><div className="flex items-start gap-3"><ReceiptText className="mt-0.5 h-5 w-5 text-vortex-red"/><div><h3 className="font-semibold text-white">Commission calculation policy</h3><p className="mt-1 text-sm leading-6 text-vortex-muted">The commission rate and calculated amount are snapshotted when an order item is created. Updating a future rate must never recalculate historical orders. Store EGP values as integer piastres.</p></div></div></section>
      <TableShell title="Commission rules" columns={['Rule','Scope','Rate','Effective from','Status','Updated by']} empty="No commission rules are connected."/>
    </> : null}

    {isDisputes ? <>
      <div className="grid gap-3 sm:grid-cols-3"><Metric label="Open cases" detail="Awaiting investigation"/><Metric label="Awaiting response" detail="Buyer or seller action"/><Metric label="Resolved" detail="Decision and evidence retained"/></div>
      <TableShell title="Dispute queue" columns={['Case reference','Order','Opened by','Reason','Status','Last activity']} empty="No dispute cases are connected in preview mode."/>
    </> : null}

    {!isPayments && !isPayouts && !isOrders && !isCommissions && !isDisputes ? <>
      <div className="grid gap-3 sm:grid-cols-3"><Metric label="Total records" detail="Loaded from authorized data source"/><Metric label="Pending review" detail="Requires staff attention"/><Metric label="Recently updated" detail="Audit-backed activity"/></div>
      <TableShell title={`${title} records`} columns={['Reference','Record','Owner','Status','Updated']} empty={`No ${title.toLowerCase()} records are available in preview mode.`}/>
    </> : null}

    <div className="flex items-start gap-3 rounded-lg border border-white/[0.08] p-4"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vortex-red"/><p className="text-xs leading-5 text-vortex-muted">Production admin operations require server-side role verification, immutable audit events, idempotent state transitions and a separately tested database environment. All controls on this preview are read-only.</p></div>
  </div>;
}
