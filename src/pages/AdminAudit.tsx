import { useMemo, useState } from 'react';
import { ScrollText, Download, Search, ChevronDown } from 'lucide-react';
import { useApp } from '../lib/store';

const ACTION_FILTERS = ['all', 'contact.unlocked', 'boost.purchased', 'account.activated', 'fee.updated', 'review.moderated', 'auth.signup', 'recording.retention', 'unlock.refunded'];

export default function AdminAudit() {
  const { auditLog, toast } = useApp();
  const [query, setQuery] = useState('');
  const [action, setAction] = useState('all');

  const rows = useMemo(() => auditLog.filter((a) => {
    if (action !== 'all' && !a.action.startsWith(action)) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return [a.actor, a.action, a.target, a.ip, a.ts].join(' ').toLowerCase().includes(q);
    }
    return true;
  }), [auditLog, query, action]);

  const exportCsv = () => {
    const csv = ['id,timestamp,actor,action,target,ip', ...rows.map((a) => [a.id, a.ts, a.actor, a.action, `"${a.target.replace(/"/g, '""')}"`, a.ip].join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const el = document.createElement('a');
    el.href = url;
    el.download = 'teacherfinderug-audit-log.csv';
    el.click();
    URL.revokeObjectURL(url);
    toast('success', 'Audit log exported', `${rows.length} events written to CSV.`);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><ScrollText size={22} /> Audit ledger</h1>
          <p className="mt-1 text-[11.5px] text-stone-500">Append-only · immutable · 5-year retention · every privileged action attributed to a human or the system.</p>
        </div>
        <button onClick={exportCsv} className="btn-primary !py-2.5 text-[12px]"><Download size={14} /> Export CSV ({rows.length})</button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search actor, action, target, IP…" aria-label="Search audit log" className="input-base !pl-10 !text-[12px]" />
        </div>
        <div className="relative">
          <label className="sr-only" htmlFor="audit-action">Filter by action</label>
          <select id="audit-action" className="input-base appearance-none !py-2.5 !pl-3 !pr-8 !text-[11.5px] font-bold" value={action} onChange={(e) => setAction(e.target.value)}>
            {ACTION_FILTERS.map((f) => <option key={f} value={f}>{f === 'all' ? 'All action types' : f}</option>)}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
        </div>
      </div>

      <div className="card-surface mt-4 overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left font-mono text-[10.5px]">
            <thead><tr className="border-b border-stone-900/10 bg-paper-dim text-[8.5px] uppercase tracking-[0.2em] text-stone-500 dark:border-white/10 dark:bg-night-soft"><th className="px-5 py-3">Timestamp</th><th className="px-3 py-3">Actor</th><th className="px-3 py-3">Action</th><th className="px-3 py-3">Target</th><th className="px-5 py-3">IP</th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-b border-stone-900/6 transition hover:bg-pine-50/50 dark:border-white/5 dark:hover:bg-white/[0.03]">
                  <td className="whitespace-nowrap px-5 py-2.5 text-stone-500">{a.ts}</td>
                  <td className="px-3 py-2.5 font-bold">{a.actor}</td>
                  <td className="px-3 py-2.5 font-semibold text-pine-700 dark:text-pine-300">{a.action}</td>
                  <td className="max-w-[280px] truncate px-3 py-2.5 text-stone-600 dark:text-stone-300" title={a.target}>{a.target}</td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-stone-400">{a.ip}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-[11.5px] text-stone-500">No audit events match this filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
