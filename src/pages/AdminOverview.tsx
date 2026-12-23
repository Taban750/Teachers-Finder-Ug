import { useEffect, useState } from 'react';
import {
  Users, BadgeCheck, CreditCard, Video, Zap, ShieldCheck, Receipt, TrendingUp, AlertCircle, Server, CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/store';
import { StatSkeleton } from '../components/Skeletons';
import { fmtUGX } from '../lib/data';

export default function AdminOverview() {
  const { payments, auditLog, meetings } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setLoading(false), 600); return () => window.clearTimeout(t); }, []);

  const totalRevenue = payments.filter((p) => p.status === 'success').reduce((s, p) => s + p.amount, 0);
  const monthRevenue = payments.filter((p) => p.status === 'success' && p.date.startsWith('2026-10')).reduce((s, p) => s + p.amount, 0);
  const boostRevenue = payments.filter((p) => p.purpose.includes('boost') && p.status === 'success').reduce((s, p) => s + p.amount, 0);
  const unlockRevenue = payments.filter((p) => p.purpose.includes('unlock') && p.status === 'success').reduce((s, p) => s + p.amount, 0);
  const pendingApprovals = 17;
  const flaggedReviews = 3;
  const openReports = 2;

  const stats = [
    { icon: Users, label: 'Total users', value: '14,283', sub: '+312 this week', tone: 'text-pine-600 dark:text-pine-300' },
    { icon: BadgeCheck, label: 'Verified educators', value: '9,812', sub: '86.6% verification rate', tone: 'text-sky-600 dark:text-sky-400' },
    { icon: CreditCard, label: 'Revenue', value: fmtUGX(totalRevenue), sub: 'Successful demo payments', tone: 'text-emerald-600 dark:text-emerald-400' },
    { icon: Video, label: 'Recorded interviews', value: '1,247', sub: `${meetings.length} in your pipeline`, tone: 'text-violet-600 dark:text-violet-400' },
    { icon: Zap, label: 'Boost revenue', value: fmtUGX(boostRevenue), sub: 'Successful demo payments', tone: 'text-amber-deep dark:text-amber-glow' },
    { icon: Receipt, label: 'Unlock fees collected', value: fmtUGX(unlockRevenue), sub: 'permanent contact licenses', tone: 'text-emerald-600 dark:text-emerald-400' },
    { icon: AlertCircle, label: 'Pending verifications', value: String(pendingApprovals), sub: 'oldest: 9 hours — SLA 48h', tone: 'text-amber-deep dark:text-amber-glow' },
    { icon: ShieldCheck, label: 'Flagged / reported', value: String(flaggedReviews + openReports), sub: `${flaggedReviews} reviews · ${openReports} profiles`, tone: 'text-red-500 dark:text-red-400' },
  ];

  const revenueSeries = [4.2, 5.1, 4.6, 6.8, 7.4, 8.9, 9.7, 7.2, 11.3, 13.8, 12.5, monthRevenue / 1000];
  const maxRev = Math.max(1, ...revenueSeries);
  const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

  const health = [
    { label: 'PostgreSQL (primary)', detail: '12ms · 34 connections · RLS deny-by-default', ok: true },
    { label: 'Object storage (recordings)', detail: 'AES-256 · signed URLs · 180d lifecycle', ok: true },
    { label: 'Flutterwave gateway', detail: 'webhook p99 212ms · last failure 2d ago', ok: true },
    { label: 'SMS gateway (Yo! Uganda)', detail: 'OTP delivery 98.4% · 40s resend window', ok: true },
    { label: 'HIBP credential API', detail: 'k-anonymity range queries · v3', ok: true },
    { label: 'Backup (nightly pg_dump)', detail: 'Last: today 02:00 EAT · 30-day retention', ok: true },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight">Platform overview</h1>
          <p className="text-[11.5px] text-stone-500">Wednesday 28 October 2026 · All figures UGX-settled · last sync 09:12 EAT</p>
        </div>
        <Link to="/admin/audit" className="btn-ghost !py-2 text-[11.5px]">View audit ledger</Link>
      </div>

      {/* stat grid */}
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {loading ? [...Array(8)].map((_, i) => <StatSkeleton key={i} />) : stats.map(({ icon: Icon, label, value, sub, tone }) => (
          <div key={label} className="card-surface rounded-2xl p-4">
            <Icon size={17} className={tone} />
            <p className="mt-2 font-display text-[21px] font-black tabular leading-none">{value}</p>
            <p className="mt-1 text-[9.5px] font-black uppercase tracking-wide text-stone-500">{label}</p>
            <p className="text-[9px] text-stone-400">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        {/* revenue chart */}
        <section className="card-surface rounded-3xl p-6 xl:col-span-7" aria-labelledby="rev-chart">
          <div className="flex items-center justify-between">
            <h2 id="rev-chart" className="flex items-center gap-2 font-display text-[16px] font-bold"><TrendingUp size={17} className="text-pine-600 dark:text-amber-glow" /> Demo monthly revenue (UGX thousands)</h2>
            <span className="chip">Trailing 12 months</span>
          </div>
          <div className="mt-5 flex h-44 items-end gap-2 sm:gap-3" role="img" aria-label={`Revenue bar chart. October: $${(revenueSeries[11] * 100).toFixed(0)}. Peak September at $${(Math.max(...revenueSeries) * 100).toFixed(0)}.`}>
            {revenueSeries.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="font-mono text-[8px] font-bold text-stone-400 tabular">{v.toFixed(1)}</span>
                <div className={`w-full rounded-t-md transition-all duration-700 ${i === revenueSeries.length - 1 ? 'bg-amber-glow' : 'bg-pine-700 dark:bg-pine-500'}`} style={{ height: `${(v / maxRev) * 100}%` }} />
                <span className="font-mono text-[8px] font-bold uppercase text-stone-500">{months[i]}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-stone-900/8 pt-3 text-[10.5px] font-semibold text-stone-500 dark:border-white/8">
            <span>Unlocks: <strong className="text-pine-800 dark:text-pine-200">UGX {unlockRevenue.toLocaleString('en-UG')}</strong></span>
            <span>Boosts: <strong className="text-pine-800 dark:text-pine-200">UGX {boostRevenue.toLocaleString('en-UG')}</strong></span>
            <span>Other payments: <strong className="text-pine-800 dark:text-pine-200">{fmtUGX(totalRevenue - unlockRevenue - boostRevenue)}</strong></span>
            <span>Average: <strong className="text-pine-800 dark:text-pine-200">{fmtUGX(payments.filter((p) => p.status === 'success').length ? totalRevenue / payments.filter((p) => p.status === 'success').length : 0)}</strong></span>
          </div>
        </section>

        {/* system health */}
        <section className="card-surface rounded-3xl p-6 xl:col-span-5" aria-labelledby="health-h">
          <h2 id="health-h" className="flex items-center gap-2 font-display text-[16px] font-bold"><Server size={17} className="text-pine-600 dark:text-amber-glow" /> System health</h2>
          <ul className="mt-3 divide-y divide-stone-900/8 dark:divide-white/8">
            {health.map((h) => (
              <li key={h.label} className="flex items-center gap-2.5 py-2.5 text-[11px]">
                <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                <span className="min-w-0"><span className="block font-bold">{h.label}</span><span className="font-mono text-[9px] text-stone-500">{h.detail}</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* recent audit */}
      <section className="card-surface mt-5 rounded-3xl p-6" aria-labelledby="audit-prev-h">
        <div className="flex items-center justify-between">
          <h2 id="audit-prev-h" className="font-display text-[16px] font-bold">Latest audit events</h2>
          <Link to="/admin/audit" className="text-[11px] font-black text-pine-800 hover:underline dark:text-amber-glow">All {auditLog.length} events →</Link>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left font-mono text-[10px]">
            <thead><tr className="border-b border-stone-900/10 text-[8.5px] uppercase tracking-[0.2em] text-stone-500 dark:border-white/10"><th className="py-2 pr-4">Timestamp</th><th className="py-2 pr-4">Actor</th><th className="py-2 pr-4">Action</th><th className="py-2">Target</th></tr></thead>
            <tbody>{auditLog.slice(0, 6).map((a) => (<tr key={a.id} className="border-b border-stone-900/6 dark:border-white/5"><td className="py-2 pr-4 text-stone-500">{a.ts}</td><td className="py-2 pr-4 font-bold">{a.actor}</td><td className="py-2 pr-4 text-pine-700 dark:text-pine-300">{a.action}</td><td className="max-w-[260px] truncate py-2 text-stone-500" title={a.target}>{a.target}</td></tr>))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
