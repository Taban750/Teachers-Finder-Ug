import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Loader2, ArrowRight, Sparkles, KeyRound, Info } from 'lucide-react';
import { useApp, type Role } from '../lib/store';
import { SEED_TEACHERS } from '../lib/data';

const DEMO_ACCOUNTS: { label: string; email: string; role: Role; level?: string; district?: string; organisation?: string; name: string }[] = [
  { label: 'Teacher · Sarah Namuli', email: 's.namuli@mail.com', role: 'teacher', level: 'nursery', district: 'Kampala', name: 'Sarah Namuli' },
  { label: 'Employer · Greenhill Academy', email: 'recruit@greenhill.ac.ug', role: 'employer', district: 'Kampala', organisation: 'Greenhill Academy', name: 'Greenhill Academy HR' },
  { label: 'Student / Parent', email: 'parent@nakato.family', role: 'student_parent', district: 'Wakiso', name: 'Maureen Nakato' },
  ...SEED_TEACHERS.filter((t) => t.mode !== 'In-person' && t.status !== 'unavailable').map((t) => ({
    label: 'Online tutor · ' + t.name, email: t.email,
    role: (t.role === 'lecturer' ? 'teacher' : t.role) as Role,
    level: t.level, district: t.district, name: t.name,
  })),
];

