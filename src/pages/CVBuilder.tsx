import { useEffect, useMemo, useState } from 'react';
import { FileText, User, Briefcase, GraduationCap, Sparkles, Check, Save, AlertCircle, Printer, Trash2 } from 'lucide-react';
import CompletenessRing from '../components/CompletenessRing';
import { ALL_DISTRICTS, SUBJECTS, LEVEL_META, type Level } from '../lib/data';
import { useApp } from '../lib/store';

type Template = 'classic' | 'modern' | 'academic';
const TABS = [
  { id: 'personal', label: '1 · Personal', icon: User },
  { id: 'education', label: '2 · Education', icon: GraduationCap },
  { id: 'experience', label: '3 · Experience', icon: Briefcase },
  { id: 'skills', label: '4 · Skills & Links', icon: Sparkles },
] as const;
type Tab = (typeof TABS)[number]['id'];

const CHECKLIST: { key: keyof ProfileForm; label: string; weight: number }[] = [
  { key: 'fullName', label: 'Full name', weight: 8 },
  { key: 'headline', label: 'Professional headline', weight: 10 },
  { key: 'bio', label: 'Professional bio (40+ chars)', weight: 14 },
  { key: 'district', label: 'District & location', weight: 8 },
  { key: 'experience', label: 'Experience statement', weight: 8 },
  { key: 'subjects', label: 'At least 2 subjects', weight: 10 },
  { key: 'level', label: 'Teaching level', weight: 6 },
  { key: 'languages', label: 'Languages spoken', weight: 6 },
  { key: 'education1', label: 'First qualification', weight: 8 },
  { key: 'education2', label: 'Second qualification', weight: 8 },
  { key: 'role1', label: 'Current / recent role', weight: 8 },
  { key: 'achievement1', label: 'Key achievement', weight: 6 },
];

interface ProfileForm {
  fullName: string; headline: string; bio: string; level: Level; district: string; experience: string;
  subjects: string[]; languages: string[]; currentSchool: string; mode: string;
  education1: string; education2: string; institution: string; year1: string;
  role1: string; school1: string; achievement1: string; availability: string;
  skills: string; reference: string;
}

const DEFAULT_FORM: ProfileForm = {
  fullName: '', headline: '', bio: '', level: 'secondary', district: 'Kampala', experience: '',
  subjects: [], languages: ['English'], currentSchool: '', mode: 'Both',
  education1: '', education2: '', institution: '', year1: '',
  role1: '', school1: '', achievement1: '', availability: '', skills: '', reference: '',
};

