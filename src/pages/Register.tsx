import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  School, User, HeartHandshake, Briefcase, GraduationCap, FileText, ShieldCheck,
  Check, ArrowRight, ArrowLeft, Loader2, Smartphone, Landmark, Ticket,
} from 'lucide-react';
import { ALL_DISTRICTS, LEVEL_META, type Level } from '../lib/data';
import { LEVEL_ICONS } from '../lib/levelIcons';
import { useApp, type Role } from '../lib/store';
import PaymentModal from '../components/PaymentModal';

type Step = 'role' | 'terms' | 'details' | 'otp';

const ROLES: { id: Role; label: string; desc: string; icon: typeof GraduationCap; audience: string }[] = [
  { id: 'student_parent', label: 'Student / Parent', desc: 'Find tutors, teachers & lecturers for your learner', icon: User, audience: 'For families & learners' },
  { id: 'employer', label: 'School / Employer', desc: 'Schools, NGOs, tutoring centres & companies hiring educators', icon: School, audience: 'Institutions hiring' },
  { id: 'teacher', label: 'Teacher', desc: 'Qualified classroom teacher — nursery, primary or secondary', icon: GraduationCap, audience: 'For educators' },
  { id: 'private_tutor', label: 'Private Tutor', desc: 'Independent tutor offering home or online lessons', icon: HeartHandshake, audience: 'For educators' },
  { id: 'intern_volunteer', label: 'Intern / Volunteer', desc: 'Education graduates seeking placement or volunteering', icon: Briefcase, audience: 'For educators' },
  { id: 'teacher', label: 'University Lecturer', desc: 'Lecturer or academic educator seeking teaching opportunities', icon: Landmark, audience: 'For educators' },
];
const TEACHING_LEVELS = (Object.keys(LEVEL_META) as Level[]).map((value) => ({
  value, label: LEVEL_META[value].short, icon: LEVEL_ICONS[value],
}));

const TNC: Record<string, string[]> = {
  educator: [
    'I confirm that all academic certificates, national ID and referee details I upload are genuine. Submitting forged documents leads to permanent ban and referral to the Uganda Police and UNEB.',
    'Contact details of schools, parents and learners obtained through this platform will never be used for personal marketing outside a booked interview.',
    'If hired through the platform I will honour the agreed terms of service and give a minimum of 30 days notice before resigning a position I accepted through a recorded interview.',
    'I consent to interviews being recorded and stored for up to 180 days, accessible only to the interview participants and platform administrators.',
    'My profile will be visible to registered employers and parents. Completing my profile honestly maintains my verified badge and search ranking.',
  ],
  employer: [
    'I represent a registered institution (school, company, NGO or tutoring centre) and have the authority to post vacancies and interview educators.',
    'Educator phone numbers and emails unlocked on this platform are confidential recruitment data. I will not resell, share or mass-message them.',
    'I will conduct interviews within the platform where possible and respect the recording consent given by candidates.',
    'I will not post vacancies that are discriminatory, unpaid without disclosure, or outside the education sector.',
    'If I appoint a candidate found through this platform, I accept the platform holds no liability for the employment contract formed between us.',
  ],
  individual: [
    'I am registering to find education services for myself or my child/ward. I will not misuse educator contact details for any purpose other than hiring or tutoring.',
    'Platform recorded interviews are private to the participants. I will not disseminate them without the educator\'s written consent.',
    'Fees are as published on the Pricing page: registration (one-time), contact unlock (per educator, permanent), and optional boosts. All fees are non-refundable once the service is delivered, except as stated in the Refund Policy.',
    'I am at least 18 years old or registering with a parent/guardian\'s supervision, and the information I provide is accurate.',
    'I accept the Privacy Policy and consent to my data being processed under Uganda\'s Data Protection and Privacy Act, 2019.',
  ],
};

function roleGroup(role: Role): 'educator' | 'employer' | 'individual' {
  if (role === 'employer') return 'employer';
  if (role === 'student_parent') return 'individual';
  return 'educator';
}

