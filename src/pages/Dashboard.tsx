import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Search, BadgeCheck, ArrowRight, Heart, CalendarClock, FileText, CreditCard, ShieldCheck, Bell, TrendingUp, Zap, CheckCircle2, Circle } from 'lucide-react';
import { useApp } from '../lib/store';
import { fmtUGX } from '../lib/data';
import CompletenessRing from '../components/CompletenessRing';
import Avatar from '../components/Avatar';
import PaymentModal from '../components/PaymentModal';
import { StatSkeleton } from '../components/Skeletons';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, activated, feeSettings, activateAccount, unlocked, favorites, meetings, payments, boosts, myProfileComplete, toast, allTeachers } = useApp();
  const [loading, setLoading] = useState(true);
  const [payOpen, setPayOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(t);
  }, []);

  const upcoming = meetings.filter((m) => m.status === 'confirmed' || m.status === 'proposed');
  const thisMonthSpend = payments.filter((p) => p.status === 'success').reduce((s, p) => s + p.amount, 0);
  const now = Date.now();
  const activeBoosts = Object.entries(boosts).filter(([, exp]) => new Date(exp).getTime() > now);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-40 w-full rounded-3xl" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[...Array(4)].map((_, i) => <StatSkeleton key={i} />)}</div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2"><div className="skeleton h-56 rounded-3xl" /><div className="skeleton h-56 rounded-3xl" /></div>
      </div>
    );
  }

  const isEducator = user && ['teacher', 'private_tutor', 'intern_volunteer'].includes(user.role);
  const myProfile = user && allTeachers.find((t) => t.email.toLowerCase() === user.email.toLowerCase());

  return (
    <div>
      {/* pending-payment gate */}
      {!activated && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5 flex flex-col items-start gap-3 rounded-3xl border-2 border-amber-glow bg-amber-glow/15 p-5 sm:flex-row sm:items-center">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-glow text-amber-950"><Lock size={22} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[16px] font-black">Activate your account, one time UGX {feeSettings.registrationFee.toLocaleString('en-UG')}</p>
            <p className="text-[11.5px] leading-snug text-stone-600 dark:text-stone-300">Your OTP is verified but payment hasn't landed yet. Full access, search results, contact unlocks, interviews, unlocks the moment your MTN/Airtel or card payment clears.</p>
          </div>
          <button onClick={() => setPayOpen(true)} className="btn-amber shrink-0 !py-3"><CreditCard size={16} /> Pay UGX {feeSettings.registrationFee.toLocaleString('en-UG')} now</button>
        </motion.div>
      )}

      {/* greeting */}
      <div className="card-surface relative overflow-hidden rounded-3xl">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-glow/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
          <Avatar name={user?.name ?? 'You'} hue={200} size={72} />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-black tracking-tight">Welcome, {user?.name.split(' ')[0]} 👋</h1>
            <p className="mt-1 text-[12px] text-stone-600 dark:text-stone-300">{activated ? 'Your account is fully active. Here is what is happening across your hiring pipeline.' : 'Almost there — complete activation to go live.'}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="chip capitalize">{user?.role.replace('_', ' ')}</span>
              <span className="chip">{user?.district}</span>
              {user?.organisation && <span className="chip">{user.organisation}</span>}
            </div>
            {myProfile && <Link className="btn-primary mt-3" to={'/teacher/' + myProfile.id}>View profile and boost</Link>}
          </div>
          <CompletenessRing value={myProfileComplete} size={84} stroke={8} label="CV complete" />
        </div>
      </div>

      {/* stat row */}
      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { icon: Heart, label: 'Shortlisted', value: favorites.length, sub: 'educators saved', action: () => navigate('/dashboard/shortlist') },
          { icon: BadgeCheck, label: 'Unlocked', value: unlocked.length, sub: 'permanent contacts', action: () => navigate('/dashboard/shortlist') },
          { icon: CalendarClock, label: 'Interviews', value: upcoming.length, sub: 'upcoming sessions', action: () => navigate('/dashboard/interviews') },
          { icon: CreditCard, label: 'Total spend', value: `$${thisMonthSpend.toFixed(0)}`, sub: `${payments.filter((p) => p.status === 'success').length} transactions`, action: () => navigate('/dashboard/billing') },
        ].map(({ icon: Icon, label, value, sub, action }) => (
          <button key={label} onClick={action} className="card-surface group rounded-2xl p-4 text-left transition hover:-translate-y-0.5">
            <Icon size={18} className="text-pine-600 transition group-hover:scale-110 dark:text-amber-glow" />
            <p className="mt-2 font-display text-2xl font-black tabular leading-none">{value}</p>
            <p className="mt-1 text-[10.5px] font-black uppercase tracking-wide text-stone-500">{label}</p>
            <p className="text-[9.5px] text-stone-400">{sub}</p>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        {/* pipeline / next steps */}
        <section className="card-surface rounded-3xl p-6" aria-labelledby="steps-h">
          <h2 id="steps-h" className="flex items-center gap-2 font-display text-lg font-bold"><TrendingUp size={18} className="text-pine-600 dark:text-amber-glow" /> Your activity at a glance</h2>
          <ol className="mt-4 space-y-0">
            {[
              { label: 'Account created & OTP verified', done: true },
              { label: `Registration fee paid (UGX ${feeSettings.registrationFee.toLocaleString('en-UG')})`, done: activated },
              { label: isEducator ? 'CV built & published' : 'Browse educators at your level', done: myProfileComplete >= 80 },
              { label: isEducator ? 'First recorded interview received' : 'Shortlist 3+ educators', done: favorites.length >= 3 },
              { label: isEducator ? 'Get your first verified review' : 'Unlock a contact & appoint', done: unlocked.length > 0 },
            ].map((step, i) => (
              <li key={i} className="relative flex items-start gap-3 pb-4">
                {i < 4 && <span aria-hidden="true" className={`absolute left-[10px] top-5 h-full w-0.5 ${step.done ? 'bg-emerald-500' : 'bg-stone-200 dark:bg-white/10'}`} />}
                {step.done ? <CheckCircle2 size={21} className="relative z-10 shrink-0 bg-white text-emerald-500 dark:bg-night-card" /> : <Circle size={21} className="relative z-10 shrink-0 bg-white text-stone-300 dark:bg-night-card dark:text-stone-600" />}
                <span className={`text-[12px] leading-snug ${step.done ? 'font-semibold text-stone-700 dark:text-stone-200' : 'text-stone-500'}`}>{step.label}</span>
              </li>
            ))}
          </ol>
          <Link to="/search" className="btn-primary mt-1 w-full !py-3"><Search size={16} /> {isEducator ? 'See how you appear in search' : 'Search educators now'} <ArrowRight size={14} /></Link>
        </section>

        {/* notifications + boosts */}
        <div className="space-y-5">
          <section className="card-surface rounded-3xl p-6" aria-labelledby="notif-h">
            <h2 id="notif-h" className="flex items-center gap-2 font-display text-lg font-bold"><Bell size={18} className="text-pine-600 dark:text-amber-glow" /> Recent notifications</h2>
            <ul className="mt-3 divide-y divide-stone-900/8 text-[11.5px] dark:divide-white/8">
              {[
                { icon: '⭐', text: "Sophia Nabirye (A Level Chemistry) confirmed your proposed interview slot for Friday 14:30", time: '2h ago' },
                { icon: '🔓', text: `Unlock receipt — TXN-${payments[1]?.id.slice(4)} · ${fmtUGX(5)} via Airtel Money`, time: 'Yesterday' },
                { icon: '🛡️', text: 'Your shortlist PDF export from 12 Oct is ready (DPPA data export)', time: '2 days ago' },
                { icon: '📣', text: 'Boost expiry reminder: “Term Pass” for Sarah Namuli ends in 11 days', time: '3 days ago' },
              ].map((n, i) => (
                <li key={i} className="flex items-start gap-2.5 py-2.5"><span aria-hidden="true">{n.icon}</span><span className="flex-1 leading-snug text-stone-700 dark:text-stone-300">{n.text}</span><span className="shrink-0 font-mono text-[9px] text-stone-400">{n.time}</span></li>
              ))}
            </ul>
          </section>

          {activeBoosts.length > 0 && (
            <section className="overflow-hidden rounded-3xl border border-amber-glow/45 bg-gradient-to-br from-amber-glow/20 to-transparent p-5" aria-labelledby="boost-h">
              <h2 id="boost-h" className="flex items-center gap-2 font-display text-[15px] font-black"><Zap size={16} className="text-amber-deep" /> Active visibility boosts</h2>
              {activeBoosts.slice(0, 2).map(([tid, exp]) => (
                <p key={tid} className="mt-2 flex items-center justify-between font-mono text-[11px] font-semibold"><span>{tid.toUpperCase()} · expires {new Date(exp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span><span className="text-amber-deep">+1000 rank</span></p>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* quick actions */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { to: '/dashboard/cv', icon: FileText, label: 'Build my CV' },
          { to: '/dashboard/shortlist', icon: Heart, label: 'My shortlist' },
          { to: '/dashboard/interviews', icon: CalendarClock, label: 'Interview room' },
          { to: '/dashboard/settings', icon: ShieldCheck, label: 'Privacy & security' },
        ].map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-1.5 rounded-2xl border border-stone-900/10 bg-white py-4 text-[11px] font-extrabold transition hover:-translate-y-0.5 hover:border-pine-500 dark:border-white/10 dark:bg-night-card"><Icon size={19} className="text-pine-700 dark:text-amber-glow" />{label}</Link>
        ))}
      </div>

      <button onClick={() => toast('info', 'DPPA export', "A machine readable archive of everything we hold about you has been queued. Check support@teacherfinder.ug, delivered within 14 days.")} className="mt-4 w-full rounded-2xl border border-dashed border-stone-300 py-3 text-[11px] font-bold text-stone-500 transition hover:border-pine-500 hover:text-pine-800 dark:border-white/15 dark:hover:text-pine-200">Download my data (DPPA 2019 right to access)</button>

      <PaymentModal
        open={payOpen}
        title="Activate your account"
        lines={[{ label: 'One-time registration fee', detail: 'OTP verified · full marketplace access', amountUgx: feeSettings.registrationFee }]}
        ctaLabel={`Pay UGX ${feeSettings.registrationFee.toLocaleString('en-UG')} · Activate`}
        onClose={() => setPayOpen(false)}
        onPaid={(method) => { activateAccount(method); }}
      />
    </div>
  );
}
