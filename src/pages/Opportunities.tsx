import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Clock, Banknote, Building2, ArrowRight, Send, CheckCircle2, Filter, X } from 'lucide-react';
import { useApp } from '../lib/store';
import { LEVEL_META, type Level } from '../lib/data';

interface Vacancy {
  id: string;
  title: string;
  org: string;
  district: string;
  level: Level;
  type: 'Full-time' | 'Part-time' | 'Internship' | 'Volunteer';
  salary: string;
  posted: string;
  applicants: number;
}

const VACANCIES: Vacancy[] = [
  { id: 'v-211', title: 'Electrical Engineering Instructor', org: 'Technical Training Centre', district: 'Kampala', level: 'technical', type: 'Full-time', salary: 'UGX 1.8M/month', posted: 'Today', applicants: 0 },
  { id: 'v-212', title: 'Tailoring Trainer', org: 'Vocational Skills Centre', district: 'Gulu', level: 'vocational', type: 'Part-time', salary: 'UGX 80,000/session', posted: 'Today', applicants: 0 },
  { id: 'v-213', title: 'Teacher Education Lecturer', org: 'Teacher Training College', district: 'Wakiso', level: 'tertiary', type: 'Full-time', salary: 'UGX 2M/month', posted: 'Today', applicants: 0 },
  { id: 'v-201', title: "A Level Physics & Mathematics Teacher", org: 'Greenhill Academy', district: 'Kampala', level: 'secondary', type: 'Full-time', salary: 'UGX 2.4M–3.2M/month', posted: '2 days ago', applicants: 34 },
  { id: 'v-202', title: "Nursery Teacher, Baby to Top Class", org: 'Bright Horizons Nursery, Ntinda', district: 'Kampala', level: 'nursery', type: 'Full-time', salary: 'UGX 1.2M–1.6M/month', posted: '3 days ago', applicants: 51 },
  { id: 'v-203', title: 'PLE Science & Maths Tutor (weekends)', org: 'St. Noa Covenant Primary', district: 'Wakiso', level: 'primary', type: 'Part-time', salary: 'UGX 250,000/weekend', posted: '4 days ago', applicants: 27 },
  { id: 'v-204', title: 'Biology & Chemistry Teacher (O & A Level)', org: 'Kawempe Christian Secondary School', district: 'Kampala', level: 'secondary', type: 'Full-time', salary: 'UGX 1.8M–2.5M/month', posted: '5 days ago', applicants: 43 },
  { id: 'v-205', title: "Tutorial Assistant, Computer Science", org: 'Makerere University Business School', district: 'Kampala', level: 'university', type: 'Full-time', salary: 'UGX 2.8M/month', posted: '1 week ago', applicants: 19 },
  { id: 'v-206', title: "ECD Internship Placement, 6 Months", org: 'Kampala Kindergarten Foundation', district: 'Kampala', level: 'nursery', type: 'Internship', salary: 'UGX 400,000 stipend/month', posted: '1 week ago', applicants: 38 },
  { id: 'v-207', title: "English & Literature Teacher (A Level)", org: 'Busoga College Mwiri', district: 'Jinja', level: 'secondary', type: 'Full-time', salary: 'UGX 1.7M–2.3M/month', posted: '1 week ago', applicants: 66 },
  { id: 'v-208', title: "Mathematics Teacher (P5,P7)", org: 'Adego Primary School, Lira', district: 'Lira', level: 'primary', type: 'Full-time', salary: 'UGX 950,000 + housing', posted: '1 week ago', applicants: 22 },
  { id: 'v-209', title: "Volunteer Literacy Coach, Rural Outreach", org: 'Uganda Reads NGO', district: 'Kayunga', level: 'primary', type: 'Volunteer', salary: 'Allowance + transport', posted: '2 weeks ago', applicants: 15 },
  { id: 'v-210', title: "Lecturer, Nursing & Midwifery (Part time)", org: 'Mbarara University of Science & Technology', district: 'Mbarara', level: 'university', type: 'Part-time', salary: 'UGX 90,000/session', posted: '2 weeks ago', applicants: 12 },
];

