import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Video, FileText, Zap, ArrowRight, ShieldCheck, MessageSquare, CreditCard, Star, LockKeyhole } from 'lucide-react';
import { useApp } from '../lib/store';
import { fmtUGX } from '../lib/data';

export default function HowItWorks() {
  const { feeSettings } = useApp();
  const employerSteps = [
    { icon: Search, title: 'Search by level & subject', text: 'Pick Nursery, Primary, Secondary or University — search is isolated per level, so results are never mixed. Filter by district, subject, experience, mode, availability and rating.' },
    { icon: SlidersHorizontal, title: 'Shortlist verified educators', text: 'Every profile carries verified badges, completeness scores and ranked reviews. Tap the heart to build your shortlist — schools average 4.2 shortlisted candidates per vacancy.' },
    { icon: Video, title: 'Meet on a recorded call', text: 'Propose a slot in-platform. The educator confirms, you both join the recorded room, and the recording stays private between you, them and platform admins.' },
    { icon: LockKeyhole, title: 'Unlock & appoint', text: `Pay ${fmtUGX(feeSettings.unlockFee)} to permanently unlock their phone and email. Interview, check references, appoint — that's it.` },
  ];
  const educatorSteps = [
    { icon: FileText, title: 'Register for UGX 10,000', text: 'Choose Teacher, Private Tutor or Intern — verify your phone by OTP, pay the one-time fee, and your account activates instantly.' },
    { icon: ShieldCheck, title: 'Build & verify', text: 'Upload your ID and certificates, complete the multi-step profile with autosave, and let our Kampala desk verify you within 24–48 hours for the blue badge.' },
    { icon: Star, title: 'Get discovered', text: 'Strong completeness, ratings and fresh activity move you up the ranking. Want the top spot? Boost your profile from UGX 11,100 for a full week of visibility.' },
    { icon: MessageSquare, title: 'Interview, get hired', text: 'Receive recorded-interview requests from real schools and parents, chat in-platform, and get reviewed after every completed engagement.' },
  ];
  const flow = (steps: typeof employerSteps, label: string) => (
    <div>
      <h2 className="font-display text-2xl font-black tracking-tight">{label}</h2>
      <ol className="mt-5 space-y-3">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="flex items-start gap-4 rounded-2xl border border-stone-900/10 bg-white p-4 dark:border-white/10 dark:bg-night-card">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><Icon size={20} /></span>
            <div>
              <p className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow">Step {i + 1}</p>
              <p className="text-[13.5px] font-extrabold">{title}</p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-stone-600 dark:text-stone-300">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">How it works</p>
      <h1 className="mt-2 max-w-2xl font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">Hire with evidence,<br />in about a week.</h1>
      <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-stone-600 dark:text-stone-300">No blind hiring. No lost phone numbers in WhatsApp groups. A structured, recorded, affordable path from “we need a teacher” to “welcome to the department.”</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {flow(employerSteps, 'For schools, parents & employers')}
        {flow(educatorSteps, 'For teachers, tutors & interns')}
      </div>

      {/* ranking explainer */}
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="card-surface rounded-3xl p-6 lg:col-span-7">
          <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow"><Zap size={12} /> Transparent ranking</p>
          <h2 className="mt-2 font-display text-2xl font-black">The five signals that order search results</h2>
          <ol className="mt-4 space-y-2 text-[12.5px]">
            {[['Active visibility boost', 'Paid Spotlight / Momentum / Term Pass — always labelled Boosted, never hidden. Boosts do not guarantee employment; they simply surface your profile to more schools, parents and employers actively searching for vacancies.', '1000'], ['Availability status', 'Available now beats open-to-offers beats not seeking', '240 / 130 / 0'], ['Profile completeness', 'Photo, bio, certificates, subjects, current school, languages', '×1.6 per %'], ['Rating & reputation', 'Average star rating plus review volume, anti-gaming weighted', '×34 per star'], ['Recent activity', 'Signed in today ranks above dormant profiles', 'up to +40']].map(([signal, desc, weight], i) => (
              <li key={signal as string} className="flex items-center gap-3 rounded-xl border border-stone-900/8 bg-paper p-3 dark:border-white/8 dark:bg-night-soft">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-pine-800 font-mono text-[11px] font-black text-amber-glow dark:bg-amber-glow dark:text-amber-950">{i + 1}</span>
                <span className="flex-1"><strong>{signal as string}</strong><span className="block text-[10.5px] text-stone-500">{desc as string}</span></span>
                <span className="font-mono text-[10px] font-bold text-pine-700 dark:text-pine-300">{weight as string}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="card-surface rounded-3xl p-6">
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow"><CreditCard size={12} /> Simple fees</p>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              <li className="flex items-center justify-between border-b border-stone-900/8 pb-2 dark:border-white/8"><span>Registration (one-time)</span><strong className="font-mono">UGX {feeSettings.registrationFee.toLocaleString('en-UG')} one-time fee</strong></li>
              <li className="flex items-center justify-between border-b border-stone-900/8 pb-2 dark:border-white/8"><span>Contact unlock (per educator, forever)</span><strong className="font-mono">UGX {feeSettings.unlockFee.toLocaleString('en-UG')} per educator</strong></li>
              <li className="flex items-center justify-between border-b border-stone-900/8 pb-2 dark:border-white/8"><span>Visibility boost · 7 / 30 / 90 days</span><strong className="font-mono">UGX 11,100 · UGX 37,000 · UGX 92,500</strong></li>
              <li className="flex items-center justify-between"><span>Browsing and reviewing</span><strong className="font-mono text-emerald-600 dark:text-emerald-400">FREE</strong></li>
            </ul>
            <Link to="/pricing" className="btn-ghost mt-4 w-full !py-2.5 text-[12px]">Full pricing details <ArrowRight size={13} /></Link>
          </div>
          <div className="rounded-3xl border border-sky-600/25 bg-sky-50 p-5 text-[12px] leading-relaxed text-sky-900 dark:bg-sky-950/30 dark:text-sky-200">
            <p className="flex items-center gap-2 font-black"><ShieldCheck size={15} /> Why recorded interviews?</p>
            <p className="mt-1">Uganda's Education ministry encourages due diligence in hiring. Our recorded room means panels can re-watch answers, boards can ratify remotely, and both sides know exactly what was said — stored privately for 180 days, then permanently auto-deleted.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
