import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, X, Video, Info } from 'lucide-react';
import type { Teacher } from '../lib/data';
import { useApp } from '../lib/store';

const SLOTS = ['08:30', '10:00', '12:30', '14:00', '15:30', '17:00', '19:00'];

export default function BookingModal({ teacher, open, onClose }: { teacher: Teacher; open: boolean; onClose: () => void }) {
  const { addMeeting } = useApp();
  const [date, setDate] = useState(() => new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10));
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState(30);
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (topic.trim().length < 8) {
      setError('Please describe the interview topic in a few words (min 8 characters).');
      return;
    }
    const startsAt = new Date(`${date}T${time}:00`).toISOString();
    addMeeting({ teacherId: teacher.id, teacherName: teacher.name, startsAt, durationMin: duration, topic: topic.trim() });
    setTopic('');
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="fixed inset-0 z-[61] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Request recorded interview"
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="max-h-[94vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-night-card sm:rounded-3xl"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><CalendarClock size={20} /></span>
                  <div>
                    <h3 className="font-display text-lg font-bold leading-tight">Request interview</h3>
                    <p className="text-[11px] text-stone-500">with {teacher.name}</p>
                  </div>
                </div>
                <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-white/5"><X size={18} /></button>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-600/25 bg-sky-50 p-3 text-[11px] leading-relaxed text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                <Info size={14} className="mt-0.5 shrink-0" />
                All interviews happen on recorded in-platform video. Both parties consent before the camera starts. Recordings are private, access-logged and auto-deleted after 180 days.
              </div>

              <div className="mt-4 grid gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-base" htmlFor="bk-date">Proposed date</label>
                    <input id="bk-date" type="date" className="input-base" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="label-base" htmlFor="bk-dur">Duration</label>
                    <select id="bk-dur" className="input-base" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                      {[15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="label-base">Proposed time (EAT)</span>
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Proposed time">
                    {SLOTS.map((s) => (
                      <button key={s} role="radio" aria-checked={time === s} onClick={() => setTime(s)} className={`rounded-lg border px-3 py-1.5 font-mono text-[12px] font-semibold transition ${time === s ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/15 hover:border-pine-500 dark:border-white/15'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-base" htmlFor="bk-topic">What is this interview about?</label>
                  <textarea id="bk-topic" className="input-base min-h-[72px] resize-y" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. P.7 Mathematics & Science position — panel of 3, practical lesson demonstration required…" />
                </div>

                {error && <p role="alert" className="rounded-lg border border-red-400/40 bg-red-50 px-3 py-2 text-[11.5px] font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

                <button onClick={submit} className="btn-primary !py-3">
                  <Video size={16} /> Propose recorded interview
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
