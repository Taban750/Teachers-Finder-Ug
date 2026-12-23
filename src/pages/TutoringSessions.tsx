import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Video } from 'lucide-react';
import { useApp } from '../lib/store';
import { sessionEmail, sessionTime, updateTutoring, useTutoring, type TutoringSession } from '../lib/tutoring';
import { fmtUGX } from '../lib/data';
import PaymentModal from '../components/PaymentModal';
import TeachingRoom from '../components/TeachingRoom';

export default function TutoringSessions() {
  const { user, feeSettings, toast } = useApp();
  const sessions = useTutoring();
  const [payFor, setPayFor] = useState<string | null>(null);
  const [room, setRoom] = useState<string | null>(null);
  const email = user?.email.toLowerCase();
  const mine = sessions.filter((s) => s.studentEmail.toLowerCase() === email || s.teacherEmail.toLowerCase() === email);
  const confirm = (session: TutoringSession) => {
    updateTutoring(session.id, { status: 'confirmed' });
    toast('success', 'Session confirmed', 'An email draft is available on the session card.');
  };
  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black"><CalendarClock size={22} /> My tutoring sessions</h1>
      <p className="mt-2 text-sm text-stone-500">Requests are saved in this browser for the demo. The teacher confirms the time before the learner opens the video room.</p>
      <Link to="/tutors" className="btn-primary mt-4">Find an online tutor</Link>
      <div className="mt-5 space-y-3">
        {!mine.length && <p className="text-sm text-stone-500">No sessions yet.</p>}
        {mine.map((s) => {
          const teacher = s.teacherEmail.toLowerCase() === email;
          return <article key={s.id} className="card-surface rounded-2xl p-5">
            <h2 className="font-display text-lg font-bold">{s.subject}</h2>
            <p className="text-sm">With {teacher ? s.studentName : s.teacherName}</p>
            <p className="mt-1 text-sm text-stone-500">{sessionTime(s.startsAt)} · {s.durationMin} minutes</p>
            <p className="mt-2 text-xs font-bold uppercase text-stone-500">{s.status} · {s.demoPaid ? 'Demo payment recorded' : 'Payment pending'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.status === 'requested' && teacher && <button className="btn-primary" onClick={() => confirm(s)}>Confirm time</button>}
              {s.status === 'confirmed' && !s.demoPaid && !teacher && <button className="btn-amber" onClick={() => setPayFor(s.id)}>Demo pay {fmtUGX(feeSettings.meetingFee)}</button>}
              {s.status === 'confirmed' && s.demoPaid && <button className="btn-primary" onClick={() => setRoom(s.roomName)}><Video size={16} /> Join lesson</button>}
              {s.status === 'confirmed' && s.demoPaid && <button className="btn-ghost" onClick={() => updateTutoring(s.id, { status: 'completed' })}>Mark complete</button>}
              <a className="btn-ghost" href={sessionEmail(s, !teacher)}>Draft email</a>
            </div>
          </article>;
        })}
      </div>
      <p className="mt-5 text-xs text-stone-500">Joining loads the public Jitsi Meet service inside the app. Camera and microphone use depend on browser permission. This preview does not collect real payments or send email automatically.</p>
      <PaymentModal open={!!payFor} title="Tutoring video access" lines={[{ label: 'Video session', amountUgx: feeSettings.meetingFee }]}
        onClose={() => setPayFor(null)} onPaid={() => { if (payFor) updateTutoring(payFor, { demoPaid: true }); }} />
      {room && <TeachingRoom roomName={room} onClose={() => setRoom(null)} />}
    </div>
  );
}
