import { useMemo, useState } from 'react';
import { Users, Search, Ban, CheckCircle2, ShieldCheck, BadgeCheck, GraduationCap } from 'lucide-react';
import { useApp } from '../lib/store';
import { LEVEL_META } from '../lib/data';
import Avatar from '../components/Avatar';
import { roleLabel } from '../lib/data';

export default function AdminUsers() {
  const { allTeachers, setTeacherVerified, toast } = useApp();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | string>('all');
  const [suspended, setSuspended] = useState<string[]>(['t-017']);
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return allTeachers.filter((teacher) => {
      const matchesLevel = levelFilter === 'all' || teacher.level === levelFilter;
      const matchesQuery = !needle || [
        teacher.name,
        teacher.district,
        teacher.email,
        teacher.subjects.join(' '),
        teacher.currentSchool ?? '',
      ].some((value) => value.toLowerCase().includes(needle));
      return matchesLevel && matchesQuery;
    });
  }, [allTeachers, levelFilter, query]);
  const stats = [
    { label: 'Identity verifications in queue', value: '17', detail: 'Oldest: 9h · SLA 48h', icon: GraduationCap },
    { label: 'Refund requests open', value: '1', detail: 'TXN-90408 · under review', icon: ShieldCheck },
    { label: 'Spam reports (30d)', value: '23', detail: '3 auto-actioned · 2 escalated', icon: Ban },
  ];

  const toggleSuspend = (id: string, name: string) => {
    setSuspended((s) => {
      const isSuspended = s.includes(id);
      toast(isSuspended ? 'success' : 'warning', isSuspended ? 'Account reinstated' : 'Account suspended', `${name} ${isSuspended ? 'can sign in and appear in search again.' : 'is now hidden from search and cannot sign in.'}`);
      return isSuspended ? s.filter((x) => x !== id) : [...s, id];
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><Users size={22} /> User management</h1>
          <p className="text-[11.5px] text-stone-500">Educator profiles · only admins can grant or revoke verified badges</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, district, email, subject…" aria-label="Search users" className="input-base !pl-10" />
        </div>
        <div className="flex gap-1.5">
          {['all', ...Object.keys(LEVEL_META)].map((l) => <button key={l} onClick={() => setLevelFilter(l)} aria-pressed={levelFilter === l} className={`rounded-lg border px-3 py-2 text-[11px] font-bold capitalize transition ${levelFilter === l ? 'border-amber-glow bg-amber-glow text-amber-950' : 'border-stone-900/12 text-stone-600 dark:border-white/12 dark:text-stone-300'}`}>{l}</button>)}
        </div>
      </div>

      <div className="card-surface mt-4 overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[11.5px]">
            <thead><tr className="border-b border-stone-900/10 font-mono text-[9px] uppercase tracking-[0.18em] text-stone-500 dark:border-white/10"><th className="px-5 py-3">Educator</th><th className="px-3 py-3">Level & type</th><th className="px-3 py-3">District</th><th className="px-3 py-3">Rating</th><th className="px-3 py-3">Verify</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
            <tbody>
              {rows.map((t) => {
                const isSuspended = suspended.includes(t.id);
                return (
                  <tr key={t.id} className={`border-b border-stone-900/6 transition dark:border-white/5 ${isSuspended ? 'opacity-55' : 'hover:bg-pine-50/50 dark:hover:bg-white/[0.03]'}`}>
                    <td className="px-5 py-3"><span className="flex items-center gap-2.5"><Avatar name={t.name} hue={t.hue} size={36} /><span><span className="block max-w-[180px] truncate font-bold">{t.name}</span><span className="font-mono text-[9px] text-stone-500">{t.id} · {t.email}</span></span></span></td>
                    <td className="px-3 py-3 capitalize">{t.level}<span className="block text-[9px] font-bold uppercase tracking-wide text-stone-500">{roleLabel(t.role)}</span></td>
                    <td className="px-3 py-3">{t.district}</td>
                    <td className="px-3 py-3 font-mono tabular">★ {t.rating.toFixed(1)} <span className="text-stone-400">({t.reviews})</span></td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        {t.verified ? <span className="flex items-center gap-1 text-[10px] font-black text-sky-700 dark:text-sky-400"><BadgeCheck size={12} />Verified</span> : <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400">Pending</span>}
                        <button onClick={() => setTeacherVerified(t.id, !t.verified)} className={`rounded-lg border px-2 py-1 text-[9px] font-black uppercase tracking-wide transition ${t.verified ? 'border-stone-900/15 text-stone-600 hover:bg-stone-100 dark:border-white/15 dark:text-stone-300 dark:hover:bg-white/5' : 'border-sky-600/30 text-sky-700 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950/30'}`}>
                          {t.verified ? 'Revoke badge' : 'Verify educator'}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right"><button onClick={() => toggleSuspend(t.id, t.name)} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wide transition ${isSuspended ? 'border-emerald-600/40 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400' : 'border-red-400/40 text-red-600 hover:bg-red-50 dark:text-red-400'}`}>{isSuspended ? <><CheckCircle2 size={11} /> Reinstate</> : <><Ban size={11} /> Suspend</>}</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, detail, icon: Icon }) => (
          <div key={label} className="card-surface flex items-center gap-3 rounded-2xl p-4">
            <Icon size={22} className="shrink-0 text-amber-deep dark:text-amber-glow" />
            <span><span className="font-display text-xl font-black tabular">{value}</span><span className="block text-[9px] font-black uppercase tracking-wide text-stone-500">{label}</span><span className="text-[9px] text-stone-400">{detail}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}