export default function Register() {
  const { signup, activateAccount, user, feeSettings, toast } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState<Step>('role');
  const [role, setRole] = useState<Role | null>(ROLES.find(({ id }) => id === params.get('role'))?.id ?? null);
  const [accepted, setAccepted] = useState<boolean[]>([false, false, false, false, false]);
  const [form, setForm] = useState({ name: '', email: '', phone: '07', username: '', password: '', level: 'secondary', district: 'Kampala', organisation: '', subjects: '' });
  const [touched, setTouched] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  const tnc = role ? TNC[roleGroup(role)] : TNC.individual;
  const allAccepted = accepted.every(Boolean);
  const isEducator = role && roleGroup(role) === 'educator';

  useEffect(() => { if (resendIn > 0) { const id = window.setInterval(() => setResendIn((s) => s - 1), 1000); return () => window.clearInterval(id); } }, [resendIn]);
  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 3) e.name = 'Enter your full name (min 3 characters).';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!/^(\+256|0)7\d{8}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid Ugandan phone, e.g. 0772123456 or +256772123456.';
    if (!/^[a-z0-9_]{3,}$/.test(form.username)) e.username = 'Username: lowercase letters, numbers, underscore — min 3 chars.';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password)) e.password = 'Include upper-case, lower-case and a number.';
    if (role === 'employer' && !form.organisation.trim()) e.organisation = 'Enter your school or organisation name.';
    return e;
  }, [form, role]);
  const formValid = Object.keys(errors).length === 0;

  const sendOtp = () => {
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setStep('otp');
      setResendIn(45);
      toast('info', 'OTP sent', `A 6-digit code was sent to ${form.phone} and ${form.email}. (Demo hint: any 6 digits)`);
    }, 900);
  };

  const verifyOtp = () => {
    const code = otp.join('');
    if (code.length !== 6 || !/^\d{6}$/.test(code)) { setOtpError('Enter the 6-digit code sent to you. Demo hint: any 6 digits work.'); return; }
    if (!role) return;
    setOtpError('');
    setBusy(true);
    window.setTimeout(() => {
      signup({
        name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(),
        username: form.username.trim().toLowerCase(), role,
        level: isEducator ? form.level : undefined,
        subjects: isEducator ? form.subjects.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        district: form.district,
        organisation: role === 'employer' ? form.organisation.trim() : undefined,
      });
      setBusy(false);
      setPayOpen(true);
    }, 1100);
  };

  const otpInput = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) (document.getElementById(`otp-${index + 1}`) as HTMLInputElement | null)?.focus();
  };

  const passwordStrength = useMemo(() => {
    const p = form.password;
    let s = 0;
    if (p.length >= 8) s++;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }, [form.password]);

  const afterPayment = () => {
    navigate('/dashboard');
  };

  const steps: { id: Step; label: string }[] = [
    { id: 'role', label: 'Account type' },
    { id: 'terms', label: 'Terms & Conditions' },
    { id: 'details', label: 'Your details' },
    { id: 'otp', label: 'Verify phone' },
  ];
  const stepIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:grid lg:grid-cols-12 lg:gap-10">
      {/* left rail */}
      <aside className="hidden lg:col-span-4 lg:flex lg:flex-col">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Registration · Phase 1</p>
        <h1 className="mt-2 font-display text-4xl font-black leading-[1.05] tracking-tight">Join 9,800+ educators & 1,600 schools.</h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-stone-600 dark:text-stone-300">One UGX 10,000 registration unlocks the marketplace — profiles, recorded interviews, reviews and the CV builder. Educator contacts are UGX 10,000 to unlock, permanently.</p>
        <ol className="mt-8 space-y-0">
          {steps.map((s, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            return (
              <li key={s.id} className="relative flex items-center gap-3 pb-7">
                {i < steps.length - 1 && <span aria-hidden="true" className={`absolute left-[13px] top-7 h-full w-0.5 ${done ? 'bg-pine-600' : 'bg-stone-200 dark:bg-white/10'}`} />}
                <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px] font-bold ${done ? 'border-pine-600 bg-pine-600 text-white' : active ? 'border-amber-glow bg-amber-glow text-amber-950' : 'border-stone-300 text-stone-400 dark:border-white/15'}`}>{done ? <Check size={13} strokeWidth={3.5} /> : i + 1}</span>
                <span className={`text-[12.5px] font-bold ${active ? 'text-pine-900 dark:text-paper' : 'text-stone-500'}`}>{s.label}</span>
              </li>
            );
          })}
        </ol>
        <div className="mt-auto space-y-2 rounded-2xl border border-stone-900/10 bg-paper-dim p-4 text-[10.5px] text-stone-600 dark:border-white/10 dark:bg-night-soft dark:text-stone-400">
          <p className="flex items-center gap-1.5 font-black text-pine-800 dark:text-pine-200"><ShieldCheck size={13} /> Security & compliance</p>
          <p>Argon2id password hashing · HIBP breach screening · OTP via SMS & email · rotating refresh tokens · role-based access control · full audit trail · DPPA 2019 compliant.</p>
        </div>
      </aside>

      {/* form card */}
      <div className="lg:col-span-8">
        <div className="card-surface rounded-3xl p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {/* ───────── STEP 1 · ROLE ───────── */}
            {step === 'role' && (
              <motion.section key="role" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} aria-labelledby="step-role">
                <h2 id="step-role" className="font-display text-2xl font-black tracking-tight">Who are you registering as?</h2>
                <p className="mt-1 text-[12.5px] text-stone-500">Your account type determines your dashboard, permissions and the Terms that apply to you.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
                  {ROLES.map(({ id, label, desc, icon: Icon, audience }) => {
                    const active = role === id;
                    return (
                      <button key={id} role="radio" aria-checked={active} onClick={() => { setRole(id); setAccepted([false, false, false, false, false]); }} className={`rounded-2xl border p-4 text-left transition ${active ? 'border-pine-600 bg-pine-50 ring-2 ring-pine-600/40 dark:border-amber-glow dark:bg-amber-glow/10 dark:ring-amber-glow/30' : 'border-stone-900/12 hover:border-pine-500 hover:shadow-[var(--shadow-card)] dark:border-white/12'}`}>
                        <span className="flex items-center justify-between">
                          <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${active ? 'bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'bg-paper-dim text-pine-800 dark:bg-white/5 dark:text-amber-glow'}`}><Icon size={20} /></span>
                          {active && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine-600 text-white dark:bg-amber-glow dark:text-amber-950"><Check size={13} strokeWidth={4} /></span>}
                        </span>
                        <span className="mt-3 block text-[13.5px] font-extrabold">{label}</span>
                        <span className="mt-0.5 block text-[10.5px] leading-snug text-stone-500 dark:text-stone-400">{desc}</span>
                        <span className="mt-2 block font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-amber-deep dark:text-amber-glow">{audience}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <Link to="/" className="btn-ghost !py-2.5 text-[12px]"><ArrowLeft size={14} /> Back home</Link>
                  <button disabled={!role} onClick={() => setStep('terms')} className="btn-primary disabled:cursor-not-allowed disabled:opacity-40">Continue to Terms <ArrowRight size={15} /></button>
                </div>
              </motion.section>
            )}

            {/* ───────── STEP 2 · T&C GATE ───────── */}
            {step === 'terms' && role && (
              <motion.section key="terms" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} aria-labelledby="step-terms">
                <h2 id="step-terms" className="font-display text-2xl font-black tracking-tight">Terms & Conditions</h2>
                <p className="mt-1 text-[12.5px] text-stone-500">Role-specific agreement for <strong>{ROLES.find((r) => r.id === role)?.label}</strong> accounts. Read each clause and tick it — the Create Account button unlocks when all five are accepted.</p>
                <div className="mt-5 max-h-[46vh] space-y-2.5 overflow-y-auto pr-1" role="group" aria-label="Terms clauses">
                  {tnc.map((clause, i) => (
                    <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${accepted[i] ? 'border-pine-600/50 bg-pine-50 dark:border-amber-glow/50 dark:bg-amber-glow/5' : 'border-stone-900/12 hover:border-pine-400 dark:border-white/12'}`}>
                      <input type="checkbox" className="sr-only" checked={accepted[i]} onChange={() => setAccepted((a) => a.map((v, j) => (j === i ? !v : v)))} />
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition ${accepted[i] ? 'border-pine-600 bg-pine-600 text-white dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-300 dark:border-stone-600'}`}>{accepted[i] && <Check size={14} strokeWidth={4} />}</span>
                      <span className="text-[12px] leading-relaxed text-stone-700 dark:text-stone-200"><span className="mr-1.5 font-mono text-[10px] font-bold text-pine-600 dark:text-amber-glow">{String(i + 1).padStart(2, '0')}</span>{clause}</span>
                    </label>
                  ))}
                </div>
                <label className="mt-3 flex items-start gap-2.5 rounded-2xl border border-amber-glow/50 bg-amber-glow/10 p-3 text-[11px] font-semibold leading-snug text-amber-950 dark:text-amber-200">
                  <FileText size={15} className="mt-0.5 shrink-0" />
                  Full Terms v4.2 and Privacy Policy (DPPA 2019) available at <Link to="/terms" className="underline" target="_blank">/terms</Link> and <Link to="/privacy" className="underline" target="_blank">/privacy</Link>. Acceptance is logged with timestamp, IP and version.
                </label>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <button onClick={() => setStep('role')} className="btn-ghost !py-2.5 text-[12px]"><ArrowLeft size={14} /> Change account type</button>
                  <button disabled={!allAccepted} onClick={() => setStep('details')} className="btn-primary disabled:cursor-not-allowed disabled:opacity-40">{allAccepted ? 'I accept — continue' : `Accept all ${tnc.length} clauses to continue`} <ArrowRight size={15} /></button>
                </div>
              </motion.section>
            )}

            {/* ───────── STEP 3 · DETAILS ───────── */}
            {step === 'details' && role && (
              <motion.section key="details" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} aria-labelledby="step-details">
                <h2 id="step-details" className="font-display text-2xl font-black tracking-tight">Your details</h2>
                <p className="mt-1 text-[12.5px] text-stone-500">We verify by SMS OTP before your account is created. Password is checked against 800M+ breached credentials (HIBP).</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label-base" htmlFor="r-name">Full name *</label>
                    <input id="r-name" className="input-base" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} onBlur={() => setTouched(true)} placeholder="e.g. Sarah Namuli" autoComplete="name" />
                    {touched && errors.name && <p className="mt-1 text-[10.5px] font-semibold text-red-600">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="label-base" htmlFor="r-email">Email *</label>
                    <input id="r-email" type="email" className="input-base" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} onBlur={() => setTouched(true)} placeholder="you@example.com" autoComplete="email" />
                    {touched && errors.email && <p className="mt-1 text-[10.5px] font-semibold text-red-600">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="label-base" htmlFor="r-phone">Phone (SMS OTP) *</label>
                    <input id="r-phone" className="input-base font-mono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} onBlur={() => setTouched(true)} placeholder="0772 123 456" autoComplete="tel" />
                    {touched && errors.phone && <p className="mt-1 text-[10.5px] font-semibold text-red-600">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="label-base" htmlFor="r-username">Username *</label>
                    <input id="r-username" className="input-base font-mono" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} onBlur={() => setTouched(true)} placeholder="snamuli" autoComplete="username" />
                    {touched && errors.username && <p className="mt-1 text-[10.5px] font-semibold text-red-600">{errors.username}</p>}
                  </div>
                  <div>
                    <label className="label-base" htmlFor="r-district">District</label>
                    <select id="r-district" className="input-base" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                      {ALL_DISTRICTS.map(({ district }) => <option key={district} value={district}>{district}</option>)}
                    </select>
                  </div>
                  {role === 'employer' && (
                    <div className="sm:col-span-2">
                      <label className="label-base" htmlFor="r-org">School / organisation *</label>
                      <input id="r-org" className="input-base" value={form.organisation} onChange={(e) => setForm({ ...form, organisation: e.target.value })} placeholder="e.g. Greenhill Academy, Ntinda" />
                      {touched && errors.organisation && <p className="mt-1 text-[10.5px] font-semibold text-red-600">{errors.organisation}</p>}
                    </div>
                  )}
                  {isEducator && (
                    <div className="sm:col-span-2">
                      <span className="label-base">Primary level you teach</span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {TEACHING_LEVELS.map(({ value, label, icon: Icon }) => (
                          <button key={value} type="button" onClick={() => setForm({ ...form, level: value })} aria-pressed={form.level === value} className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[10.5px] font-bold transition ${form.level === value ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 dark:border-white/12'}`}><Icon size={16} />{label}</button>
                        ))}
                      </div>
                      <label className="label-base mt-3" htmlFor="r-subjects">Subjects or skills</label>
                      <input id="r-subjects" required className="input-base" value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} placeholder="Separate subjects with commas" />
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <label className="label-base" htmlFor="r-pass">Password *</label>
                    <input id="r-pass" type="password" className="input-base" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} onBlur={() => setTouched(true)} placeholder="At least 8 characters — mix cases & numbers" autoComplete="new-password" />
                    <div className="mt-1.5 flex items-center gap-1.5" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < passwordStrength ? (passwordStrength <= 2 ? 'bg-red-400' : passwordStrength === 3 ? 'bg-amber-400' : 'bg-emerald-500') : 'bg-stone-200 dark:bg-white/10'}`} />)}
                      <span className="ml-2 font-mono text-[9px] font-bold uppercase text-stone-500">{['weak', 'weak', 'fair', 'good', 'strong', 'excellent'][passwordStrength]}</span>
                    </div>
                    {touched && errors.password && <p className="mt-1 text-[10.5px] font-semibold text-red-600">{errors.password}</p>}
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <button onClick={() => setStep('terms')} className="btn-ghost !py-2.5 text-[12px]"><ArrowLeft size={14} /> Back</button>
                  <button onClick={() => { setTouched(true); if (formValid) sendOtp(); }} disabled={busy} className="btn-primary disabled:opacity-60">{busy ? <><Loader2 size={15} className="animate-spin" /> Sending OTP…</> : <>Send verification OTP <ArrowRight size={15} /></>}</button>
                </div>
              </motion.section>
            )}

            {/* ───────── STEP 4 · OTP ───────── */}
            {step === 'otp' && (
              <motion.section key="otp" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="text-center" aria-labelledby="step-otp">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><Smartphone size={28} /></span>
                <h2 id="step-otp" className="mt-4 font-display text-2xl font-black tracking-tight">Enter your 6-digit OTP</h2>
                <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-stone-500">We sent a one-time code to <strong>{form.phone}</strong> and <strong>{form.email}</strong>. It expires in 10 minutes. <span className="font-semibold">Demo: any 6 digits.</span></p>
                <div className="mt-6 flex justify-center gap-2 sm:gap-3" role="group" aria-label="One-time password">
                  {otp.map((digit, i) => (
                    <input key={i} id={`otp-${i}`} value={digit} onChange={(e) => otpInput(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !otp[i] && i > 0) (document.getElementById(`otp-${i - 1}`) as HTMLInputElement | null)?.focus(); }} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={1} aria-label={`Digit ${i + 1}`} className="h-14 w-11 rounded-2xl border-2 border-stone-900/15 bg-white text-center font-mono text-2xl font-bold outline-none transition focus:border-pine-600 focus:ring-2 focus:ring-pine-600/30 sm:h-16 sm:w-14 dark:border-white/15 dark:bg-night-soft" />
                  ))}
                </div>
                {otpError && <p role="alert" className="mt-3 text-[12px] font-semibold text-red-600">{otpError}</p>}
                <button onClick={verifyOtp} disabled={busy} className="btn-amber mx-auto mt-6 w-full max-w-sm !py-3.5 disabled:opacity-60">{busy ? <><Loader2 size={17} className="animate-spin" /> Verifying…</> : <>Verify & create account <ArrowRight size={16} /></>}</button>
                <p className="mt-3 text-[11px] text-stone-500">Didn't receive it? {resendIn > 0 ? <span className="font-mono font-bold">Resend in {resendIn}s</span> : <button onClick={() => { setResendIn(45); toast('info', 'OTP resent', 'A fresh code is on its way. Check your SMS inbox.'); }} className="font-bold text-pine-700 underline underline-offset-2 dark:text-amber-glow">Resend OTP</button>}</p>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* payment gate modal — account activates after OTP only once the fee is paid */}
        <PaymentModal
          open={payOpen}
          title="Activate your account"
          lines={[{ label: 'One-time registration fee', detail: 'OTP verified · account created · awaiting activation', amountUgx: feeSettings.registrationFee }]}
          ctaLabel={`Pay UGX ${feeSettings.registrationFee.toLocaleString('en-UG')} · Activate account`}
          onClose={() => { setPayOpen(false); navigate('/dashboard'); }}
          onPaid={() => { activateAccount('MTN MoMo'); toast('success', 'Welcome aboard!', 'Your account is live. Build your CV next — it doubles your shortlisting rate.'); afterPayment(); }}
        />

        {user && <p className="mt-4 text-center text-[12px] text-stone-500">Signed in as <strong>{user.email}</strong> · <button className="font-bold text-pine-700 underline dark:text-amber-glow" onClick={() => navigate('/dashboard')}>Go to dashboard</button></p>}

        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-stone-500"><Ticket size={13} /> Already registered? <Link to="/login" className="font-bold text-pine-800 underline underline-offset-2 dark:text-amber-glow">Sign in instead</Link></p>
      </div>
    </div>
  );
}