export default function CVBuilder() {
  const app = useApp();
  const { user, toast } = app;
  const [tab, setTab] = useState<Tab>('personal');
  const [template, setTemplate] = useState<Template>('classic');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [form, setForm] = useState<ProfileForm>(() => {
    try {
      const raw = localStorage.getItem('otf-cv-form');
      if (raw) return { ...DEFAULT_FORM, ...JSON.parse(raw) };
    } catch { /* ignore */ }
    return { ...DEFAULT_FORM, fullName: user?.name ?? '', district: user?.district ?? 'Kampala', level: (user?.level as Level) ?? 'secondary' };
  });

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const score = useMemo(() => {
    let total = 0;
    for (const item of CHECKLIST) {
      const v = form[item.key];
      const ok = typeof v === 'string' ? (item.key === 'bio' ? v.trim().length >= 40 : v.trim().length > 0) : Array.isArray(v) ? v.length >= 2 : false;
      if (ok) total += item.weight;
    }
    return Math.round(total);
  }, [form]);

  // autosave (Phase 2): debounce 400ms
  useEffect(() => {
    const t = window.setTimeout(() => {
      try { localStorage.setItem('otf-cv-form', JSON.stringify(form)); setSavedAt(new Date()); } catch { /* ignore */ }
      app.setCVComplete(score);
    }, 400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, score]);

  const missing = CHECKLIST.filter((c) => {
    const v = form[c.key];
    return typeof v === 'string' ? !(c.key === 'bio' ? v.trim().length >= 40 : v.trim().length > 0) : !(Array.isArray(v) && v.length >= 2);
  });

  const printCV = () => window.print();

  const reset = () => {
    setForm({ ...DEFAULT_FORM });
    localStorage.removeItem('otf-cv-form');
    toast('info', 'Draft cleared', 'Your CV draft was reset. Start fresh whenever you are ready.');
  };

  const subjectPool = SUBJECTS[form.level];
  const toggleSubject = (s: string) => set('subjects', form.subjects.includes(s) ? form.subjects.filter((x) => x !== s) : [...form.subjects, s]);

  const initials = (form.fullName || user?.name || 'You').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><FileText size={22} /> CV & Profile Builder</h1>
          <p className="mt-1 text-[12px] text-stone-500">Phase 2 · Multi-step · autosaves as you type · completeness drives your search ranking.</p>
        </div>
        <div className="flex items-center gap-2">
          {savedAt && <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400"><Save size={12} /> Autosaved {savedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>}
          <button onClick={printCV} className="btn-primary !py-2.5 text-[12px]"><Printer size={14} /> Print / PDF</button>
          <button onClick={reset} aria-label="Reset CV draft" className="rounded-xl border border-stone-900/12 p-2.5 text-stone-400 transition hover:border-red-400 hover:text-red-500 dark:border-white/12"><Trash2 size={16} /></button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 xl:grid-cols-12">
        {/* ═══ form column ═══ */}
        <div className="xl:col-span-7">
          {/* completeness meter */}
          <div className="card-surface flex items-center gap-5 rounded-3xl p-5">
            <CompletenessRing value={score} size={96} stroke={10} label="Completeness" />
            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold">{score >= 85 ? 'Excellent — you rank above most educators' : score >= 65 ? 'Solid — push past 85 for top-tier ranking' : 'Needs work — every section boosts your visibility'}</p>
              {missing.length > 0 && (
                <ul className="mt-1.5 grid gap-x-4 gap-y-0.5 text-[10.5px] text-stone-500 sm:grid-cols-2">
                  {missing.slice(0, 6).map((m) => <li key={m.key} className="flex items-center gap-1.5"><AlertCircle size={11} className="shrink-0 text-amber-deep" />{m.label}</li>)}
                </ul>
              )}
            </div>
          </div>

          {/* tabs */}
          <div className="mt-4 flex gap-1 overflow-x-auto rounded-2xl border border-stone-900/10 bg-paper-dim p-1.5 dark:border-white/10 dark:bg-night-soft" role="tablist" aria-label="CV sections">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-extrabold transition ${tab === id ? 'bg-white text-pine-900 shadow dark:bg-night-card dark:text-amber-glow' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'}`}><Icon size={13} />{label}</button>
            ))}
          </div>

          <div className="card-surface mt-4 rounded-3xl p-6">
            {tab === 'personal' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className="label-base" htmlFor="cv-name">Full name *</label><input id="cv-name" className="input-base" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Sarah Namuli" /></div>
                <div className="sm:col-span-2"><label className="label-base" htmlFor="cv-head">Professional headline *</label><input id="cv-head" className="input-base" value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder="Lead ECD Teacher · Phonics & play-led learning · 8 yrs" /></div>
                <div className="sm:col-span-2"><label className="label-base" htmlFor="cv-bio">Professional bio * <span className="font-normal normal-case text-stone-400">({form.bio.trim().length}/40 min chars)</span></label><textarea id="cv-bio" className="input-base min-h-[96px] resize-y" value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="3–4 sentences: your teaching philosophy, age groups, signature results, and what makes learners love your lessons…" /></div>
                <div>
                  <label className="label-base" htmlFor="cv-level">Level you teach *</label>
                  <select id="cv-level" className="input-base" value={form.level} onChange={(e) => set('level', e.target.value as Level)}>
                    {(Object.keys(LEVEL_META) as Level[]).map((l) => <option key={l} value={l}>{LEVEL_META[l].label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-base" htmlFor="cv-district">District *</label>
                  <select id="cv-district" className="input-base" value={form.district} onChange={(e) => set('district', e.target.value)}>
                    {ALL_DISTRICTS.map(({ district }) => <option key={district} value={district}>{district}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-base" htmlFor="cv-exp">Experience *</label>
                  <input id="cv-exp" className="input-base" value={form.experience} onChange={(e) => set('experience', e.target.value)} placeholder="8 years — 3 schools in Kampala" />
                </div>
                <div>
                  <span className="label-base">Teaching mode</span>
                  <div className="grid grid-cols-3 gap-1.5">{['In-person', 'Online', 'Both'].map((m) => <button key={m} onClick={() => set('mode', m)} aria-pressed={form.mode === m} className={`rounded-lg border px-2 py-2 text-[11px] font-bold transition ${form.mode === m ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 dark:border-white/12'}`}>{m}</button>)}</div>
                </div>
                <div className="sm:col-span-2">
                  <span className="label-base">Subjects you teach * <span className="font-normal normal-case text-stone-400">({form.subjects.length} selected · pick 2+)</span></span>
                  <div className="flex flex-wrap gap-1.5">{subjectPool.map((s) => { const on = form.subjects.includes(s); return <button key={s} onClick={() => toggleSubject(s)} aria-pressed={on} className={`rounded-lg border px-2.5 py-1.5 text-[10.5px] font-bold transition ${on ? 'border-amber-glow bg-amber-glow text-amber-950' : 'border-stone-900/12 text-stone-600 hover:border-pine-500 dark:border-white/12 dark:text-stone-300'}`}>{on && <Check size={10} className="mr-0.5 inline" strokeWidth={4} />}{s}</button>; })}</div>
                </div>
                <div className="sm:col-span-2">
                  <span className="label-base">Languages *</span>
                  <div className="flex flex-wrap gap-1.5">{['English', 'Luganda', 'Runyankole', 'Acholi', 'Ateso', 'Lumasaaba', 'Lusoga', 'Rukiga', 'French', 'Swahili', 'Runyoro', 'Lango'].map((l) => { const on = form.languages.includes(l); return <button key={l} onClick={() => set('languages', on ? form.languages.filter((x) => x !== l) : [...form.languages, l])} aria-pressed={on} className={`rounded-lg border px-2.5 py-1.5 text-[10.5px] font-bold transition ${on ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-600 hover:border-pine-500 dark:border-white/12 dark:text-stone-300'}`}>{l}</button>; })}</div>
                </div>
              </div>
            )}
            {tab === 'education' && (
              <div className="grid gap-4">
                <div><label className="label-base" htmlFor="cv-edu1">Highest qualification *</label><input id="cv-edu1" className="input-base" value={form.education1} onChange={(e) => set('education1', e.target.value)} placeholder="Bachelor of Science with Education — Makerere University" /></div>
                <div><label className="label-base" htmlFor="cv-inst">Institution & year</label><div className="grid grid-cols-3 gap-3"><input className="input-base col-span-2" value={form.institution} onChange={(e) => set('institution', e.target.value)} placeholder="Kyambogo University" aria-label="Institution" /><input id="cv-year" className="input-base" value={form.year1} onChange={(e) => set('year1', e.target.value)} placeholder="2018" aria-label="Year graduated" inputMode="numeric" /></div></div>
                <div><label className="label-base" htmlFor="cv-edu2">Second qualification / training</label><input id="cv-edu2" className="input-base" value={form.education2} onChange={(e) => set('education2', e.target.value)} placeholder="Diploma in Primary Teacher Education — NTC Kakoba" /></div>
                <div className="rounded-2xl border border-sky-600/25 bg-sky-50 p-4 text-[11px] leading-relaxed text-sky-900 dark:bg-sky-950/30 dark:text-sky-200"><p className="font-black">Verification pipeline (Phase 2)</p><p className="mt-0.5">Save & publish, then a Kampala desk officer verifies your certificates against UNEB/NCHE records within 24–48h. Verified profiles get the blue badge and rank above unverified ones.</p></div>
              </div>
            )}
            {tab === 'experience' && (
              <div className="grid gap-4">
                <div><label className="label-base" htmlFor="cv-role1">Most recent role *</label><input id="cv-role1" className="input-base" value={form.role1} onChange={(e) => set('role1', e.target.value)} placeholder="Senior Primary Teacher · P5–P7" /></div>
                <div><label className="label-base" htmlFor="cv-school1">Previous school / institution</label><input id="cv-school1" className="input-base" value={form.school1} onChange={(e) => set('school1', e.target.value)} placeholder="St. Mary's Combined, Namirembe" /></div>
                <div><label className="label-base" htmlFor="cv-ach">Signature achievement *</label><input id="cv-ach" className="input-base" value={form.achievement1} onChange={(e) => set('achievement1', e.target.value)} placeholder="14 learners under my care sat PLE aggregate 4 or better (2023–2025)" /></div>
                <div><label className="label-base" htmlFor="cv-avail">Availability & notice period</label><input id="cv-avail" className="input-base" value={form.availability} onChange={(e) => set('availability', e.target.value)} placeholder="Available from January 2027 · 30 days notice" /></div>
                <div><label className="label-base" htmlFor="cv-current-school">Current school taught <span className="font-normal text-stone-500">(optional)</span></label><input id="cv-current-school" className="input-base" value={form.currentSchool} onChange={(e) => set('currentSchool', e.target.value)} placeholder="Enter your current school or institution" /></div>
              </div>
            )}
            {tab === 'skills' && (
              <div className="grid gap-4">
                <div><label className="label-base" htmlFor="cv-skills">Skills & tools</label><input id="cv-skills" className="input-base" value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="Phonics-based literacy, activity-based science, classroom management, Google Classroom, Excel-based record keeping" /></div>
                <div><label className="label-base" htmlFor="cv-ref">Referee (name, role, phone)</label><input id="cv-ref" className="input-base" value={form.reference} onChange={(e) => set('reference', e.target.value)} placeholder="Headteacher Robinah Kintu · St. Mary's Namirembe · 0772 000 111" /></div>
                <div className="rounded-2xl border border-stone-900/10 bg-paper-dim p-4 text-[11px] leading-relaxed text-stone-600 dark:border-white/10 dark:bg-night-soft dark:text-stone-300">
                  <p className="font-black uppercase tracking-wide text-stone-500">Your private contact stays private</p>
                  <p className="mt-1">These details live in your private contact table (Phase 2) — only schools and parents who pay the UGX 10,000 unlock fee ever see your phone and email. Your CV public view always shows "Contact unlocked via Teacher Finder UG".</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ═══ live CV preview ═══ */}
        <div className="xl:col-span-5">
          <div className="sticky top-[7.5rem]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-mono text-[9.5px] font-black uppercase tracking-[0.2em] text-stone-500">Live preview · {template}</p>
              <div className="flex gap-1.5" role="group" aria-label="CV template">
                {(['classic', 'modern', 'academic'] as Template[]).map((t) => (
                  <button key={t} onClick={() => setTemplate(t)} aria-pressed={template === t} className={`rounded-lg border px-3 py-1.5 text-[10.5px] font-extrabold capitalize transition ${template === t ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-500 hover:text-stone-800 dark:border-white/12 dark:hover:text-stone-200'}`}>{t}</button>
                ))}
              </div>
            </div>

            {/* the actual CV document */}
            <div id="cv-document" className="overflow-hidden rounded-3xl border border-stone-900/15 bg-white text-[#16281f] shadow-[var(--shadow-lift)] print:shadow-none">
              {template === 'classic' && (
                <div className="grid grid-cols-12">
                  <div className="col-span-4 bg-[#0c211a] p-5 text-[#f6f1e7]">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-glow font-display text-2xl font-black text-[#241a05]">{initials}</div>
                    <p className="mt-3 font-display text-[17px] font-black leading-tight">{form.fullName || 'Your Name'}</p>
                    <p className="mt-1 font-mono text-[8px] font-bold uppercase leading-relaxed tracking-[0.18em] text-amber-glow">{form.headline || 'Headline'}</p>
                    <p className="mt-4 border-t border-white/15 pt-3 font-mono text-[8.5px] uppercase tracking-widest text-pine-200">Contact</p>
                    <p className="mt-1 text-[9.5px] leading-relaxed text-pine-100">{form.district}, Uganda<br />Contact unlocked via<br />Teacher Finder UG</p>
                    <p className="mt-3 border-t border-white/15 pt-3 font-mono text-[8.5px] uppercase tracking-widest text-pine-200">Subjects</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">{form.subjects.map((s) => <span key={s} className="rounded border border-white/20 px-1.5 py-0.5 text-[8px] font-bold">{s}</span>)}</div>
                    <p className="mt-3 border-t border-white/15 pt-3 font-mono text-[8.5px] uppercase tracking-widest text-pine-200">Languages</p>
                    <p className="mt-1 text-[9.5px]">{form.languages.join(' · ')}</p>
                  </div>
                  <div className="col-span-8 p-5">
                    <p className="border-b-2 border-amber-glow pb-1 font-display text-[11px] font-black uppercase tracking-[0.18em]">Profile</p>
                    <p className="mt-1.5 text-[10px] leading-relaxed text-stone-700">{form.bio || 'Your professional bio will appear here as you type — make it specific and warm.'}</p>
                    <p className="mt-4 border-b-2 border-amber-glow pb-1 font-display text-[11px] font-black uppercase tracking-[0.18em]">Experience</p>
                    <p className="mt-1.5 text-[10px] font-extrabold">{form.role1 || 'Role'} · {form.school1 || 'Institution'}</p>
                    <p className="text-[9px] text-stone-600">{form.experience}</p>
                    {form.currentSchool && <p className="mt-1 text-[9px] text-stone-600"><span className="font-bold uppercase tracking-wide">Currently teaching at:</span> {form.currentSchool}</p>}
                    {form.achievement1 && <p className="mt-1 text-[9.5px] leading-snug"><span className="font-bold">Key result:</span> {form.achievement1}</p>}
                    {form.availability && <p className="mt-1 text-[9px] italic text-stone-600">Availability: {form.availability}</p>}
                    <p className="mt-4 border-b-2 border-amber-glow pb-1 font-display text-[11px] font-black uppercase tracking-[0.18em]">Education</p>
                    <ul className="mt-1.5 list-disc pl-4 text-[9.5px] leading-relaxed"><li>{form.education1 || 'Highest qualification…'}</li>{form.education2 && <li>{form.education2}</li>}</ul>
                    {form.skills && <p className="mt-2 text-[9px] text-stone-600"><span className="font-bold uppercase tracking-wide">Skills:</span> {form.skills}</p>}
                  </div>
                </div>
              )}
              {template === 'modern' && (
                <div>
                  <div className="bg-gradient-to-br from-[#f2b53a] to-[#d99a1f] p-6">
                    <p className="font-display text-2xl font-black tracking-tight text-[#241a05]">{form.fullName || 'Your Name'}</p>
                    <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#241a05]/80">{form.headline || 'Headline goes here'}</p>
                  </div>
                  <div className="grid grid-cols-12 gap-4 p-6">
                    <div className="col-span-8"><p className="font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">About</p><p className="mt-1 text-[10px] leading-relaxed">{form.bio || 'Bio preview…'}</p>
                      <p className="mt-4 font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">Career</p><p className="mt-1 text-[10px] font-extrabold">{form.role1 || 'Role'}</p><p className="text-[9px] text-stone-600">{form.school1} · {form.experience}</p>{form.currentSchool && <p className="mt-1 text-[9px] text-stone-600">Currently teaching at: {form.currentSchool}</p>}{form.achievement1 && <p className="mt-1 text-[9px] leading-snug">{form.achievement1}</p>}
                      <p className="mt-4 font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">Education</p><ul className="mt-1 list-disc pl-4 text-[9.5px]"><li>{form.education1}</li>{form.education2 && <li>{form.education2}</li>}</ul></div>
                    <div className="col-span-4 border-l border-stone-200 pl-4"><p className="font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">Subjects</p><ul className="mt-1 space-y-0.5 text-[9.5px]">{form.subjects.map((s) => <li key={s} className="flex items-center gap-1"><span className="h-1 w-1 rounded-full bg-amber-deep" />{s}</li>)}</ul>
                      <p className="mt-4 font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">Languages</p><p className="mt-1 text-[9.5px]">{form.languages.join(', ')}</p>
                      <p className="mt-4 font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">Availability</p><p className="mt-1 text-[9px]">{form.availability || 'On request'}</p><p className="mt-3 font-mono text-[9px] font-black uppercase tracking-[0.22em] text-[#37654d]">Location</p><p className="mt-1 text-[9px]">{form.district}, Uganda</p></div>
                  </div>
                </div>
              )}
              {template === 'academic' && (
                <div className="p-7">
                  <p className="text-center font-serif text-[21px] font-bold tracking-tight">{form.fullName || 'Your Name'}</p>
                  <p className="mt-1 text-center font-mono text-[8.5px] uppercase tracking-[0.3em] text-stone-600">{form.headline || 'Curriculum Vitae'}</p>
                  <div className="mx-auto mt-2 h-px w-24 bg-stone-800" />
                  <p className="mt-3 text-center text-[9px] text-stone-600">{form.district}, Uganda · {form.languages.join(' · ')} · {form.experience}</p>
                  <p className="mt-4 font-serif text-[10.5px] font-bold uppercase tracking-[0.14em]">Research Interest & Profile</p><p className="mt-1 text-[9.5px] leading-relaxed">{form.bio || 'Bio preview…'}</p>
                  <p className="mt-4 font-serif text-[10.5px] font-bold uppercase tracking-[0.14em]">Education</p><ul className="mt-1 list-disc pl-5 text-[9.5px]"><li>{form.education1}</li>{form.education2 && <li>{form.education2}</li>}</ul>
                  <p className="mt-4 font-serif text-[10.5px] font-bold uppercase tracking-[0.14em]">Teaching Experience</p><p className="mt-1 text-[9.5px] font-semibold">{form.role1 || 'Role'} — {form.school1 || 'Institution'}</p><p className="text-[9px] text-stone-600">{form.experience}</p>{form.currentSchool && <p className="mt-1 text-[9px] text-stone-600">Currently teaching at: {form.currentSchool}</p>}{form.achievement1 && <p className="mt-1 text-[9px]">{form.achievement1}</p>}
                  <p className="mt-4 font-serif text-[10.5px] font-bold uppercase tracking-[0.14em]">Subjects & Methods</p><p className="mt-1 text-[9.5px]">{form.subjects.join(' · ')}</p>
                  {form.reference && <><p className="mt-4 font-serif text-[10.5px] font-bold uppercase tracking-[0.14em]">Reference</p><p className="mt-1 text-[9px]">{form.reference}</p></>}
                </div>
              )}
            </div>
            <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-stone-400">Contact details appear only after a school/parent pays the UGX 10,000 unlock</p>
          </div>
        </div>
      </div>

      {/* print-only document styles */}
      <style>{`@media print { body * { visibility: hidden; } #cv-document, #cv-document * { visibility: visible; } #cv-document { position: fixed; inset: 0; margin: 0; border-radius: 0; } }`}</style>
    </div>
  );
}
