import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, Video, ShieldCheck, Check, X, Star, Mic, MicOff, VideoOff, PhoneOff, MonitorPlay, FileText, Info, CheckCircle2 } from 'lucide-react';
import { useApp } from '../lib/store';

export default function Interviews() {
  const { meetings, confirmMeeting, giveConsent, completeMeeting, reviewMeeting, user } = useApp();
  const [roomFor, setRoomFor] = useState<string | null>(null);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [reviewFor, setReviewFor] = useState<string | null>(null);
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const room = meetings.find((m) => m.id === roomFor);
  const reviewTarget = meetings.find((m) => m.id === reviewFor);

  const upcoming = meetings.filter((m) => m.status === 'proposed' || m.status === 'confirmed');
  const past = meetings.filter((m) => m.status === 'completed' || m.status === 'reviewed');

  const joinable = (m: (typeof meetings)[number]) => m.status === 'confirmed' && m.consentGiven;

  const doReview = () => {
    if (!reviewTarget) return;
    if (reviewText.trim().length < 20) return;
    reviewMeeting(reviewTarget.id, reviewTarget.teacherId, stars, reviewText.trim());
    setReviewFor(null);
    setReviewText('');
    setStars(5);
  };

  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><CalendarClock size={22} /> Interviews & recorded meetings</h1>
      <p className="mt-1 text-[12px] text-stone-500">Both parties consent before the camera starts. Recordings are private, access-logged and auto-deleted after 180 days.</p>

      {/* upcoming */}
      <section className="mt-6" aria-labelledby="up-h">
        <h2 id="up-h" className="text-[11px] font-black uppercase tracking-[0.18em] text-stone-500">Upcoming ({upcoming.length})</h2>
        <div className="mt-3 space-y-3">
          {upcoming.length === 0 && <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-[12px] text-stone-500 dark:border-white/15">No upcoming interviews. Request one from any educator's profile — you'll see the proposal appear here.</p>}
          {upcoming.map((m) => (
            <article key={m.id} className="card-surface rounded-2xl p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-pine-800 text-paper dark:bg-amber-glow dark:text-amber-950">
                  <span className="font-display text-xl font-black leading-none">{new Date(m.startsAt).getDate()}</span>
                  <span className="font-mono text-[9px] font-bold uppercase">{new Date(m.startsAt).toLocaleString('en-GB', { month: 'short' })}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[15px] font-bold leading-snug">Interview with {m.teacherName}</p>
                  <p className="mt-0.5 text-[11px] text-stone-500">{new Date(m.startsAt).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} EAT · {m.durationMin} minutes</p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-stone-600 dark:text-stone-300">{m.topic}</p>
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400"><span className={`h-1.5 w-1.5 rounded-full ${m.status === 'confirmed' ? 'bg-emerald-500' : 'bg-amber-400'}`} />{m.status === 'confirmed' ? 'Confirmed — waiting for scheduled time' : 'Proposed — educator notified to confirm'}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:w-44">
                  {m.status === 'proposed' ? (
                    <button onClick={() => confirmMeeting(m.id)} className="btn-primary !py-2.5 text-[11.5px]"><Check size={14} /> Confirm & get link</button>
                  ) : !m.consentGiven ? (
                    <button onClick={() => giveConsent(m.id)} className="btn-amber !py-2.5 text-[11.5px]"><ShieldCheck size={14} /> Consent to record</button>
                  ) : (
                    <button onClick={() => setRoomFor(m.id)} className="btn-amber !py-2.5 text-[11.5px]"><Video size={14} /> Join recorded room</button>
                  )}
                  {!joinable(m) && m.status === 'confirmed' && <p className="text-center text-[9px] font-semibold text-stone-500">Both sides must consent first</p>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* past */}
      <section className="mt-8" aria-labelledby="past-h">
        <h2 id="past-h" className="text-[11px] font-black uppercase tracking-[0.18em] text-stone-500">Recordings & reviews ({past.length})</h2>
        <div className="mt-3 space-y-3">
          {past.map((m) => (
            <article key={m.id} className="card-surface flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper-dim text-pine-800 dark:bg-night-soft dark:text-amber-glow"><MonitorPlay size={20} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13.5px] font-bold">Interview with {m.teacherName}</p>
                <p className="text-[10.5px] text-stone-500">{new Date(m.startsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · Recording {m.recordingId ?? 'REC-5562'} · auto-deletes {new Date(new Date(m.startsAt).getTime() + 180 * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <p className="mt-0.5 flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-wide text-emerald-700 dark:text-emerald-400"><ShieldCheck size={10} /> Access-logged · participants & admins only</p>
              </div>
              {m.status === 'completed' ? (
                <button onClick={() => setReviewFor(m.id)} className="btn-primary shrink-0 !py-2.5 text-[11.5px]"><Star size={14} /> Leave review</button>
              ) : (
                <span className="flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-600/35 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 size={13} /> Reviewed</span>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* ═══ recorded room overlay ═══ */}
      <AnimatePresence>
        {room && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex flex-col bg-[#050d09] p-4 text-paper sm:p-6" role="dialog" aria-modal="true" aria-label="Recorded interview room">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-red-400"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" /> REC · Interview room</p>
                <p className="font-mono text-[10px] text-pine-200">{room.topic.slice(0, 60)}{room.topic.length > 60 ? '…' : ''}</p>
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono text-[9px] font-bold text-pine-200"><Info size={11} /> 180-day retention</span>
              </div>

              {/* video tiles */}
              <div className="relative mt-4 grid flex-1 grid-rows-2 gap-3 sm:grid-cols-2 sm:grid-rows-1">
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-pine-800 to-pine-950">
                  <img src="/images/secondary.jpg" alt={`${room.teacherName} on camera`} className="h-full w-full object-cover opacity-80" />
                  <span className="absolute bottom-3 left-4 rounded-lg bg-black/60 px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur">{room.teacherName} · Educator</span>
                  <span className="absolute right-3 top-3 rounded-full bg-emerald-500/90 px-2 py-0.5 font-mono text-[8.5px] font-black">CONSENTED ●</span>
                </div>
                <div className="relative overflow-hidden rounded-3xl border border-amber-glow/40 bg-gradient-to-br from-amber-950 to-pine-950">
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3">
                    <span className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-glow font-display text-3xl font-black text-amber-950">{(user?.name ?? 'Y')[0].toUpperCase()}</span>
                    <span className="font-display text-lg font-bold">{user?.name ?? 'You'}</span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-amber-glow">Employer · {user?.organisation ?? 'Registered account'}</span>
                  </div>
                  <span className="absolute bottom-3 left-4 rounded-lg bg-black/60 px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur">You · Employer</span>
                </div>
              </div>

              {/* controls */}
              <div className="mt-4 flex items-center justify-center gap-3 sm:gap-5">
                <button onClick={() => setMic((v) => !v)} aria-pressed={mic} aria-label={mic ? 'Mute microphone' : 'Unmute microphone'} className={`flex h-14 w-14 items-center justify-center rounded-2xl transition ${mic ? 'bg-white/10 hover:bg-white/15' : 'bg-red-500 text-white'}`}>{mic ? <Mic size={22} /> : <MicOff size={22} />}</button>
                <button onClick={() => setCam((v) => !v)} aria-pressed={cam} aria-label={cam ? 'Turn camera off' : 'Turn camera on'} className={`flex h-14 w-14 items-center justify-center rounded-2xl transition ${cam ? 'bg-white/10 hover:bg-white/15' : 'bg-red-500 text-white'}`}>{cam ? <Video size={22} /> : <VideoOff size={22} />}</button>
                <button onClick={() => { completeMeeting(room.id); setRoomFor(null); }} className="flex h-14 items-center gap-2 rounded-2xl bg-red-600 px-6 font-bold transition hover:bg-red-500"><PhoneOff size={21} /> End & save recording</button>
              </div>
              <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.25em] text-pine-300">This call is being recorded with both parties' consent · OTF-SEC v4.2</p>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══ review modal ═══ */}
      {reviewTarget && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" onClick={() => setReviewFor(null)} />
          <div role="dialog" aria-modal="true" className="fixed inset-x-4 top-1/2 z-[61] mx-auto max-w-md -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl dark:bg-night-card">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Review {reviewTarget.teacherName}</h3>
              <button onClick={() => setReviewFor(null)} aria-label="Close" className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-white/5"><X size={18} /></button>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-stone-500"><FileText size={11} /> One review per completed interview · moderated within 24h · public on their profile</p>
            <div className="mt-4 flex justify-center gap-2" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} role="radio" aria-checked={stars === s} onClick={() => setStars(s)}><Star size={36} className={s <= stars ? 'fill-amber-400 text-amber-500 transition hover:scale-110' : 'text-stone-300 dark:text-stone-700'} /></button>
              ))}
            </div>
            <label className="label-base mt-4" htmlFor="review-text">Your honest experience (min 20 chars)</label>
            <textarea id="review-text" className="input-base min-h-[110px] resize-y" value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Punctual, prepared, excellent rapport with my P.7 candidates…" autoFocus />
            <button onClick={doReview} disabled={reviewText.trim().length < 20} className="btn-amber mt-3 w-full !py-3.5 disabled:cursor-not-allowed disabled:opacity-40">Publish review</button>
          </div>
        </>
      )}
    </div>
  );
}
