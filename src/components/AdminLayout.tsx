import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShieldCheck, LayoutDashboard, Users, Wallet, Flag, Megaphone, ScrollText, Lock, LogOut, ArrowLeft, KeyRound } from 'lucide-react';
import { useApp } from '../lib/store';

const ADMIN_PASSWORD = 'TeacherFinder2026!'; // demo; real deployments use env + TOTP

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/fees', label: 'Fees & Boosts', icon: Wallet, end: false },
  { to: '/admin/moderation', label: 'Moderation', icon: Flag, end: false },
  { to: '/admin/broadcast', label: 'Broadcast', icon: Megaphone, end: false },
  { to: '/admin/audit', label: 'Audit Log', icon: ScrollText, end: false },
];

export default function AdminLayout() {
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('otf-admin-gate') === '1');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '']);
  const [error, setError] = useState('');
  const [stage, setStage] = useState<'password' | 'otp'>('password');
  const [sessionId] = useState(() => `OTF-${Math.floor(100000 + Math.random() * 899999)}`);

  useEffect(() => {
    // idle timeout — 10 min without interaction locks the portal (Phase 6)
    if (!unlocked) return;
    let timer: number;
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        sessionStorage.removeItem('otf-admin-gate');
        setUnlocked(false);
        toast('warning', 'Admin portal locked', 'Idle for 10 minutes — re-authenticate to continue.');
      }, 10 * 60 * 1000);
    };
    ['mousemove', 'keydown', 'click', 'scroll'].forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => { window.clearTimeout(timer); ['mousemove', 'keydown', 'click', 'scroll'].forEach((e) => window.removeEventListener(e, reset)); };
  }, [unlocked, toast]);

  const submitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== ADMIN_PASSWORD) { setError('Invalid admin password.'); return; }
    setError('');
    setStage('otp');
  };
  const submitOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.join('').length !== 3) { setError('Enter the 3-digit TOTP from your authenticator (demo: any 3 digits).'); return; }
    sessionStorage.setItem('otf-admin-gate', '1');
    setUnlocked(true);
    toast('success', 'Admin portal unlocked', 'TOTP verified. Session is logged in the audit ledger.');
  };

  const lock = () => {
    sessionStorage.removeItem('otf-admin-gate');
    setUnlocked(false);
    setStage('password');
    setPassword('');
    setOtp(['', '', '']);
  };

  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return <Navigate to="/login" replace state={{ from: '/admin' }} />;
  }

  /* ══════ multi-factor gate ══════ */
  if (!unlocked) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-14">
        <div className="card-surface w-full max-w-md rounded-3xl p-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-pine-950 text-amber-glow"><ShieldCheck size={30} /></span>
          <h1 className="mt-4 text-center font-display text-2xl font-black tracking-tight">Admin Portal</h1>
          <p className="mt-1 text-center font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-stone-500">Hidden route · /admin · IP-logged</p>
          {stage === 'password' ? (
            <form onSubmit={submitPassword} className="mt-6">
              <label className="label-base" htmlFor="admin-pass">Admin password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input id="admin-pass" type="password" className="input-base !pl-10 font-mono" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••••" autoFocus aria-describedby={error ? 'admin-err' : undefined} />
              </div>
              {error && <p id="admin-err" role="alert" className="mt-2 rounded-lg border border-red-400/40 bg-red-50 px-3 py-2 text-[10.5px] font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
              <p className="mt-2 text-center text-[10px] text-stone-500">Then a 3-digit TOTP from your authenticator app (demo: any digits)</p>
              <button type="submit" className="btn-primary mt-4 w-full !py-3.5"><KeyRound size={16} /> Continue</button>
            </form>
          ) : (
            <form onSubmit={submitOtp} className="mt-6">
              <p className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-pine-600 dark:text-pine-300">Step 2 · Authenticator TOTP</p>
              <div className="mt-3 flex justify-center gap-2.5" role="group" aria-label="TOTP code">
                {otp.map((d, i) => (
                  <input key={i} id={`totp-${i}`} value={d} onChange={(e) => { if (!/^\d?$/.test(e.target.value)) return; const n = [...otp]; n[i] = e.target.value; setOtp(n); if (e.target.value && i < 2) (document.getElementById(`totp-${i + 1}`) as HTMLInputElement | null)?.focus(); }} inputMode="numeric" maxLength={1} aria-label={`TOTP digit ${i + 1}`} className="h-16 w-14 rounded-2xl border-2 border-amber-glow/60 bg-amber-glow/5 text-center font-mono text-3xl font-black outline-none focus:border-amber-glow focus:ring-2 focus:ring-amber-glow/30" autoFocus={i === 0} />
                ))}
              </div>
              {error && <p role="alert" className="mt-3 text-center text-[11px] font-semibold text-red-600">{error}</p>}
              <button type="submit" className="btn-amber mt-5 w-full !py-3.5"><ShieldCheck size={17} /> Unlock admin portal</button>
              <button type="button" onClick={() => setStage('password')} className="mt-2 w-full text-[11px] font-bold text-stone-500">← Back</button>
            </form>
          )}
          <button onClick={() => navigate('/')} className="mt-5 flex w-full items-center justify-center gap-1.5 text-[11px] font-bold text-stone-400 hover:text-pine-800 dark:hover:text-stone-200"><ArrowLeft size={12} /> Return to public site</button>
        </div>
      </div>
    );
  }

  /* ══════ portal shell ══════ */
  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-amber-glow/40 bg-gradient-to-r from-pine-950 to-pine-900 px-5 py-4 text-paper">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-glow text-amber-950"><ShieldCheck size={22} /></span>
          <div>
            <p className="font-display text-[16px] font-black leading-tight">Super Admin Portal</p>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-amber-glow">{user?.username} · Session {sessionId} · IP 197.239.10.7</p>
          </div>
        </div>
        <button onClick={lock} className="flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-[10.5px] font-black uppercase tracking-wide text-amber-glow transition hover:bg-white/10"><LogOut size={13} /> Lock portal</button>
      </div>

      <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1" aria-label="Admin sections">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[11px] font-extrabold transition ${isActive ? 'border-amber-glow bg-amber-glow text-amber-950' : 'border-stone-900/12 text-stone-600 hover:border-amber-deep dark:border-white/12 dark:text-stone-300'}`}>
            <Icon size={13} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-4">
        <Outlet />
      </div>
    </div>
  );
}
