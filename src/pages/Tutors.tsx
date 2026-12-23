import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Video } from 'lucide-react';
import { useApp } from '../lib/store';
import { requestTutoring } from '../lib/tutoring';
import { LEVEL_META, rankTeachers, type Level, type Teacher } from '../lib/data';

function BookingForm({ teacher, onClose }: { teacher: Teacher; onClose: () => void }) {
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(teacher.subjects[0] ?? '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState(45);
  const [error, setError] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: '/tutors?teacher=' + encodeURIComponent(teacher.id) } });
      return;
    }
    if (user.email.toLowerCase() === teacher.email.toLowerCase()) {
      setError('Choose another teacher for your session.');
      return;
    }
    try {
      const problem = requestTutoring({ teacher, studentName: user.name, studentEmail: user.email, subject, date, time, durationMin: duration });
      if (problem) { setError(problem); return; }
      toast('success', 'Session requested', 'View the request in My tutoring sessions.');
      navigate('/dashboard/tutoring');
    } catch {
      setError('The browser could not save this request.');
    }
  };
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
      <form role="dialog" aria-modal="true" aria-label="Request tutoring session" onSubmit={submit} className="card-surface max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl p-6">
        <h2 className="font-display text-xl font-bold">Book with {teacher.name}</h2>
        {!user ? <p className="text-sm">Sign in to request a session.</p> : <>
          <label className="block text-sm">Subject<select className="input-base mt-1" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {teacher.subjects.map((s) => <option key={s}>{s}</option>)}
          </select></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">Date<input required type="date" className="input-base mt-1" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="text-sm">Time (EAT)<input required type="time" className="input-base mt-1" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          </div>
          <label className="block text-sm">Duration<select className="input-base mt-1" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}
          </select></label>
          <p className="text-xs text-stone-500">The teacher must confirm the proposed time. Sessions and payments are local demonstrations.</p>
        </>}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="button" className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary flex-1">{user ? 'Request session' : 'Sign in to book'}</button>
        </div>
      </form>
    </div>
  );
}

export default function Tutors() {
  const { allTeachers, user } = useApp();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<Level>('secondary');
  const selected = allTeachers.find((t) => t.id === params.get('teacher'));
  const tutors = rankTeachers(allTeachers.filter((t) =>
    (t.mode === 'Online' || t.mode === 'Both') && t.status !== 'unavailable' &&
    t.level === level &&
    [t.name, t.title, t.district, ...t.subjects].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ));
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="flex items-center gap-2 font-display text-3xl font-black"><BookOpen size={26} /> Find a tutor for your next lesson</h1>
      <p className="mt-2 max-w-2xl text-sm text-stone-500">Explore online tutors by subject and level, then request a lesson at a time that works for you.</p>
      <div className="card-surface mt-6 grid gap-3 rounded-2xl p-4 sm:grid-cols-2">
        <label className="text-sm">Teacher or subject<input className="input-base mt-1" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Mathematics" /></label>
        <label className="text-sm">Education level<select className="input-base mt-1" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
          {Object.entries(LEVEL_META).map(([key, meta]) => <option key={key} value={key}>{meta.label}</option>)}
        </select></label>
      </div>
      <p className="mt-5 text-sm text-stone-500">{tutors.length} online tutors · Demo directory</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tutors.map((t) => <article key={t.id} className="card-surface flex flex-col rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold">{t.name}</h2>
          <p className="text-sm text-stone-500">{t.title} · {t.district}</p>
          <p className="mt-3 flex-1 text-sm">{t.subjects.join(' · ')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="btn-ghost" to={'/teacher/' + t.id}>Profile</Link>
            <button className="btn-primary" disabled={!!user && user.email.toLowerCase() === t.email.toLowerCase()} onClick={() => setParams({ teacher: t.id })}><Video size={15} /> Book lesson</button>
          </div>
        </article>)}
      </div>
      {!tutors.length && <p className="mt-5">No matching online tutors. Try another subject or level.</p>}
      {selected && <BookingForm key={selected.id} teacher={selected} onClose={() => setParams({})} />}
    </main>
  );
}
