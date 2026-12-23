import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck, MapPin, Star, Lock, Phone, Mail, CalendarClock, Heart, Share2, ShieldCheck,
  Briefcase, GraduationCap, Languages, FileText, MessageSquare, Send, Zap, ChevronRight, Check, X, Info,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import CompletenessRing from '../components/CompletenessRing';
import PaymentModal from '../components/PaymentModal';
import BookingModal from '../components/BookingModal';
import { ProfileSkeleton } from '../components/Skeletons';
import { fmtUGX, isBoosted, rankScore, roleLabel, statusMeta } from '../lib/data';
import { useApp } from '../lib/store';

export default function TeacherProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { allTeachers, unlocked, favorites, toggleFavorite, unlockContact, feeSettings, toast, user, sendMessage, messages, meetings, reviewsGiven, boosts, buyBoost, boostPackages } = useApp();
  const [loading, setLoading] = useState(true);
  const [payOpen, setPayOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [boostOpen, setBoostOpen] = useState(false);
  const [boostId, setBoostId] = useState('boost-7');
  const selectedBoost = boostPackages.find((p) => p.id === boostId) ?? boostPackages[0];

  const teacher = allTeachers.find((t) => t.id === id);
  const isUnlocked = !!teacher && unlocked.includes(teacher.id);
  const now = useMemo(() => Date.now(), []);
  const boosted = teacher ? (isBoosted(teacher) || (!!boosts[teacher.id] && new Date(boosts[teacher.id]).getTime() > now)) : false;
  const fav = teacher ? favorites.includes(teacher.id) : false;
  const thread = teacher ? (messages[teacher.id] ?? []) : [];
  const myMeeting = teacher ? meetings.find((m) => m.teacherId === teacher.id) : undefined;
  const myReview = teacher ? reviewsGiven[teacher.id] : undefined;

  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 800);
    return () => window.clearTimeout(t);
  }, [id]);

  useEffect(() => { if (teacher) document.title = `${teacher.name} — ${teacher.subjects[0]} Teacher in ${teacher.district} | Teacher Finder UG`; }, [teacher]);

  const reviewDistribution = useMemo(() => teacher ? [
    { stars: 5, pct: Math.min(96, Math.round(teacher.rating * 18)) },
    { stars: 4, pct: 12 },
    { stars: 3, pct: 4 },
    { stars: 2, pct: 1 },
    { stars: 1, pct: 1 },
  ] : [], [teacher]);

  if (loading) return <ProfileSkeleton />;
  if (!teacher) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <X size={44} className="mx-auto text-stone-300 dark:text-stone-600" />
        <h1 className="mt-4 font-display text-2xl font-black">Profile not found</h1>
        <p className="mt-2 text-sm text-stone-500">This educator profile may have been removed or the link is incorrect.</p>
        <Link to="/search" className="btn-primary mt-6">Browse verified educators</Link>
      </div>
    );
  }

  const st = statusMeta(teacher.status);
  const isOwner = user?.email === teacher.email;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: `${teacher.name} — Teacher Finder UG`, url }); return; }
      throw new Error('no share');
    } catch {
      await navigator.clipboard.writeText(url).catch(() => undefined);
      setCopied(true);
      toast('info', 'Link copied', 'Profile link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const tryMessage = () => {
    const res = sendMessage(teacher.id, draft);
    if (res.ok) { setDraft(''); } else { toast('error', 'Message blocked by safety filter', res.reason); }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-pine-700 dark:hover:text-pine-300">Home</Link><ChevronRight size={12} />
        <Link to="/search" className="hover:text-pine-700 dark:hover:text-pine-300">Educators</Link><ChevronRight size={12} />
        <Link to={`/search?level=${teacher.level}`} className="capitalize hover:text-pine-700 dark:hover:text-pine-300">{teacher.level}</Link><ChevronRight size={12} />
        <span className="text-pine-800 dark:text-pine-200">{teacher.name}</span>
      </nav>

      {/* hero card */}
      <div className="relative mt-4 overflow-hidden rounded-3xl border border-stone-900/10 bg-gradient-to-br from-pine-900 via-pine-950 to-night text-paper shadow-[var(--shadow-lift)] dark:border-white/10">
        {boosted && (
          <div className="absolute right-0 top-0 flex items-center gap-1.5 rounded-bl-2xl bg-amber-glow px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-amber-950"><Zap size={12} strokeWidth={3} /> Boosted profile</div>
        )}
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12">
          <div className="flex items-start gap-5 lg:col-span-8">
            <Avatar name={teacher.name} hue={teacher.hue} size={104} className="ring-4 ring-amber-glow/40" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-black leading-tight sm:text-[2rem]">
                {teacher.name}
                {teacher.verified && <BadgeCheck size={21} className="mb-1 ml-1.5 inline text-sky-400" aria-label="Verified by an administrator" />}
              </h1>
              <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.12em] text-amber-glow">{roleLabel(teacher.role)} · {teacher.level} level</p>
              <p className="mt-2 max-w-md text-[13px] leading-snug text-pine-100">{teacher.title}</p>
              {teacher.currentSchool && <p className="mt-1 text-[11px] text-pine-200">Currently teaching at {teacher.currentSchool}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-pine-200">
                <span className="flex items-center gap-1.5"><MapPin size={13} className="text-amber-glow" />{teacher.district} ({teacher.region})</span>
                <span className="flex items-center gap-1.5"><Briefcase size={13} className="text-amber-glow" />{teacher.experience} years experience</span>
                <span className="flex items-center gap-1.5"><Languages size={13} className="text-amber-glow" />{teacher.languages.join(' · ')}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${st.cls}`}><span className="h-1.5 w-1.5 rounded-full" style={{ background: st.dot }} />{st.label}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-pine-100">{teacher.mode}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-pine-100">Member since {teacher.joined}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 border-t border-white/10 pt-5 lg:col-span-4 lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="flex items-center gap-5">
              <div className="text-center">
                <p className="flex items-center justify-center gap-1 font-display text-3xl font-black tabular">{teacher.rating.toFixed(1)}<Star size={17} className="fill-amber-400 text-amber-400" /></p>
                <p className="text-[10px] font-bold uppercase tracking-wide text-pine-200">{teacher.reviews} reviews</p>
              </div>
              <CompletenessRing value={teacher.completeness} size={76} stroke={8} label="Profile" />
            </div>
            <div className="flex w-full gap-2 lg:w-auto">
              <button onClick={share} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/25 text-[12px] font-bold transition hover:bg-white/10 lg:flex-none lg:px-4">{copied ? <Check size={15} /> : <Share2 size={15} />}{copied ? 'Copied!' : 'Share'}</button>
              <button onClick={() => toggleFavorite(teacher.id)} aria-pressed={fav} aria-label={fav ? 'Remove from shortlist' : 'Add to shortlist'} className="flex h-11 w-12 items-center justify-center rounded-xl border border-white/25 transition hover:bg-white/10"><Heart size={17} className={fav ? 'fill-red-400 text-red-400' : ''} /></button>
            </div>
            {isOwner && <span className="font-mono text-[10px] uppercase tracking-widest text-amber-glow">This is your profile preview</span>}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* ═══ main column ═══ */}
        <div className="space-y-6 lg:col-span-8">
          {/* about */}
          <section className="card-surface rounded-3xl p-6" aria-labelledby="about-h">
            <h2 id="about-h" className="font-display text-lg font-bold">About {teacher.name.split(' ')[0]}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-stone-700 dark:text-stone-300">{teacher.bio}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-stone-900/8 bg-paper p-4 dark:border-white/8 dark:bg-night-soft">
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-pine-600 dark:text-pine-300"><GraduationCap size={13} /> Qualifications</p>
                <ul className="mt-2 space-y-1.5 text-[12px] leading-snug">{teacher.qualifications.map((q) => <li key={q} className="flex gap-1.5"><Check size={13} className="mt-0.5 shrink-0 text-emerald-600" />{q}</li>)}</ul>
              </div>
              <div className="rounded-2xl border border-stone-900/8 bg-paper p-4 dark:border-white/8 dark:bg-night-soft">
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-pine-600 dark:text-pine-300">Subjects ({teacher.level})</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{teacher.subjects.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                <p className="mt-3 text-[10px] font-black uppercase tracking-[0.14em] text-pine-600 dark:text-pine-300">Current school</p>
                <p className="mt-0.5 text-[12px] font-bold">{teacher.currentSchool ?? 'Not listed'}</p>
              </div>
            </div>
          </section>

          {/* CV preview */}
          <section className="card-surface overflow-hidden rounded-3xl" aria-labelledby="cv-h">
            <div className="flex items-center justify-between border-b border-stone-900/8 bg-paper-dim px-6 py-3 dark:border-white/8 dark:bg-night-soft">
              <h2 id="cv-h" className="flex items-center gap-2 font-display text-[15px] font-bold"><FileText size={16} /> {teacher.name.split(' ')[0]}'s CV <span className="font-sans text-[10px] font-bold text-stone-500">· Classic Ledger template</span></h2>
              <button onClick={() => toast('info', 'Full CV', 'Unlock this contact to download the complete CV as PDF — generated from the educator\'s live profile.')} className="text-[11px] font-black text-pine-700 underline underline-offset-2 hover:text-pine-900 dark:text-amber-glow">Download PDF</button>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <div className="rounded-2xl bg-pine-900 p-4 text-paper">
                  <p className="font-display text-lg font-black leading-tight">{teacher.name}</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-glow">{roleLabel(teacher.role)}</p>
                  <div className="mt-3 space-y-1 border-t border-white/15 pt-3 font-mono text-[9.5px] leading-relaxed text-pine-100">
                    <p>{teacher.district.toUpperCase()}, UGANDA</p>
                    <p>{teacher.subjects[0].toUpperCase()} SPECIALIST</p>
                    <p>{teacher.experience} YRS EXPERIENCE</p>
                  </div>
                </div>
                <div className="mt-3 rounded-2xl border border-stone-900/10 p-3.5 text-[11px] dark:border-white/10">
                  <p className="font-black uppercase tracking-wide text-stone-500">Languages</p>
                  <p className="mt-1 font-semibold">{teacher.languages.join(' · ')}</p>
                </div>
              </div>
              <div className="space-y-3 text-[11.5px] sm:col-span-8">
                <div>
                  <p className="border-b-2 border-amber-glow pb-1 font-display text-[12px] font-black uppercase tracking-[0.14em]">Professional summary</p>
                  <p className="mt-1.5 leading-relaxed text-stone-700 dark:text-stone-300">{teacher.bio.split('. ').slice(0, 2).join('. ')}.</p>
                </div>
                <div>
                  <p className="border-b-2 border-amber-glow pb-1 font-display text-[12px] font-black uppercase tracking-[0.14em]">Experience</p>
                  <div className="mt-1.5">
                    <p className="font-bold">{teacher.school ?? `${teacher.district}-based practice`} · {teacher.experience} yrs</p>
                    <p className="text-stone-600 dark:text-stone-400">{teacher.title}. Key subjects: {teacher.subjects.slice(0, 3).join(', ')}.</p>
                  </div>
                </div>
                <div>
                  <p className="border-b-2 border-amber-glow pb-1 font-display text-[12px] font-black uppercase tracking-[0.14em]">Education</p>
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-stone-700 dark:text-stone-300">{teacher.qualifications.map((q) => <li key={q}>{q}</li>)}</ul>
                </div>
              </div>
            </div>
          </section>

          {/* reviews */}
          <section className="card-surface rounded-3xl p-6" aria-labelledby="rev-h">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="rev-h" className="font-display text-lg font-bold">Reviews from schools & parents</h2>
              <span className="chip"><ShieldCheck size={12} /> Verified by completed recorded interviews</span>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-12">
              <div className="flex items-center gap-5 sm:col-span-4">
                <div>
                  <p className="font-display text-5xl font-black tabular">{teacher.rating.toFixed(1)}</p>
                  <div className="mt-1 flex gap-0.5">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={15} className={s <= Math.round(teacher.rating) ? 'fill-amber-400 text-amber-500' : 'text-stone-300 dark:text-stone-700'} />)}</div>
                  <p className="mt-1 text-[10.5px] font-bold text-stone-500">{teacher.reviews} reviews</p>
                </div>
                <div className="flex-1 space-y-1">
                  {reviewDistribution.map(({ stars, pct }) => (
                    <div key={stars} className="flex items-center gap-1.5 text-[10px] font-bold text-stone-500">
                      <span className="w-2">{stars}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-white/10"><div className="h-full rounded-full bg-amber-glow" style={{ width: `${pct}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3 sm:col-span-8">
                {[
                  { who: 'Greenhill Academy — DOSA', when: 'September 2026', text: `Hired ${teacher.name.split(' ')[0]} after one recorded interview. Punctual, well-prepared and excellent rapport with learners. Would hire again in a heartbeat.` },
                  { who: 'Parent — Wakiso', when: 'July 2026', text: 'The recorded interview gave us confidence before unlocking the contact. Weekly progress updates were a bonus. Highly professional.' },
                ].map((r, i) => (
                  <figure key={i} className="rounded-2xl border border-stone-900/8 bg-paper p-4 dark:border-white/8 dark:bg-night-soft">
                    <div className="flex items-center justify-between gap-2"><p className="text-[11.5px] font-extrabold">{r.who}</p><span className="font-mono text-[9.5px] text-stone-500">{r.when}</span></div>
                    <div className="mt-1 flex gap-0.5">{[...Array(5)].map((_, j) => <Star key={j} size={11} className="fill-amber-400 text-amber-500" />)}</div>
                    <blockquote className="mt-1.5 text-[12px] leading-relaxed text-stone-700 dark:text-stone-300">“{r.text}”</blockquote>
                  </figure>
                ))}
                {myReview && (
                  <figure className="rounded-2xl border border-emerald-600/30 bg-emerald-50 p-4 dark:bg-emerald-950/30">
                    <p className="text-[11.5px] font-extrabold text-emerald-800 dark:text-emerald-300">Your review · published</p>
                    <blockquote className="mt-1 text-[12px] leading-relaxed">“{myReview.text}”</blockquote>
                  </figure>
                )}
              </div>
            </div>
          </section>

          {/* scheduling chat */}
          <section className="card-surface rounded-3xl p-6" aria-labelledby="chat-h">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="chat-h" className="flex items-center gap-2 font-display text-lg font-bold"><MessageSquare size={18} /> Scheduling messages</h2>
              <span className="chip"><Info size={11} /> Scheduling only · no contacts or links</span>
            </div>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto rounded-2xl border border-stone-900/8 bg-paper p-3 dark:border-white/8 dark:bg-night-soft" aria-live="polite">
              {thread.length === 0 && <p className="py-6 text-center text-[12px] text-stone-500">No messages yet. Ask about availability, subjects or interview slots — but keep contact details out of here until you unlock this profile.</p>}
              {thread.map((m) => (
                <div key={m.id} className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[12px] leading-snug ${m.from === 'me' ? 'ml-auto rounded-br-md bg-pine-800 text-paper dark:bg-amber-glow dark:text-amber-950' : 'mr-auto rounded-bl-md border border-stone-900/10 bg-white dark:border-white/10 dark:bg-night-card'}`}>
                  {m.text}
                  <span className={`mt-1 block font-mono text-[8.5px] ${m.from === 'me' ? 'opacity-70' : 'text-stone-400'}`}>{new Date(m.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); tryMessage(); }}>
              <label className="sr-only" htmlFor="chat-input">Message</label>
              <input id="chat-input" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={400} placeholder="Ask about interview slots or availability…" className="input-base flex-1" />
              <button type="submit" className="btn-primary !px-4" aria-label="Send message"><Send size={16} /></button>
            </form>
          </section>
        </div>

        {/* ═══ sidebar: locked contact + actions ═══ */}
        <div className="space-y-5 lg:col-span-4">
          {/* contact lock panel */}
          <div className="card-surface relative overflow-hidden rounded-3xl">
            <div className="border-b border-stone-900/8 bg-paper-dim px-6 py-3.5 dark:border-white/8 dark:bg-night-soft">
              <h2 className="flex items-center gap-2 font-display text-[15px] font-bold"><Lock size={15} /> Contact details</h2>
            </div>
            <div className="p-6">
              {isUnlocked ? (
                <div>
                  <p className="flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"><Check size={14} /> Unlocked permanently for your account</p>
                  <div className="mt-3 space-y-2.5">
                    <a href={`tel:${teacher.phone}`} className="flex items-center gap-3 rounded-2xl border border-stone-900/10 p-3.5 transition hover:border-pine-500 hover:bg-pine-50 dark:border-white/10 dark:hover:bg-white/5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><Phone size={18} /></span>
                      <span><span className="block font-mono text-[14px] font-extrabold">{teacher.phone}</span><span className="text-[10px] font-semibold text-stone-500">Tap to call now</span></span>
                    </a>
                    <a href={`mailto:${teacher.email}`} className="flex items-center gap-3 rounded-2xl border border-stone-900/10 p-3.5 transition hover:border-pine-500 hover:bg-pine-50 dark:border-white/10 dark:hover:bg-white/5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><Mail size={18} /></span>
                      <span><span className="block break-all font-mono text-[13px] font-extrabold">{teacher.email}</span><span className="text-[10px] font-semibold text-stone-500">Primary email</span></span>
                    </a>
                  </div>
                  <button onClick={() => setBookOpen(true)} className="btn-amber mt-4 w-full !py-3"><CalendarClock size={16} /> Request recorded interview</button>
                </div>
              ) : (
                <div className="relative">
                  {/* blurred fake contact */}
                  <div className="pointer-events-none select-none space-y-2.5 blur-[7px]" aria-hidden="true">
                    <div className="flex items-center gap-3 rounded-2xl border border-stone-900/10 p-3.5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-800 text-amber-glow"><Phone size={18} /></span><span className="font-mono text-[14px] font-extrabold">{teacher.phone}</span></div>
                    <div className="flex items-center gap-3 rounded-2xl border border-stone-900/10 p-3.5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-800 text-amber-glow"><Mail size={18} /></span><span className="font-mono text-[13px] font-extrabold">{teacher.email}</span></div>
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/35 p-4 text-center backdrop-blur-[1px] dark:bg-night-card/40">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pine-900 text-amber-glow shadow-lg"><Lock size={24} /></span>
                    <p className="mt-2.5 font-display text-[15px] font-black">Contact hidden</p>
                    <p className="max-w-[26ch] text-[10.5px] leading-snug text-stone-600 dark:text-stone-300">Pay a one-time unlock fee and this educator's phone & email are yours <strong>forever</strong>.</p>
                    <button onClick={() => setPayOpen(true)} className="btn-amber mt-3 w-full !py-3 text-[13px]"><Lock size={15} /> Unlock contact · {fmtUGX(feeSettings.unlockFee)}</button>
                    <p className="mt-1.5 font-mono text-[9px] text-stone-500">UGX {feeSettings.unlockFee.toLocaleString('en-UG')} per educator · MTN MoMo · Airtel · Card</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* interview panel */}
          {myMeeting && (
            <div className="card-surface rounded-3xl p-5">
              <h2 className="flex items-center gap-2 font-display text-[15px] font-bold"><CalendarClock size={16} /> Your interview</h2>
              <div className="mt-2.5 rounded-2xl border border-sky-600/25 bg-sky-50 p-3.5 text-[11.5px] dark:bg-sky-950/30 dark:text-sky-200">
                <p className="font-extrabold">{new Date(myMeeting.startsAt).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {myMeeting.durationMin} min</p>
                <p className="mt-0.5 leading-snug">{myMeeting.topic}</p>
                <p className="mt-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wide">Status: {myMeeting.status}{myMeeting.consentGiven ? ' · consent given ✓' : ''}</p>
              </div>
              <button onClick={() => navigate('/dashboard/interviews')} className="btn-ghost mt-2.5 w-full !py-2.5 text-[11.5px]">Open in Interview Room</button>
            </div>
          )}

          {/* boost CTA (educators) */}
          {user?.email.toLowerCase() === teacher.email.toLowerCase() && selectedBoost && <div className="overflow-hidden rounded-3xl border border-amber-glow/40 bg-gradient-to-br from-amber-glow/20 via-amber-glow/5 to-transparent p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] font-black uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow"><Zap size={12} /> Are you this educator?</p>
            <p className="mt-1.5 font-display text-[15px] font-black leading-snug">Get featured in {teacher.level} search results.</p>
            <p className="mt-1 text-[11px] leading-snug text-stone-600 dark:text-stone-300">Boosts make your profile more visible to employers and people seeking vacancies, but do not guarantee employment.</p>
            <label className="label-base mt-3" htmlFor="boost-package">Boost duration</label>
            <select id="boost-package" className="input-base" value={selectedBoost.id} onChange={(e) => setBoostId(e.target.value)}>
              {boostPackages.map((p) => <option key={p.id} value={p.id}>{p.name} · {fmtUGX(p.price)}</option>)}
            </select>
            <button onClick={() => setBoostOpen(true)} className="btn-primary mt-3 !py-2.5 text-[11.5px]">Boost my profile</button>
          </div>}

          {/* ranking explainer */}
          <div className="rounded-3xl border border-stone-900/8 p-4 text-[10.5px] leading-relaxed text-stone-500 dark:border-white/8 dark:text-stone-400">
            <p className="flex items-center gap-1.5 font-black uppercase tracking-wide text-stone-600 dark:text-stone-300"><Info size={12} /> Why this ranking</p>
            <p className="mt-1">Profile score: <strong className="tabular">{rankScore(teacher)}</strong> — boost {boosted ? 'active (+1000)' : 'none'} · status {st.label.toLowerCase()} · completeness {teacher.completeness}% · {teacher.rating}★ across {teacher.reviews} reviews · active {teacher.lastActiveDays === 0 ? 'today' : `${teacher.lastActiveDays}d ago`}.</p>
          </div>
        </div>
      </div>

      <PaymentModal
        open={payOpen}
        title={`Unlock ${teacher.name}`}
        lines={[{ label: 'Permanent contact unlock', detail: `${teacher.name} · ${roleLabel(teacher.role)} · ${teacher.district}`, amountUgx: feeSettings.unlockFee }]}
        ctaLabel={`Pay UGX ${feeSettings.unlockFee.toLocaleString('en-UG')} · Unlock forever`}
        onClose={() => setPayOpen(false)}
        onPaid={(method) => unlockContact(teacher, method)}
      />
      <PaymentModal
        open={boostOpen}
        title="Boost your profile"
        lines={selectedBoost ? [{ label: selectedBoost.name, detail: 'Featured placement in your category', amountUgx: selectedBoost.price }] : []}
        ctaLabel="Simulate boost activation"
        onClose={() => setBoostOpen(false)}
        onPaid={(method) => { if (selectedBoost) buyBoost(teacher.id, selectedBoost.id, method); }}
      />
      <BookingModal teacher={teacher} open={bookOpen} onClose={() => setBookOpen(false)} />
    </div>
  );
}