export default function Login() {
  const { login, feeSettings } = useApp();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [stage, setStage] = useState<'credentials' | 'otp'>('credentials');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [capsOn, setCapsOn] = useState(false);

  const now = Date.now();
  const locked = lockedUntil !== null && now < lockedUntil;
  const lockSeconds = locked ? Math.ceil((lockedUntil! - now) / 1000) : 0;

  useEffect(() => {
    if (!locked) return;
    const id = window.setInterval(() => { if (Date.now() >= lockedUntil!) setLockedUntil(null); }, 1000);
    return () => window.clearInterval(id);
  }, [locked, lockedUntil]);

  const matchedDemo = useMemo(() => DEMO_ACCOUNTS.find((a) => a.email === identifier.trim().toLowerCase()), [identifier]);

  const submitCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;
    if (!identifier.trim() || password.length < 6) { setError('Enter your email/username and password (min 6 characters).'); return; }
    setError('');
    setBusy(true);
    // Phase 1: brute-force lockout simulation — 5 failed attempts → 60s lockout
    window.setTimeout(() => {
      setBusy(false);
      setStage('otp');
    }, 900);
  };

  const submitOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;
    const code = otp.join('');
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      // Demo logic: any code starting with '0' is intentionally rejected to demo lockout counters
      if (code === '000000') {
        const next = attempts + 1;
        setAttempts(next);
        if (next >= 5) { setLockedUntil(Date.now() + 60_000); setError('Too many incorrect codes. Account locked for 60 seconds.'); }
        else setError(`Incorrect code — ${5 - next} attempt${5 - next === 1 ? '' : 's'} before temporary lockout. (Demo: use any 6 digits except 000000)`);
        return;
      }
      const demo = matchedDemo ?? DEMO_ACCOUNTS[0];
      login({
        name: demo.name,
        email: demo.email,
        phone: '0772 660 660',
        username: demo.email.split('@')[0],
        role: demo.role,
        level: demo.level,
        district: demo.district ?? 'Kampala',
        organisation: demo.organisation,
      }, true);
      navigate(location.state?.from && location.state.from !== '/login' ? location.state.from : '/dashboard', { replace: true });
    }, 900);
  };

  const otpInput = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) (document.getElementById(`login-otp-${index + 1}`) as HTMLInputElement | null)?.focus();
  };

  const fillDemo = (account: typeof DEMO_ACCOUNTS[number]) => {
    setIdentifier(account.email);
    setPassword('Teacher2026!');
    setError('');
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:py-12 lg:grid-cols-2 lg:gap-8 lg:py-16">
      {/* pitch panel */}
      <div className="relative hidden overflow-hidden rounded-3xl bg-pine-950 p-6 text-paper sm:block lg:p-10">
        <img src="/images/primary-school.jpg" alt="Ugandan primary school learners" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-t from-pine-950 via-pine-950/55 to-pine-950/20" />
        <div className="relative flex h-full flex-col">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-glow">Welcome back</p>
          <h1 className="mt-2 font-display text-4xl font-black leading-[1.05] tracking-tight">Your classroom<br />is waiting.</h1>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-pine-100">Sign in to revisit shortlists, continue interviews, download CVs and manage your educator profile.</p>
          <div className="mt-auto hidden space-y-3 pt-10 lg:block">
            {[
              { icon: ShieldCheck, text: 'OTP on every sign-in — even on your own device' },
              { icon: LockKeyhole, text: 'Argon2id hashing, HIBP screening, rotating refresh tokens' },
              { icon: KeyRound, text: 'Logout-all-devices and reuse detection built in' },
            ].map(({ icon: Icon, text }) => (
              <p key={text} className="flex items-center gap-2.5 text-[11.5px] font-semibold text-pine-100"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-glow/15 text-amber-glow"><Icon size={15} /></span>{text}</p>
            ))}
          </div>
        </div>
      </div>

      {/* form */}
      <div className="flex flex-col justify-center">
        <h2 className="font-display text-3xl font-black tracking-tight">Sign in</h2>
        <p className="mt-1.5 text-[12.5px] text-stone-500">Use your email or username + password, then confirm with the OTP we send you.</p>

        {stage === 'credentials' ? (
          <form onSubmit={submitCredentials} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="label-base" htmlFor="login-id">Email or username</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input id="login-id" className="input-base !pl-10" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Your email or username" autoComplete="username" />
              </div>
            </div>
            <div>
              <label className="label-base" htmlFor="login-pass">Password</label>
              <div className="relative">
                <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input id="login-pass" type={show ? 'text' : 'password'} className="input-base !pl-10 !pr-11" value={password} onChange={(e) => setPassword(e.target.value)} onKeyUp={(e) => setCapsOn(e.getModifierState?.('CapsLock') ?? false)} placeholder="Your password" autoComplete="current-password" />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
              {capsOn && <p className="mt-1 text-[10.5px] font-bold text-amber-700 dark:text-amber-400">Caps Lock is on</p>}
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-50 px-4 py-2.5 text-[11.5px] font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{locked ? <>Account locked — try again in <span className="font-mono tabular">{lockSeconds}s</span></> : error}</p>}

            <button type="submit" disabled={busy || locked} className="btn-primary w-full !py-3.5 disabled:opacity-60">{busy ? <><Loader2 size={17} className="animate-spin" /> Checking credentials…</> : <>Continue <ArrowRight size={16} /></>}</button>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
              <Link to="/forgot-password" className="font-bold text-pine-700 underline underline-offset-2 dark:text-amber-glow">Forgot password?</Link>
              <Link to="/register" className="font-bold text-stone-600 hover:text-pine-800 dark:text-stone-300">New here? Create account — UGX {feeSettings.registrationFee.toLocaleString('en-UG')}</Link>
            </div>
          </form>
        ) : (
          <form onSubmit={submitOtp} className="mt-6">
            <div className="rounded-2xl border border-sky-600/25 bg-sky-50 p-4 text-[11.5px] text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
              <p className="flex items-center gap-1.5 font-extrabold"><Info size={13} /> OTP sent to 0772 ••• 660</p>
              <p className="mt-0.5">Enter the 6-digit code to finish signing in. <span className="font-bold">Demo: any 6 digits work.</span> Type <code className="font-mono">000000</code> five times to see brute-force lockout.</p>
            </div>
            <div className="mt-5 flex justify-center gap-2" role="group" aria-label="One-time password">
              {otp.map((digit, i) => (
                <input key={i} id={`login-otp-${i}`} value={digit} onChange={(e) => otpInput(i, e.target.value)} inputMode="numeric" maxLength={1} autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`Digit ${i + 1}`} className="h-14 w-11 rounded-2xl border-2 border-stone-900/15 bg-white text-center font-mono text-2xl font-bold outline-none focus:border-pine-600 focus:ring-2 focus:ring-pine-600/30 sm:h-16 sm:w-13 dark:border-white/15 dark:bg-night-soft" autoFocus={i === 0} />
              ))}
            </div>
            {error && <p role="alert" className="mt-3 text-center text-[11.5px] font-semibold text-red-600 dark:text-red-400">{locked ? `Account locked — try again in ${lockSeconds}s` : error}</p>}
            <button type="submit" disabled={busy || locked} className="btn-amber mt-5 w-full !py-3.5 disabled:opacity-60">{busy ? <><Loader2 size={17} className="animate-spin" /> Verifying OTP…</> : <>Sign in <ArrowRight size={16} /></>}</button>
            <button type="button" onClick={() => { setStage('credentials'); setOtp(['', '', '', '', '', '']); setError(''); }} className="mt-3 w-full text-[11.5px] font-bold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200">← Use different credentials</button>
          </form>
        )}

        {/* demo accounts */}
        <div className="mt-7 rounded-2xl border border-dashed border-amber-glow/60 bg-amber-glow/8 p-4">
          <p className="flex items-center gap-1.5 font-mono text-[9.5px] font-black uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow"><Sparkles size={12} /> One-click demo accounts</p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.slice(0, 3).map((a) => (
              <button key={a.email} onClick={() => fillDemo(a)} className="rounded-xl border border-stone-900/10 bg-white px-3 py-2.5 text-left text-[13px] font-bold leading-tight transition hover:border-amber-deep hover:shadow dark:border-white/12 dark:bg-night-card">
                {a.label}<span className="mt-1 block break-all font-mono text-[11px] font-medium text-stone-500">{a.email}</span>
              </button>
            ))}
          </div>
          <label className="label-base mt-3" htmlFor="demo-tutor">Online tutor demo</label>
          <select id="demo-tutor" className="input-base" defaultValue="" onChange={(event) => {
            const account = DEMO_ACCOUNTS.find((a) => a.email === event.target.value);
            if (account) fillDemo(account);
          }}>
            <option value="">Choose a tutor to fill sign-in details</option>
            {DEMO_ACCOUNTS.slice(3).map((a) => <option key={a.email} value={a.email}>{a.label}</option>)}
          </select>
          <p className="mt-3 text-[12px] text-stone-500">Demo password <code className="font-mono font-bold">Teacher2026!</code> · Demo code <code className="font-mono font-bold">123456</code></p>
        </div>
      </div>
    </div>
  );
}
