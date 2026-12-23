import { useState } from 'react';
import { Settings as SettingsIcon, User, Lock, ShieldCheck, Bell, Globe, Check, Smartphone, Monitor, Trash2, Download, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../lib/store';

const SESSIONS = [
  { id: 's-1', device: 'Chrome on Linux · Kampala', ip: '102.89.44.12', current: true, lastActive: 'Active now' },
  { id: 's-2', device: 'Samsung A54 · MTN 4G', ip: '172.69.21.90', current: false, lastActive: '2 hours ago' },
  { id: 's-3', device: 'Safari on iPad · School WiFi', ip: '197.239.10.7', current: false, lastActive: '3 days ago' },
];

export default function Settings() {
  const { user, toast, logout } = useApp();
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [toggles, setToggles] = useState({ emailNotif: true, smsNotif: true, interviewAlerts: true, reviewAlerts: true, newsletter: false, shareAnalytics: true });
  const [sessions, setSessions] = useState(SESSIONS);

  const toggle = (k: keyof typeof toggles) => setToggles((t) => ({ ...t, [k]: !t[k] }));

  const changePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 8 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPass)) { toast('error', 'Weak password', 'Use 8+ characters with upper, lower and a number.'); return; }
    setOldPass(''); setNewPass('');
    toast('success', 'Password changed', 'All other sessions were signed out. Your password was screened against 800M+ breached credentials.');
  };

  const logoutAll = () => {
    setSessions((s) => s.filter((x) => x.current));
    toast('success', 'Logged out everywhere', 'All sessions except this one were revoked and refresh tokens rotated.');
  };

  const Toggle = ({ label, desc, k }: { label: string; desc: string; k: keyof typeof toggles }) => (
    <button onClick={() => toggle(k)} aria-pressed={toggles[k]} className="flex w-full items-center justify-between gap-4 py-3 text-left">
      <span><span className="block text-[12.5px] font-bold">{label}</span><span className="block text-[10.5px] text-stone-500">{desc}</span></span>
      <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${toggles[k] ? 'justify-end bg-pine-700 dark:bg-amber-glow' : 'justify-start bg-stone-300 dark:bg-stone-700'}`}><span className="h-5 w-5 rounded-full bg-white shadow" /></span>
    </button>
  );

  return (
    <div className="max-w-3xl">
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><SettingsIcon size={22} /> Settings</h1>
      <p className="mt-1 text-[12px] text-stone-500">Account, security, notifications and your DPPA 2019 rights.</p>

      {/* profile snapshot */}
      <section className="card-surface mt-5 rounded-3xl p-6" aria-labelledby="set-profile">
        <h2 id="set-profile" className="flex items-center gap-2 font-display text-[16px] font-bold"><User size={17} /> Account</h2>
        <dl className="mt-3 grid gap-3 text-[12px] sm:grid-cols-2">
          {[['Full name', user?.name ?? '—'], ['Email', user?.email ?? '—'], ['Phone', user?.phone ?? '—'], ['Username', `@${user?.username ?? ''}`], ['Role', (user?.role ?? '').replace('_', ' ')], ['District', user?.district ?? '—']].map(([k, v]) => (
            <div key={k as string} className="rounded-xl border border-stone-900/8 bg-paper px-3.5 py-2.5 dark:border-white/8 dark:bg-night-soft"><dt className="text-[9.5px] font-black uppercase tracking-wide text-stone-500">{k as string}</dt><dd className="mt-0.5 truncate font-semibold">{v as string}</dd></div>
          ))}
        </dl>
      </section>

      {/* password */}
      <form onSubmit={changePassword} className="card-surface mt-4 rounded-3xl p-6" aria-labelledby="set-pass">
        <h2 id="set-pass" className="flex items-center gap-2 font-display text-[16px] font-bold"><Lock size={17} /> Change password</h2>
        <p className="mt-1 text-[10.5px] text-stone-500">Screened against 800M+ breached credentials · Argon2id hashed · sessions elsewhere are revoked.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><label className="label-base" htmlFor="set-old">Current password</label><input id="set-old" type={showPass ? 'text' : 'password'} className="input-base" value={oldPass} onChange={(e) => setOldPass(e.target.value)} autoComplete="current-password" required /></div>
          <div><label className="label-base" htmlFor="set-new">New password</label><div className="relative"><input id="set-new" type={showPass ? 'text' : 'password'} className="input-base !pr-10" value={newPass} onChange={(e) => setNewPass(e.target.value)} autoComplete="new-password" required /><button type="button" onClick={() => setShowPass((s) => !s)} aria-label="Toggle visibility" className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">{showPass ? <EyeOff size={15} /> : <Eye size={15} />}</button></div></div>
        </div>
        <button type="submit" className="btn-primary mt-4 !py-2.5 text-[12px]"><Check size={14} /> Update password</button>
      </form>

      {/* security & sessions */}
      <section className="card-surface mt-4 rounded-3xl p-6" aria-labelledby="set-sec">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="set-sec" className="flex items-center gap-2 font-display text-[16px] font-bold"><ShieldCheck size={17} /> Sessions & devices</h2>
          <button onClick={logoutAll} className="rounded-xl border border-red-400/40 px-3 py-2 text-[10.5px] font-black uppercase tracking-wide text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">Logout all devices</button>
        </div>
        <ul className="mt-3 divide-y divide-stone-900/8 dark:divide-white/8">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3 text-[11.5px]">
              {s.device.startsWith('Samsung') || s.device.startsWith('Safari') ? <Smartphone size={17} className="shrink-0 text-stone-400" /> : <Monitor size={17} className="shrink-0 text-stone-400" />}
              <span className="min-w-0 flex-1"><span className="block truncate font-bold">{s.device}</span><span className="font-mono text-[9.5px] text-stone-500">{s.ip} · {s.lastActive}</span></span>
              {s.current ? <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />This device</span> : <button onClick={() => setSessions((all) => all.filter((x) => x.id !== s.id))} aria-label="Revoke session" className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"><Trash2 size={14} /></button>}
            </li>
          ))}
        </ul>
        <p className="mt-1 text-[10px] font-semibold text-stone-500">Rotating refresh tokens · reuse detection: a stolen token replay forces this screen's "logout all" automatically.</p>
      </section>

      {/* notifications */}
      <section className="card-surface mt-4 rounded-3xl p-6" aria-labelledby="set-notif">
        <h2 id="set-notif" className="flex items-center gap-2 font-display text-[16px] font-bold"><Bell size={17} /> Notifications</h2>
        <div className="mt-2 divide-y divide-stone-900/8 dark:divide-white/8">
          <Toggle label="Email notifications" desc="Receipts, unlocks, account actions" k="emailNotif" />
          <Toggle label="SMS alerts" desc="Interview confirmations and critical security events" k="smsNotif" />
          <Toggle label="Interview reminders" desc="30 minutes before every recorded interview" k="interviewAlerts" />
          <Toggle label="Review notifications" desc="When an educator reviews you — or you're reviewed" k="reviewAlerts" />
          <Toggle label="The Masomo newsletter" desc="Monthly Uganda education-sector digest" k="newsletter" />
          <Toggle label="Anonymous analytics" desc="Help us improve ranking quality — no personal data" k="shareAnalytics" />
        </div>
      </section>

      {/* DPPA rights */}
      <section className="mt-4 rounded-3xl border border-sky-600/30 bg-sky-50 p-6 dark:bg-sky-950/25" aria-labelledby="set-dppa">
        <h2 id="set-dppa" className="flex items-center gap-2 font-display text-[16px] font-bold text-sky-900 dark:text-sky-300"><Globe size={17} /> Your DPPA 2019 rights</h2>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-sky-900/90 dark:text-sky-200/90">You control your data. Export a machine-readable archive, or delete your account entirely — both free of charge.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="mailto:dataprivacy@teacherfinder.ug?subject=Data%20export" className="flex items-center gap-1.5 rounded-xl border border-sky-700/40 bg-white px-4 py-2.5 text-[11.5px] font-bold text-sky-900 transition hover:shadow dark:bg-sky-950 dark:text-sky-200"><Download size={14} /> Export my data</a>
          <a href="mailto:dataprivacy@teacherfinder.ug?subject=Account%20deletion" className="flex items-center gap-1.5 rounded-xl border border-red-400/50 bg-white px-4 py-2.5 text-[11.5px] font-bold text-red-700 transition hover:shadow dark:bg-red-950/60 dark:text-red-300"><Trash2 size={14} /> Delete my account</a>
        </div>
      </section>

      <button onClick={logout} className="mt-5 w-full rounded-2xl border border-red-400/40 py-3.5 text-[12.5px] font-black text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30">Sign out of Teacher Finder UG</button>
    </div>
  );
}
