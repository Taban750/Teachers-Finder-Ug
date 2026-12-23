import { Link } from 'react-router-dom';
import { Check, X, Zap, ArrowRight, ShieldCheck, CreditCard, HelpCircle } from 'lucide-react';
import { useApp } from '../lib/store';
import { BOOST_PACKAGES, fmtUGX } from '../lib/data';

export default function Pricing() {
  const { feeSettings, boostPackages } = useApp();
  const packages = boostPackages.length ? boostPackages : BOOST_PACKAGES;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Pricing & fees</p>
      <h1 className="mt-2 text-center font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">Honest fees.<br />No subscriptions.</h1>
      <p className="mx-auto mt-3 max-w-lg text-center text-[13px] text-stone-600 dark:text-stone-300">All prices are in Uganda shillings (UGX). All payments via MTN MoMo, Airtel Money, Visa/Mastercard or bank transfer through Flutterwave.</p>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {/* registration */}
        <div className="card-surface flex flex-col rounded-3xl p-7">
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-pine-600 dark:text-pine-300">Everyone</p>
          <h2 className="mt-1.5 font-display text-2xl font-black">Registration</h2>
          <p className="mt-3 font-display text-5xl font-black tabular">UGX {feeSettings.registrationFee.toLocaleString('en-UG')}<span className="block font-sans text-[11px] font-bold text-stone-500">one-time · one-time fee</span></p>
          <ul className="mt-5 flex-1 space-y-2.5 text-[12.5px]">
            {['OTP-verified account (SMS + email)', 'Role-specific dashboard', 'CV builder — 3 PDF templates', 'Shortlisting & recorded interviews', 'Reviews & ratings', 'Priority support during PLE/UCE/UACE season'].map((f) => <li key={f} className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />{f}</li>)}
          </ul>
          <Link to="/register" className="btn-primary mt-6 w-full !py-3">Register now <ArrowRight size={15} /></Link>
        </div>

        {/* unlock — featured */}
        <div className="relative flex flex-col rounded-3xl border-2 border-amber-glow bg-gradient-to-b from-amber-glow/12 to-transparent p-7 shadow-[var(--shadow-glow)]">
          <span className="absolute -top-3.5 left-6 rounded-full bg-amber-glow px-4 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-amber-950">Most popular</span>
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow">Per educator</p>
          <h2 className="mt-1.5 font-display text-2xl font-black">Contact Unlock</h2>
          <p className="mt-3 font-display text-5xl font-black tabular">UGX {feeSettings.unlockFee.toLocaleString('en-UG')}<span className="block font-sans text-[11px] font-bold text-stone-500">per educator · permanent · per educator</span></p>
          <ul className="mt-5 flex-1 space-y-2.5 text-[12.5px]">
            {['Direct phone number + email', 'Yours forever — re-view anytime', 'Full downloadable CV (PDF)', 'Complete work history & referee notes', 'Refund within 14 days if unreachable or misrepresented'].map((f) => <li key={f} className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />{f}</li>)}
            <li className="flex items-start gap-2 text-stone-500"><X size={15} className="mt-0.5 shrink-0 text-red-400" />No limit on how many educators you unlock</li>
          </ul>
          <Link to="/search" className="btn-amber mt-6 w-full !py-3">Find an educator <ArrowRight size={15} /></Link>
        </div>

        {/* boosts */}
        <div className="card-surface flex flex-col rounded-3xl p-7">
          <p className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow"><Zap size={12} /> For educators</p>
          <h2 className="mt-1.5 font-display text-2xl font-black">Visibility Boost</h2>
          <p className="mt-1 text-[11.5px] text-stone-500">Boosts increase profile visibility to employers and people seeking vacancies. They do not guarantee employment.</p>
          <div className="mt-4 flex-1 space-y-3">
            {packages.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border border-stone-900/10 p-3.5 transition hover:border-amber-glow dark:border-white/10">
                <div>
                  <p className="text-[12.5px] font-extrabold">{p.name}</p>
                  <p className="text-[10.5px] text-stone-500">{p.tagline}</p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-wide text-pine-600 dark:text-pine-300">{p.reach}</p>
                </div>
                <p className="font-display text-2xl font-black tabular">UGX {p.price.toLocaleString('en-UG')}</p>
              </div>
            ))}
          </div>
          <Link to="/register" className="btn-primary mt-6 w-full !py-3">Become an educator <ArrowRight size={15} /></Link>
        </div>
      </div>

      <section className="card-surface mt-5 rounded-3xl p-6">
        <h2 className="font-display text-2xl font-bold">Google Meet video meeting</h2>
        <p className="mt-2 text-lg font-bold">{fmtUGX(feeSettings.meetingFee)} per meeting</p>
        <p className="mt-1 text-sm text-stone-500">Schedule a meeting and use the demo checkout to unlock its Meet link.</p>
      </section>
      {/* fine print grid */}
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-stone-900/10 p-5 text-[12px] leading-relaxed dark:border-white/10">
          <CreditCard size={18} className="text-pine-600 dark:text-amber-glow" />
          <p className="mt-2 font-extrabold">What payment methods?</p>
          <p className="mt-1 text-stone-600 dark:text-stone-300">MTN MoMo (*165#), Airtel Money (*185#), Visa, Mastercard and direct bank transfer — all via Flutterwave. Mobile-money prompts arrive within seconds; transfers reconcile in under 5 minutes.</p>
        </div>
        <div className="rounded-2xl border border-stone-900/10 p-5 text-[12px] leading-relaxed dark:border-white/10">
          <ShieldCheck size={18} className="text-pine-600 dark:text-amber-glow" />
          <p className="mt-2 font-extrabold">Refund policy</p>
          <p className="mt-1 text-stone-600 dark:text-stone-300">Contact unlocks refundable for 14 days if the educator is unreachable or credentials were misrepresented. Boosts are non-refundable once activated. Registration is non-refundable after account activation.</p>
        </div>
        <div className="rounded-2xl border border-stone-900/10 p-5 text-[12px] leading-relaxed dark:border-white/10">
          <HelpCircle size={18} className="text-pine-600 dark:text-amber-glow" />
          <p className="mt-2 font-extrabold">Need an invoice?</p>
          <p className="mt-1 text-stone-600 dark:text-stone-300">Schools and NGOs can get VAT invoices and pay by LPO. Email <a className="font-bold text-pine-700 underline dark:text-amber-glow" href="mailto:accounts@teacherfinder.ug">accounts@teacherfinder.ug</a> with your LPO number — we respond within one business day.</p>
        </div>
      </div>

      {/* FAQ teaser */}
      <p className="mt-10 text-center text-[12.5px] text-stone-500">More questions? <Link to="/faq" className="font-bold text-pine-800 underline underline-offset-2 dark:text-amber-glow">Read the full FAQ</Link> or <Link to="/contact" className="font-bold text-pine-800 underline underline-offset-2 dark:text-amber-glow">talk to our Kampala desk</Link>.</p>
    </div>
  );
}
