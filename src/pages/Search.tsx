import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X, ChevronDown, Info, Check, Zap, BadgeCheck, Star, MapPin } from 'lucide-react';
import { ALL_DISTRICTS, LEVEL_META, SUBJECTS, isBoosted, isLevel, rankTeachers, type Level, type TeacherSort } from '../lib/data';
import { LEVEL_ICONS } from '../lib/levelIcons';
import { useApp } from '../lib/store';
import TeacherCard from '../components/TeacherCard';
import { TeacherCardSkeleton } from '../components/Skeletons';

const SORTS = [
  { id: 'rank', label: 'Best match (ranked)' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'experience', label: 'Most experienced' },
  { id: 'reviews', label: 'Most reviewed' },
  { id: 'newest', label: 'Recently active' },
] as const;

export default function SearchPage() {
  const { allTeachers } = useApp();
  const [params, setParams] = useSearchParams();
  const requestedLevel = params.get('level');
  const level: Level = isLevel(requestedLevel) ? requestedLevel : 'secondary';
  const q = params.get('q') ?? '';
  const district = params.get('district') ?? '';
  const role = params.get('role') ?? '';
  const subject = params.get('subject') ?? '';
  const mode = params.get('mode') ?? '';
  const status = params.get('status') ?? '';
  const minRating = Number(params.get('rating') ?? 0);
  const minExp = Number(params.get('exp') ?? 0);
  const boostedOnly = params.get('boosted') === '1';
  const requestedSort = params.get('sort');
  const sort: TeacherSort = SORTS.find((s) => s.id === requestedSort)?.id ?? 'rank';

  const [input, setInput] = useState(q);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rankTip, setRankTip] = useState(false);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(9);
  const [rankingTime, setRankingTime] = useState(() => Date.now());
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const expiries = allTeachers.map((t) => t.boostedUntil ? Date.parse(t.boostedUntil) : 0)
      .filter((time) => time > rankingTime);
    if (!expiries.length) return;
    const delay = Math.min(Math.min(...expiries) - Date.now() + 25, 2147483647);
    const timer = window.setTimeout(() => setRankingTime(Date.now()), Math.max(0, delay));
    return () => window.clearTimeout(timer);
  }, [allTeachers, rankingTime]);

  // skeleton loaders on param change (Phase 1 requirement: skeletons everywhere)
  useEffect(() => {
    setLoading(true);
    setVisible(9);
    const t = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(t);
  }, [params]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const setLevel = (l: Level) => {
    const next = new URLSearchParams(params);
    next.set('level', l);
    next.delete('subject'); // level isolation: subjects don't cross levels
    setParams(next, { replace: true });
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParam('q', input.trim());
  };

  // ⌘K focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(() => {
    // HARD level isolation — never return cross-level results (Phase 3 rule)
    let list = allTeachers.filter((t) => t.level === level);
    const query = q.trim().toLowerCase();
    if (query) {
      list = list.filter((t) =>
        [t.name, t.title, t.district, t.bio, t.school ?? '', ...t.subjects, ...t.qualifications, ...t.languages]
          .join(' ')
          .toLowerCase()
          .includes(query)
      );
    }
    if (district) list = list.filter((t) => t.district === district);
    if (subject) list = list.filter((t) => t.subjects.includes(subject));
    if (role) list = list.filter((t) => t.role === role);
    if (mode) list = list.filter((t) => t.mode === mode || t.mode === 'Both');
    if (status) list = list.filter((t) => t.status === status);
    if (minRating > 0) list = list.filter((t) => t.rating >= minRating);
    if (minExp > 0) list = list.filter((t) => t.experience >= minExp);
    if (boostedOnly) list = list.filter(isBoosted);

    return rankTeachers(list, sort, rankingTime);
  }, [allTeachers, level, q, district, subject, role, mode, status, minRating, minExp, boostedOnly, sort, rankingTime]);

  const activeFilterCount = [district, subject, role, mode, status, minRating > 0 ? '1' : '', minExp > 0 ? '1' : '', boostedOnly ? '1' : ''].filter(Boolean).length;
  const clearAll = () => setParams({ level }, { replace: true });

  const FilterPanel = (
    <div className="space-y-5">
      {/* subject */}
      <div>
        <label className="label-base" htmlFor="f-subject">Subject</label>
        <div className="relative">
          <select id="f-subject" className="input-base appearance-none pr-8" value={subject} onChange={(e) => setParam('subject', e.target.value)}>
            <option value="">All subjects ({SUBJECTS[level].length})</option>
            {SUBJECTS[level].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-stone-400" />
        </div>
      </div>
      {/* district */}
      <div>
        <label className="label-base" htmlFor="f-district">District</label>
        <div className="relative">
          <select id="f-district" className="input-base appearance-none pr-8" value={district} onChange={(e) => setParam('district', e.target.value)}>
            <option value="">All 134 districts</option>
            {ALL_DISTRICTS.map(({ district: d }) => <option key={d} value={d}>{d}</option>)}
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-stone-400" />
        </div>
      </div>
      {/* role */}
      <div>
        <span className="label-base">Educator type</span>
        <div className="grid grid-cols-2 gap-1.5">
          {[['', 'All types'], ['teacher', 'Teachers'], ['private_tutor', 'Private Tutors'], ['intern_volunteer', 'Interns'], ['lecturer', 'Lecturers']].map(([v, l]) => (
            <button key={v} onClick={() => setParam('role', v)} aria-pressed={role === v} className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${role === v ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-600 hover:border-pine-500 dark:border-white/12 dark:text-stone-300'}`}>{l}</button>
          ))}
        </div>
      </div>
      {/* mode */}
      <div>
        <span className="label-base">Teaching mode</span>
        <div className="grid grid-cols-3 gap-1.5">
          {[['', 'Any'], ['In-person', 'In-person'], ['Online', 'Online']].map(([v, l]) => (
            <button key={v} onClick={() => setParam('mode', v)} aria-pressed={mode === v} className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${mode === v ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-600 hover:border-pine-500 dark:border-white/12 dark:text-stone-300'}`}>{l}</button>
          ))}
        </div>
      </div>
      {/* status */}
      <div>
        <label className="label-base" htmlFor="f-status">Availability</label>
        <select id="f-status" className="input-base" value={status} onChange={(e) => setParam('status', e.target.value)}>
          <option value="">Any availability</option>
          <option value="available">Available now</option>
          <option value="open">Open to offers</option>
        </select>
      </div>
      {/* rating */}
      <div>
        <span className="label-base">Minimum rating</span>
        <div className="flex gap-1.5">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button key={r} onClick={() => setParam('rating', r ? String(r) : '')} aria-pressed={minRating === r} className={`flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-extrabold transition ${minRating === r ? 'border-amber-glow bg-amber-glow text-amber-950' : 'border-stone-900/12 text-stone-600 hover:border-amber-deep dark:border-white/12 dark:text-stone-300'}`}>
              {r === 0 ? 'Any' : <span className="flex items-center justify-center gap-0.5"><Star size={10} className="fill-current" />{r}+</span>}
            </button>
          ))}
        </div>
      </div>
      {/* experience */}
      <div>
        <label className="label-base" htmlFor="f-exp">Minimum experience</label>
        <div className="relative">
          <select id="f-exp" className="input-base appearance-none pr-8" value={String(minExp)} onChange={(e) => setParam('exp', e.target.value === '0' ? '' : e.target.value)}>
            <option value="0">Any experience</option>
            <option value="1">1+ years</option>
            <option value="3">3+ years</option>
            <option value="5">5+ years</option>
            <option value="10">10+ years</option>
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-stone-400" />
        </div>
      </div>
      {/* boosted */}
      <button onClick={() => setParam('boosted', boostedOnly ? '' : '1')} aria-pressed={boostedOnly} className={`flex w-full items-center justify-between rounded-xl border p-3 transition ${boostedOnly ? 'border-amber-glow bg-amber-glow/15' : 'border-stone-900/12 dark:border-white/12'}`}>
        <span className="flex items-center gap-2 text-[12px] font-extrabold"><Zap size={15} className="text-amber-deep" /> Boosted profiles only</span>
        <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${boostedOnly ? 'justify-end bg-amber-glow' : 'justify-start bg-stone-300 dark:bg-stone-700'}`}><span className="h-4 w-4 rounded-full bg-white shadow" /></span>
      </button>
      {activeFilterCount > 0 && (
        <button onClick={clearAll} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-400/40 py-2 text-[11.5px] font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"><X size={13} /> Clear {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}</button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* search banner */}
      <div className="border-b border-stone-900/10 bg-pine-950 py-5 text-paper dark:border-white/10">
        <div className="mx-auto max-w-7xl px-4">
          <form onSubmit={submitSearch} role="search">
            <div className="flex h-14 items-center overflow-hidden rounded-2xl border border-white/15 bg-night-soft focus-within:border-amber-glow">
              <Search size={20} className="ml-4 shrink-0 text-amber-glow" />
              <label className="sr-only" htmlFor="search-q">Search {LEVEL_META[level].short} educators</label>
              <input id="search-q" ref={searchRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Search ${LEVEL_META[level].short.toLowerCase()} educators, subjects, districts…  (⌘K)`} className="h-full w-full bg-transparent px-3 text-[15px] text-paper outline-none placeholder:text-pine-300" autoFocus />
              {input && <button type="button" onClick={() => { setInput(''); setParam('q', ''); }} aria-label="Clear search" className="mr-2 rounded-lg p-1.5 text-pine-300 hover:text-paper"><X size={17} /></button>}
              <button type="submit" className="mr-1.5 h-11 shrink-0 rounded-xl bg-amber-glow px-4 text-[13px] font-black text-amber-950 hover:brightness-105">Search</button>
            </div>
          </form>

          {/* LEVEL ISOLATION TABS — the core Phase 3 rule */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Education level">
            {(Object.keys(LEVEL_META) as Level[]).map((l) => {
              const Icon = LEVEL_ICONS[l];
              const active = l === level;
              return (
                <button key={l} role="tab" aria-selected={active} onClick={() => setLevel(l)} className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] font-extrabold transition ${active ? 'bg-amber-glow text-amber-950' : 'bg-white/5 text-pine-100 hover:bg-white/10'}`}>
                  <Icon size={15} /> {LEVEL_META[l].short}
                  {active && <Check size={13} strokeWidth={3.5} />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 lg:grid lg:grid-cols-12 lg:gap-7">
        {/* desktop sidebar */}
        <aside className="hidden lg:col-span-3 lg:block xl:col-span-3" aria-label="Filters">
          <div className="card-surface sticky top-[7.5rem] rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Refine results</h2>
              <button onClick={() => setRankTip((v) => !v)} aria-expanded={rankTip} className="flex items-center gap-1 text-[10.5px] font-bold text-pine-600 hover:text-pine-800 dark:text-pine-300"><Info size={12} /> How ranking works</button>
            </div>
            {rankTip && (
              <div className="mb-4 rounded-xl border border-amber-glow/50 bg-amber-glow/10 p-3 text-[10.5px] leading-relaxed text-amber-950 dark:text-amber-200">
                <p className="font-black uppercase tracking-wide">Ranking order</p>
                <ol className="mt-1 list-decimal pl-4"><li>Active visibility boost</li><li>Available & open-to-offers status</li><li>Profile completeness</li><li>Average rating & review count</li><li>Recent activity on the platform</li></ol>
                <p className="mt-1 opacity-80">Cross-level results are never shown. Boosts are labelled Boosted.</p>
              </div>
            )}
            {FilterPanel}
          </div>
        </aside>

        {/* results column */}
        <div className="lg:col-span-9 xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-stone-600 dark:text-stone-300" aria-live="polite">
              {loading ? 'Searching verified educators…' : <><strong className="text-pine-900 dark:text-paper">{results.length} educator{results.length === 1 ? '' : 's'}</strong> at {LEVEL_META[level].label}{district && <> in <strong className="text-pine-900 dark:text-paper">{district}</strong></>}</>}
            </p>
            <div className="flex items-center gap-2">
              <div className="relative">
                <label className="sr-only" htmlFor="sort">Sort results</label>
                <select id="sort" className="input-base h-9 appearance-none py-1.5 pl-3 pr-8 !text-[11.5px] font-bold" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
                  {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
              </div>
              <button onClick={() => setDrawerOpen(true)} className="relative flex h-9 items-center gap-1.5 rounded-xl border border-stone-900/15 px-3 text-[11.5px] font-bold lg:hidden dark:border-white/15" aria-label="Open filters">
                <SlidersHorizontal size={15} /> Filters
                {activeFilterCount > 0 && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-glow text-[9px] font-black text-amber-950">{activeFilterCount}</span>}
              </button>
            </div>
          </div>

          {/* boosted rail */}
          {!loading && sort === 'rank' && results.some(isBoosted) && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto rounded-2xl border border-amber-glow/40 bg-gradient-to-r from-amber-glow/15 to-transparent px-4 py-2.5">
              <Zap size={15} className="shrink-0 text-amber-deep" />
              <p className="whitespace-nowrap text-[11px] font-bold text-amber-950 dark:text-amber-200"><span className="font-black">{results.filter(isBoosted).length} boosted profile{results.filter(isBoosted).length > 1 ? 's' : ''}</span> — ranked top by paid visibility. Always labelled.</p>
            </div>
          )}

          {/* grid */}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <TeacherCardSkeleton key={i} />)
              : results.slice(0, visible).map((t) => <TeacherCard key={t.id} teacher={t} />)}
          </div>

          {/* empty state */}
          {!loading && results.length === 0 && (
            <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-stone-300 px-6 py-16 text-center dark:border-white/15">
              <MapPin size={40} className="text-stone-300 dark:text-stone-600" />
              <h3 className="mt-4 font-display text-xl font-bold">No educators match — yet</h3>
              <p className="mt-1.5 max-w-sm text-[12.5px] text-stone-500 dark:text-stone-400">Try widening the district, removing the subject filter, or clearing the minimum rating. New educators are verified daily across all four levels.</p>
              <button onClick={clearAll} className="btn-primary mt-5 !py-2.5 text-[12px]">Clear all filters</button>
            </div>
          )}

          {!loading && results.length > visible && (
            <div className="mt-6 text-center">
              <button onClick={() => setVisible((v) => v + 6)} className="btn-ghost">Show more educators ({results.length - visible} remaining)</button>
            </div>
          )}
        </div>
      </div>

      {/* mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[55] bg-black/55" onClick={() => setDrawerOpen(false)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="fixed inset-y-0 right-0 z-[56] w-[86vw] max-w-sm overflow-y-auto bg-white p-5 dark:bg-night-card" role="dialog" aria-label="Search filters">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Filters</h2>
                <button onClick={() => setDrawerOpen(false)} aria-label="Close filters" className="rounded-lg p-2 hover:bg-stone-100 dark:hover:bg-white/5"><X size={19} /></button>
              </div>
              {FilterPanel}
              <button onClick={() => setDrawerOpen(false)} className="btn-primary mt-5 w-full">Show {results.length} result{results.length === 1 ? '' : 's'}</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