export default function Opportunities() {
  const { user, toast } = useApp();
  const [level, setLevel] = useState<'all' | Vacancy['level']>('all');
  const [type, setType] = useState<'all' | Vacancy['type']>('all');
  const [applied, setApplied] = useState<string[]>([]);
  const [applyFor, setApplyFor] = useState<Vacancy | null>(null);
  const [cover, setCover] = useState('');

  const filtered = useMemo(() => VACANCIES.filter((v) => (level === 'all' || v.level === level) && (type === 'all' || v.type === type)), [level, type]);

  const submitApplication = () => {
    if (!applyFor) return;
    if (cover.trim().length < 30) { toast('error', 'Cover letter too short', 'Please write at least 30 characters about why you fit this role.'); return; }
    setApplied((a) => [...a, applyFor.id]);
    setApplyFor(null);
    setCover('');
    toast('success', 'Application sent', 'The employer can now see your profile. Expect a recorded interview invitation if shortlisted.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow"><Briefcase size={13} /> Vacancies & internships</p>
          <h1 className="mt-2 font-display text-4xl font-black tracking-tight">Explore teaching opportunities</h1>
          <p className="mt-2 max-w-md text-[13px] text-stone-600 dark:text-stone-300">Fresh vacancies from verified schools, universities and NGOs, updated daily. One click to apply with your Teacher Finder profile.</p>
        </div>
        <Link to="/register" className="btn-amber">Post a vacancy <ArrowRight size={15} /></Link>
      </div>

      {/* filters */}
      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-stone-900/10 bg-paper-dim p-3 dark:border-white/10 dark:bg-night-soft">
        <Filter size={15} className="text-stone-400" />
        <div className="flex flex-wrap gap-1.5">
          {(['all', ...Object.keys(LEVEL_META) as Level[]] as const).map((l) => (
            <button key={l} onClick={() => setLevel(l)} aria-pressed={level === l} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize transition ${level === l ? 'bg-pine-800 text-paper dark:bg-amber-glow dark:text-amber-950' : 'text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-white/5'}`}>{l === 'all' ? 'All levels' : l}</button>
          ))}
        </div>
        <span className="mx-1 hidden h-5 w-px bg-stone-300 dark:bg-white/10 sm:block" />
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'Full-time', 'Part-time', 'Internship', 'Volunteer'] as const).map((t) => (
            <button key={t} onClick={() => setType(t)} aria-pressed={type === t} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${type === t ? 'bg-amber-glow text-amber-950' : 'text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-white/5'}`}>{t === 'all' ? 'All types' : t}</button>
          ))}
        </div>
        <span className="ml-auto font-mono text-[10.5px] font-bold text-stone-500">{filtered.length} open {filtered.length === 1 ? 'role' : 'roles'}</span>
      </div>

      {/* vacancy cards */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {filtered.map((v) => {
          const isApplied = applied.includes(v.id);
          return (
            <article key={v.id} className="card-surface flex flex-col rounded-3xl p-6 transition hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pine-800 font-display text-[15px] font-black text-amber-glow dark:bg-amber-glow dark:text-amber-950">{v.org.split(' ').slice(0, 2).map((w) => w[0]).join('')}</span>
                <div className="text-right font-mono text-[9px] uppercase tracking-wide text-stone-500"><span className="block">{v.posted}</span><span className="mt-0.5 block text-pine-600 dark:text-pine-300">{v.applicants + (isApplied ? 1 : 0)} applicants</span></div>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold leading-snug">{v.title}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-stone-600 dark:text-stone-300"><Building2 size={12} /> {v.org}</p>
              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                <span className="flex items-center gap-1"><MapPin size={12} />{v.district}</span>
                <span className="flex items-center gap-1"><Clock size={12} />{v.type}</span>
                <span className="flex items-center gap-1 capitalize"><span className="font-bold text-pine-700 dark:text-pine-300">{v.level}</span></span>
                <span className="flex items-center gap-1"><Banknote size={12} />{v.salary}</span>
              </div>
              <button
                onClick={() => (isApplied ? null : setApplyFor(v))}
                disabled={isApplied}
                className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[12.5px] font-extrabold transition ${isApplied ? 'cursor-default border border-emerald-600/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-pine-800 text-paper hover:bg-pine-700 dark:bg-amber-glow dark:text-amber-950'}`}
              >
                {isApplied ? <><CheckCircle2 size={16} /> Application submitted</> : <><Send size={15} /> Apply with your profile</>}
              </button>
            </article>
          );
        })}
      </div>

      {/* apply modal */}
      {applyFor && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" onClick={() => setApplyFor(null)} />
          <div role="dialog" aria-modal="true" aria-label={`Apply for ${applyFor.title}`} className="fixed inset-x-4 bottom-4 z-[61] mx-auto max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-night-card sm:inset-auto sm:top-1/2 sm:-translate-y-1/2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-amber-deep dark:text-amber-glow">Applying for</p>
                <h3 className="mt-0.5 font-display text-lg font-black leading-snug">{applyFor.title}</h3>
                <p className="text-[11px] text-stone-500">{applyFor.org} · {applyFor.district}</p>
              </div>
              <button onClick={() => setApplyFor(null)} aria-label="Close" className="rounded-lg p-2 hover:bg-stone-100 dark:hover:bg-white/5"><X size={18} /></button>
            </div>
            <label className="label-base mt-4" htmlFor="cover">Why are you the right educator? (min 30 chars)</label>
            <textarea id="cover" className="input-base min-h-[110px] resize-y" value={cover} onChange={(e) => setCover(e.target.value)} placeholder="I hold a Diploma in Primary Teacher Education and 6 years at St. Noa Covenant… My PLE results from 2024,2026 average aggregate 28…" autoFocus />
            <p className="mt-1 text-right font-mono text-[9.5px] text-stone-500">{cover.trim().length} / 30 chars</p>
            <button onClick={submitApplication} className="btn-primary mt-1 w-full !py-3.5">Submit application {user ? `as ${user.name.split(' ')[0]}` : ''}</button>
            <p className="mt-2 text-center text-[10px] text-stone-500">Your Teacher Finder profile and verified badge are attached automatically.</p>
          </div>
        </>
      )}
    </div>
  );
}
