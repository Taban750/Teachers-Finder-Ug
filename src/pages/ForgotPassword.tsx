import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, CheckCircle2, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [stage, setStage] = useState<'request' | 'otp' | 'reset' | 'done'>('request');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const navigate = useNavigate();

  useEffect(() => { if (resendIn > 0) { const id = window.setInterval(() => setResendIn((s) => s - 1), 1000); return () => window.clearInterval(id); } }, [resendIn]);

  const strength = useMemo(() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (password.length >= 12) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  }, [password]);

  const sendReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(identifier) && identifier.trim().length < 3) {
      setError('Enter the email or username on your account.');
      return;
    }
    setError('');
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setStage('otp'); setResendIn(45); }, 900);
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (!/^\d{6}$/.test(code)) { setError('Enter the 6-digit code from your SMS/email.'); return; }
    setError('');
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setStage('reset'); }, 800);
  };

  const reset = (e: React.FormEvent) => {
    e.preventDefault();
    if (strength < 3) { setError('Password too weak — use 8+ characters with mixed cases and a number.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setError('');
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setStage('done'); }, 1000);
  };

  const otpInput = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp]; next[index] = value; setOtp(next);
    if (value && index < 5) (document.getElementById(`fp-otp-${index + 1}`) as HTMLInputElement | null)?.focus();
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16">
      {stage === 'done' ? (
        <div className="w-full text-center">
          <CheckCircle2 size={72} className="mx-auto text-emerald-500" strokeWidth={1.5} />
          <h1 className="mt-4 font-display text-3xl font-black">Password updated</h1>
          <p className="mt-2 text-[13px] text-stone-600 dark:text-stone-300">All other sessions have been signed out and your password reset token was destroyed. Sign in with your new password.</p>
          <button onClick={() => navigate('/login')} className="btn-primary mt-6 w-full !py-3.5">Go to sign in</button>
        </div>
      ) : (
        <>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><KeyRound size={24} /></span>
          <h1 className="mt-4 font-display text-3xl font-black tracking-tight">Reset your password</h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-center text-[11px] font-semibold text-stone-500"><ShieldCheck size={12} /> We never email your password — only a one-time code.</p>

          {stage === 'request' && (
            <form onSubmit={sendReset} className="mt-6 w-full space-y-4">
              <div>
                <label className="label-base" htmlFor="fp-id">Email or username</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input id="fp-id" className="input-base !pl-10" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="sarah.namuli@teacherfinder.ug" autoFocus />
                </div>
              </div>
              {error && <p role="alert" className="text-[12px] font-semibold text-red-600">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5 disabled:opacity-60">{busy ? <><Loader2 size={16} className="animate-spin" /> Sending reset code…</> : 'Send reset code'}</button>
            </form>
          )}
          {stage === 'otp' && (
            <form onSubmit={verify} className="mt-6 w-full">
              <p className="text-center text-[12px] text-stone-500">Code sent to the phone and email on your account. <span className="font-bold">Demo: any 6 digits.</span></p>
              <div className="mt-4 flex justify-center gap-2">
                {otp.map((d, i) => (
                  <input key={i} id={`fp-otp-${i}`} value={d} onChange={(e) => otpInput(i, e.target.value)} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`} className="h-14 w-11 rounded-2xl border-2 border-stone-900/15 text-center font-mono text-2xl font-bold outline-none focus:border-pine-600 dark:border-white/15 dark:bg-night-soft" autoFocus={i === 0} />
                ))}
              </div>
              {error && <p role="alert" className="mt-3 text-center text-[12px] font-semibold text-red-600">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary mt-5 w-full !py-3.5 disabled:opacity-60">{busy ? <><Loader2 size={16} className="animate-spin" /> Verifying…</> : 'Verify code'}</button>
              <p className="mt-3 text-center text-[11px] text-stone-500">{resendIn > 0 ? <>Resend in <span className="font-mono font-bold">{resendIn}s</span></> : <button type="button" onClick={() => setResendIn(45)} className="font-bold text-pine-700 underline dark:text-amber-glow">Resend code</button>}</p>
            </form>
          )}
          {stage === 'reset' && (
            <form onSubmit={reset} className="mt-6 w-full space-y-4">
              <div>
                <label className="label-base" htmlFor="fp-p1">New password</label>
                <input id="fp-p1" type="password" className="input-base" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" autoFocus />
                <div className="mt-1.5 flex gap-1">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? (strength <= 2 ? 'bg-red-400' : strength === 3 ? 'bg-amber-400' : 'bg-emerald-500') : 'bg-stone-200 dark:bg-white/10'}`} />)}</div>
              </div>
              <div>
                <label className="label-base" htmlFor="fp-p2">Confirm new password</label>
                <input id="fp-p2" type="password" className="input-base" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
              </div>
              {error && <p role="alert" className="text-[12px] font-semibold text-red-600">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5 disabled:opacity-60">{busy ? <><Loader2 size={16} className="animate-spin" /> Updating…</> : 'Update password'}</button>
            </form>
          )}
          <Link to="/login" className="mt-6 flex items-center gap-1.5 text-[11.5px] font-bold text-stone-500 hover:text-pine-800 dark:hover:text-stone-300"><ArrowLeft size={13} /> Back to sign in</Link>
        </>
      )}
    </div>
  );
}
