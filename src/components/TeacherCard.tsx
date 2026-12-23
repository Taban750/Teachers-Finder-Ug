import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CalendarClock, Flame, Heart, MapPin, Star, Zap } from 'lucide-react';
import Avatar from './Avatar';
import { isBoosted, rankScore, roleLabel, statusMeta, type Teacher } from '../lib/data';
import { useApp } from '../lib/store';

export default function TeacherCard({ teacher }: { teacher: Teacher }) {
  const { toggleFavorite, favorites, boosts } = useApp();
  const now = useMemo(() => Date.now(), []);
  const boosted = isBoosted(teacher) || (!!boosts[teacher.id] && new Date(boosts[teacher.id]).getTime() > now);
  const st = statusMeta(teacher.status);
  const fav = favorites.includes(teacher.id);

  return (
    <article className="card-surface group relative flex min-w-0 flex-col rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5">
      {boosted && (
        <div className="absolute right-2 -top-2.5 flex rotate-2 items-center gap-1 rounded-full border border-amber-700/30 bg-amber-glow px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-950 shadow-md">
          <Zap size={11} strokeWidth={3} /> Boosted
        </div>
      )}

      <div className="flex items-start gap-4">
        <Link to={`/teacher/${teacher.id}`} aria-label={`View profile of ${teacher.name}`}>
          <Avatar name={teacher.name} hue={teacher.hue} size={64} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={`/teacher/${teacher.id}`} className="block truncate font-display text-[17px] font-bold leading-tight hover:underline">
            {teacher.name}
            {teacher.verified && <BadgeCheck size={15} className="mb-0.5 ml-1 inline text-sky-600 dark:text-sky-400" aria-label="Verified by an administrator" />}
          </Link>
          <p className="mt-0.5 truncate text-[11px] font-semibold uppercase tracking-wide text-pine-600 dark:text-pine-300">{roleLabel(teacher.role)} · {teacher.level}</p>
          <p className="mt-1 flex items-center gap-1 text-[12px] text-stone-500 dark:text-stone-400">
            <MapPin size={12} className="shrink-0" /> {teacher.district} · {teacher.experience} yrs exp
          </p>
        </div>
        <button
          onClick={() => toggleFavorite(teacher.id)}
          aria-pressed={fav}
          aria-label={fav ? 'Remove from shortlist' : 'Add to shortlist'}
          className="rounded-xl border border-stone-900/10 p-2 transition hover:border-red-300 hover:bg-red-50 dark:border-white/10 dark:hover:bg-red-950/40"
        >
          <Heart size={17} className={fav ? 'fill-red-500 text-red-500' : 'text-stone-400'} />
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {teacher.subjects.slice(0, 3).map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
        {teacher.subjects.length > 3 && <span className="chip border-dashed">+{teacher.subjects.length - 3}</span>}
      </div>

      <div className="mt-4 flex flex-1 flex-wrap items-end justify-between gap-3 border-t border-stone-900/10 pt-4 dark:border-white/10">
        <div>
          <div className="flex items-center gap-1.5">
            <Star size={14} className="fill-amber-400 text-amber-500" />
            <span className="text-[13px] font-extrabold tabular">{teacher.rating.toFixed(1)}</span>
            <span className="text-[11px] text-stone-500 dark:text-stone-400">({teacher.reviews} reviews)</span>
          </div>
          <div className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.cls}`}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.dot }} />
            {st.label}
          </div>
          <p className="mt-1.5 hidden items-center gap-1 font-mono text-[10px] text-stone-400 sm:flex" title="Search ranking score">
            <Flame size={11} /> score {rankScore(teacher)}
          </p>
        </div>
        <Link to={`/teacher/${teacher.id}`} className="btn-primary !px-4 !py-2.5 text-[12.5px]">
          <CalendarClock size={15} /> View & Contact
        </Link>
      </div>
    </article>
  );
}
