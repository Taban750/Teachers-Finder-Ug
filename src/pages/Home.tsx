import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, ShieldCheck, Users, Star, BadgeCheck, ArrowRight, CheckCircle2, Quote, Sparkles, CreditCard, Video, FileText, TrendingUp, Zap, Baby, BookOpen, Microscope, GraduationCap } from 'lucide-react';
import { ALL_DISTRICTS, LEVEL_META, SCHOOLS, SEED_TEACHERS, TESTIMONIALS, type Level, fmtUGX } from '../lib/data';
import { useApp } from '../lib/store';
import TeacherCard from '../components/TeacherCard';
import { getVerifiedEducatorCount } from '../lib/supabase';

const LEVEL_ICONS: Record<Level, typeof Baby> = { nursery: Baby, primary: BookOpen, secondary: Microscope, university: GraduationCap };

export default function Home() {
  const { feeSettings } = useApp();
  const navigate = useNavigate();
  const [level, setLevel] = useState<Level>('secondary');
  const [subject, setSubject] = useState('');
  const [district, setDistrict] = useState('');
  const [verifiedCount, setVerifiedCount] = useState<number | null>(null);
  const count = { educators: verifiedCount ?? SEED_TEACHERS.filter((t) => t.verified).length, unlocks: 0, schools: SCHOOLS.length };

  useEffect(() => {
    const controller = new AbortController();
    getVerifiedEducatorCount(controller.signal).then((value) => {
      if (!controller.signal.aborted) setVerifiedCount(value);
    }).catch(() => { /* Keep the demo count when the directory is unavailable. */ });
    return () => controller.abort();
  }, []);

  const featured = SEED_TEACHERS.filter((t) => t.rating >= 4.8).slice(0, 3);

  const doSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ level });
    if (subject.trim()) params.set('q', subject.trim());
    if (district) params.set('district', district);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="overflow-hidden">
      {/* ══════════ HERO ══════════ */}
      <section className="relative bg-pine-950 topo-lines text-paper">
        <img src="/images/hero-classroom.jpg" alt="Ugandan learners in a secondary school classroom" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.32]" style={{ maskImage: 'linear-gradient(to bottom, black 40%, transparent 100%)' }} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-pine-950/85 via-pine-950/45 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-glow/40 bg-amber-glow/10 px-3.5 py-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-amber-glow">
                <Sparkles size={12} /> Uganda's #1 educator marketplace
              </span>
              <h1 className="mt-5 font-display text-[2.6rem] font-black leading-[1.02] tracking-tight sm:text-6xl xl:text-[4.2rem]">
                Find the right<br />
                <span className="relative inline-block text-amber-glow">teacher<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 14" fill="none" aria-hidden="true"><path d="M4 9c60-5 130-6 292 0" stroke="#f2b53a" strokeWidth="5" strokeLinecap="round" opacity="0.55"/></svg></span>,<br />
                not just any teacher.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-pine-100 sm:text-lg">
                Search educators across Uganda, from nursery to university. Request video meetings and unlock contact details for {fmtUGX(feeSettings.unlockFee)}.
              </p>
            </motion.div>

            {/* search card */}
            <motion.form
              onSubmit={doSearch}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-7 rounded-2xl border border-white/15 bg-night-card/85 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-md"
              role="search"
              aria-label="Search educators"
            >
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {(Object.keys(LEVEL_META) as Level[]).map((l) => {
                  const Icon = LEVEL_ICONS[l];
                  const active = level === l;
                  return (
                    <button key={l} type="button" onClick={() => setLevel(l)} aria-pressed={active} className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-extrabold transition sm:text-[12px] ${active ? 'bg-amber-glow text-amber-950 shadow-[var(--shadow-glow)]' : 'text-pine-100 hover:bg-white/10'}`}>
                      <Icon size={14} /> {LEVEL_META[l].short}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-12">
                <div className="flex items-center rounded-xl border border-white/12 bg-night-soft sm:col-span-5">
                  <Search size={16} className="ml-3 shrink-0 text-pine-300" />
                  <label className="sr-only" htmlFor="hero-q">Subject or keyword</label>
                  <input id="hero-q" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject, name or keyword…" className="h-12 w-full bg-transparent px-2 text-[13.5px] text-paper outline-none placeholder:text-pine-300" />
                </div>
                <div className="flex items-center rounded-xl border border-white/12 bg-night-soft sm:col-span-4">
                  <MapPin size={16} className="ml-3 shrink-0 text-pine-300" />
                  <label className="sr-only" htmlFor="hero-d">District</label>
                  <select id="hero-d" value={district} onChange={(e) => setDistrict(e.target.value)} className="h-12 w-full bg-transparent px-2 text-[13.5px] text-paper outline-none">
                    <option value="" className="text-pine-950">All 134 districts</option>
                    {ALL_DISTRICTS.map(({ district: d }) => <option key={d} value={d} className="text-pine-950">{d}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn-amber h-12 sm:col-span-3">Search <ArrowRight size={16} /></button>
              </div>
            </motion.form>

            {/* trust row */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-pine-200">
              <span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-amber-glow" /> ID & certificate verified</span>
              <span className="flex items-center gap-1.5"><Video size={13} className="text-amber-glow" /> Recorded platform interviews</span>
              <span className="flex items-center gap-1.5"><CreditCard size={13} className="text-amber-glow" /> Pay with MTN MoMo, Airtel, card</span>
            </div>
          </div>

          {/* right stats panel */}
          <div className="mt-10 hidden lg:col-span-5 lg:mt-0 lg:flex lg:flex-col lg:justify-center">
            <div className="grid grid-cols-2 gap-3">
              {[
                { n: count.educators.toLocaleString(), l: verifiedCount === null ? 'Verified demo profiles' : 'Verified educators', icon: Users },
                { n: SEED_TEACHERS.length.toLocaleString(), l: 'Demo profiles', icon: BadgeCheck },
                { n: count.schools.toLocaleString(), l: 'Schools in examples', icon: ShieldCheck },
                { n: '4.8', l: 'Example rating', icon: Star },
              ].map(({ n, l, icon: Icon }) => (
                <div key={l} className="rounded-2xl border border-white/12 bg-night-card/80 p-5 backdrop-blur">
                  <Icon size={18} className="text-amber-glow" />
                  <p className="mt-2 font-display text-[26px] font-black tabular leading-none">{n}</p>
                  <p className="mt-1 text-[10.5px] font-bold uppercase tracking-wide text-pine-200">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-2xl border border-amber-glow/30 bg-gradient-to-br from-amber-glow/15 to-transparent p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-glow">Example placements</p>
              <ul className="mt-2 space-y-1.5 text-[11.5px] font-medium text-pine-100">
                <li>• Greenhill Academy appointed 2 A-Level Physics teachers — Ntinda</li>
                <li>• St. Noa Covenant PS shortlisted 4 PLE Math tutors — Wakiso</li>
                <li>• 214 parents booked PLE crash-course tutors ahead of PLE 2026</li>
              </ul>
            </div>
          </div>
        </div>

        {/* school marquee */}
        <div className="relative border-t border-white/10 py-3">
          <div className="flex overflow-hidden" aria-hidden="true">
            <div className="animate-marquee flex shrink-0 items-center gap-10 whitespace-nowrap pr-10">
              {[...SCHOOLS, ...SCHOOLS].map((s, i) => (
                <span key={i} className="text-[12px] font-black uppercase tracking-[0.14em] text-pine-300">{s}<span className="ml-10 text-amber-glow">✦</span></span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ CATEGORIES ══════════ */}
      <section className="mx-auto max-w-7xl px-4 py-14" aria-labelledby="cat-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Browse by level</p>
            <h2 id="cat-heading" className="mt-1.5 font-display text-3xl font-black tracking-tight sm:text-4xl">Four levels. Every classroom.</h2>
          </div>
          <Link to="/search" className="btn-ghost !py-2.5 text-[12px]">View all educators <ArrowRight size={14} /></Link>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(LEVEL_META) as Level[]).map((l) => {
            const Icon = LEVEL_ICONS[l];
            const meta = LEVEL_META[l];
            return (
              <Link key={l} to={`/search?level=${l}`} className="group relative h-64 overflow-hidden rounded-3xl border border-stone-900/10 shadow-[var(--shadow-card)] focus-visible:ring-4 focus-visible:ring-amber-glow dark:border-white/10">
                <img src={meta.image} alt={meta.label} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-pine-950/95 via-pine-950/40 to-pine-950/5" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl text-pine-950" style={{ background: meta.accent }}>
                    <Icon size={18} />
                  </span>
                  <p className="mt-2 font-display text-lg font-black text-paper">{meta.short}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-pine-100">{meta.blurb}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ══════════ FEATURED EDUCATORS ══════════ */}
      <section className="border-y border-stone-900/8 bg-paper-dim py-14 dark:border-white/8 dark:bg-night-soft" aria-labelledby="feat-heading">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow"><Zap size={12} /> Highest-rated this term</p>
              <h2 id="feat-heading" className="mt-1.5 font-display text-3xl font-black tracking-tight sm:text-4xl">Educators schools love</h2>
            </div>
            <Link to="/search" className="btn-ghost !py-2.5 text-[12px]">Search all 9,800+ <ArrowRight size={14} /></Link>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((t) => <TeacherCard key={t.id} teacher={t} />)}
          </div>
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="mx-auto max-w-7xl px-4 py-16" aria-labelledby="hiw-heading">
        <p className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Three steps</p>
        <h2 id="hiw-heading" className="mt-2 text-center font-display text-3xl font-black tracking-tight sm:text-4xl">Hire in a week, not a term</h2>
        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-pine-300 md:block dark:border-pine-700" aria-hidden="true" />
          {[
            { n: '01', icon: Search, title: 'Search & shortlist', text: 'Filter 9,800+ verified educators by level, subject, district, experience, mode and rating. Shortlist with one tap.' },
            { n: '02', icon: Video, title: 'Interview on record', text: 'Propose a slot, meet on our recorded platform call, and both sides review the recording privately before deciding.' },
            { n: '03', icon: BadgeCheck, title: 'Unlock & appoint', text: `Pay ${fmtUGX(feeSettings.unlockFee)} to permanently unlock their phone and email. Yours forever. Go hire them.` },
          ].map(({ n, icon: Icon, title, text }) => (
            <div key={n} className="relative rounded-3xl border border-stone-900/10 bg-white p-6 text-center shadow-[var(--shadow-card)] dark:border-white/10 dark:bg-night-card">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-pine-800 font-display text-lg font-black text-amber-glow dark:bg-amber-glow dark:text-amber-950">{n}</div>
              <Icon size={22} className="mx-auto mt-4 text-pine-600 dark:text-pine-300" />
              <h3 className="mt-2 font-display text-lg font-bold">{title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-stone-600 dark:text-stone-300">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ PRICING STRIP ══════════ */}
      <section className="bg-pine-950 py-14 text-paper" aria-labelledby="price-heading">
        <div className="mx-auto max-w-7xl px-4 lg:grid lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-glow">Transparent pricing</p>
            <h2 id="price-heading" className="mt-2 font-display text-3xl font-black tracking-tight sm:text-4xl">Cheaper than<br />one bad hire.</h2>
            <p className="mt-3 text-[13px] leading-relaxed text-pine-200">One UGX 10,000 registration, UGX 10,000 per permanent contact unlock, and optional boosts for educators who want to rank first. No subscriptions, no hidden fees.</p>
            <Link to="/pricing" className="btn-amber mt-5">See full pricing <ArrowRight size={15} /></Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:col-span-8 lg:mt-0">
            {[
              { tag: 'Everyone', price: feeSettings.registrationFee, name: 'Registration', desc: 'One-time account fee. Includes OTP-verified mobile, profile & CV builder, recorded interviews, reviews.', cta: 'Register now', to: '/register' },
              { tag: 'Per educator', price: feeSettings.unlockFee, name: 'Contact Unlock', desc: 'Permanent phone + email access for one educator profile. Yours forever, re-viewable anytime.', cta: 'Find teachers', to: '/search', hot: true },
              { tag: 'Educators', price: 11100, name: 'Visibility Boost', desc: 'Rank above everyone at your level & district. Spotlight 7 days UGX 11,100 · Momentum 30 days UGX 37,000 · Term Pass $25.', cta: 'Boost your profile', to: '/register' },
            ].map((p) => (
              <div key={p.name} className={`relative flex flex-col rounded-3xl border p-5 ${p.hot ? 'border-amber-glow/60 bg-gradient-to-b from-amber-glow/15 to-transparent shadow-[var(--shadow-glow)]' : 'border-white/12 bg-white/5'}`}>
                {p.hot && <span className="absolute -top-2.5 left-4 rounded-full bg-amber-glow px-2.5 py-0.5 text-[9.5px] font-black uppercase tracking-wider text-amber-950">Most popular</span>}
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-pine-300">{p.tag}</p>
                <p className="mt-2 font-display text-4xl font-black tabular">UGX {p.price.toLocaleString('en-UG')}<span className="ml-1 align-middle font-sans text-[11px] font-semibold text-pine-300">per package</span></p>
                <p className="mt-1 font-display text-base font-bold text-paper">{p.name}</p>
                <p className="mt-1.5 flex-1 text-[11.5px] leading-relaxed text-pine-200">{p.desc}</p>
                <Link to={p.to} className={`mt-4 rounded-xl py-2.5 text-center text-[12px] font-extrabold ${p.hot ? 'bg-amber-glow text-amber-950 hover:brightness-105' : 'border border-white/25 text-paper hover:bg-white/10'} transition`}>{p.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ TESTIMONIALS ══════════ */}
      <section className="mx-auto max-w-7xl px-4 py-16" aria-labelledby="test-heading">
        <p className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Wall of love</p>
        <h2 id="test-heading" className="mt-2 text-center font-display text-3xl font-black tracking-tight sm:text-4xl">30,000+ connections and counting</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-3xl border border-stone-900/10 bg-white p-5 shadow-[var(--shadow-card)] dark:border-white/10 dark:bg-night-card">
              <Quote size={22} className="text-amber-deep dark:text-amber-glow" aria-hidden="true" />
              <div className="mt-2 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={13} className="fill-amber-400 text-amber-500" />)}
              </div>
              <blockquote className="mt-2.5 flex-1 text-[12px] leading-relaxed text-stone-700 dark:text-stone-300">“{t.text}”</blockquote>
              <figcaption className="mt-4 border-t border-stone-900/10 pt-3 dark:border-white/10">
                <p className="text-[12px] font-extrabold">{t.name}</p>
                <p className="text-[10.5px] text-stone-500">{t.org}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* educator CTA band */}
        <div className="relative mt-12 overflow-hidden rounded-3xl border border-stone-900/10 bg-white shadow-[var(--shadow-card)] dark:border-white/10 dark:bg-night-card">
          <img src="/images/secondary.jpg" alt="Ugandan secondary school science laboratory" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-pine-950/95 via-pine-950/70 to-pine-950/10" />
          <div className="relative max-w-lg p-7 sm:p-9">
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-glow"><FileText size={12} /> For educators</p>
            <h3 className="mt-2 font-display text-2xl font-black leading-tight text-paper sm:text-3xl">Your next classroom is one profile away.</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-pine-100">Build a verified profile, auto-generate a professional CV in minutes, and get discovered by 1,600+ schools actively hiring.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/register" className="btn-amber">Create your profile · UGX {feeSettings.registrationFee.toLocaleString('en-UG')}</Link>
              <Link to="/how-it-works" className="rounded-xl border border-white/30 px-4 py-2.5 text-[12.5px] font-bold text-paper transition hover:bg-white/10">How it works</Link>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] font-semibold text-pine-200">
              <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-amber-glow" /> Blue verified badge</span>
              <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-amber-glow" /> CV generator, 3 templates</span>
              <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-amber-glow" /> Boosts from UGX 11,100</span>
              <span className="flex items-center gap-1"><TrendingUp size={12} className="text-amber-glow" /> 76% profile-view uplift</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
