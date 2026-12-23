import { useState, type FormEvent } from 'react';
import { CalendarClock, Video } from 'lucide-react';
import { useApp } from '../lib/store';
import { fmtUGX, type Meeting } from '../lib/data';
import PaymentModal from '../components/PaymentModal';

function formatMeetingTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Kampala',
  }).format(new Date(value)) + ' EAT';
}

function MeetingCard({ meeting }: { meeting: Meeting }) {
  const { scheduleMeeting, payMeeting, completeMeeting, reviewMeeting, feeSettings } = useApp();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(5);
  const schedule = (event: FormEvent) => {
    event.preventDefault();
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' || parsed.hostname !== 'meet.google.com' || parsed.pathname === '/') throw new Error();
      scheduleMeeting(meeting.id, parsed.toString());
      setError('');
    } catch {
      setError('Enter a Google Meet meeting link, such as https://meet.google.com/abc-defg-hij.');
    }
  };
  const subject = encodeURIComponent('Teacher Finder meeting: ' + meeting.topic);
  const body = encodeURIComponent('Meeting with ' + meeting.teacherName + '\n' + formatMeetingTime(meeting.startsAt) + '\n' + meeting.durationMin + ' minutes\n' + meeting.topic);
  return (
    <article className="card-surface rounded-2xl p-5">
      <h3 className="font-display text-lg font-bold">{meeting.teacherName}</h3>
      <p className="text-sm text-stone-500">{formatMeetingTime(meeting.startsAt)} · {meeting.durationMin} minutes</p>
      <p className="mt-2 text-sm">{meeting.topic}</p>
      <p className="mt-2 text-xs font-bold uppercase text-stone-500">{meeting.status}</p>
      {meeting.status === 'proposed' && (
        <form onSubmit={schedule} className="mt-4 space-y-2">
          <label className="label-base" htmlFor={'url-' + meeting.id}>Google Meet link</label>
          <input id={'url-' + meeting.id} type="url" required className="input-base" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://meet.google.com/..." />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button className="btn-primary" type="submit">Schedule meeting</button>
        </form>
      )}
      {meeting.status === 'confirmed' && (
        <div className="mt-4 flex flex-wrap gap-3">
          {!meeting.meetingPaid ? (
            <button className="btn-amber" onClick={() => setPayOpen(true)}>Pay {fmtUGX(feeSettings.meetingFee)} to unlock Meet</button>
          ) : meeting.meetUrl ? (
            <>
              <a className="btn-primary" href={meeting.meetUrl} target="_blank" rel="noreferrer"><Video size={16} /> Open Google Meet</a>
              <button className="btn-ghost" onClick={() => completeMeeting(meeting.id)}>Mark complete</button>
            </>
          ) : <p className="text-sm">No Meet link is available for this demo meeting.</p>}
        </div>
      )}
      {meeting.participantEmail && (
        <a className="mt-3 inline-block text-sm font-bold underline" href={'mailto:' + encodeURIComponent(meeting.participantEmail) + '?subject=' + subject + '&body=' + body}>
          Draft meeting email
        </a>
      )}
      {meeting.status === 'completed' && (
        <form className="mt-4 space-y-2" onSubmit={(event) => { event.preventDefault(); reviewMeeting(meeting.id, meeting.teacherId, rating, review); }}>
          <label className="label-base" htmlFor={'review-' + meeting.id}>Meeting review</label>
          <textarea id={'review-' + meeting.id} required minLength={20} className="input-base" value={review} onChange={(event) => setReview(event.target.value)} />
          <select aria-label="Rating" className="input-base" value={rating} onChange={(event) => setRating(Number(event.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
          <button className="btn-primary">Publish review</button>
        </form>
      )}
      <PaymentModal open={payOpen} title="Unlock video meeting" lines={[{ label: 'Google Meet access', amountUgx: feeSettings.meetingFee }]}
        onClose={() => setPayOpen(false)} onPaid={(method) => payMeeting(meeting.id, method)} />
    </article>
  );
}

export default function Interviews() {
  const { meetings, addMeeting } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState(30);
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const starts = new Date(date + 'T' + time + ':00+03:00');
    if (!Number.isFinite(starts.getTime()) || starts.getTime() <= Date.now()) {
      setError('Choose a future date and time in East Africa Time.');
      return;
    }
    if (topic.trim().length < 8 || !name.trim()) {
      setError('Enter a participant name and a topic of at least 8 characters.');
      return;
    }
    addMeeting({ teacherId: 'guest-' + crypto.randomUUID(), teacherName: name.trim(), participantEmail: email.trim(), startsAt: starts.toISOString(), durationMin: duration, topic: topic.trim() });
    setName(''); setEmail(''); setDate(''); setTopic(''); setError('');
  };
  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black"><CalendarClock size={22} /> Meetings</h1>
      <p className="mt-2 text-sm text-stone-500">Request a meeting with a teacher, student or employer. This local demo uses simulated payments and email drafts.</p>
      <form onSubmit={submit} className="card-surface mt-5 grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
        <h2 className="font-display text-lg font-bold sm:col-span-2">Request a meeting</h2>
        <label>Participant name<input required className="input-base mt-1" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Participant email<input type="email" required className="input-base mt-1" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Date<input type="date" required className="input-base mt-1" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label>Time (EAT)<input type="time" required className="input-base mt-1" value={time} onChange={(event) => setTime(event.target.value)} /></label>
        <label>Duration<select className="input-base mt-1" value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
          {[15, 30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}
        </select></label>
        <label className="sm:col-span-2">Topic<textarea required minLength={8} className="input-base mt-1" value={topic} onChange={(event) => setTopic(event.target.value)} /></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary" type="submit">Request meeting</button>
      </form>
      <h2 className="mt-8 font-display text-xl font-bold">Meeting history</h2>
      <div className="mt-3 space-y-3">
        {meetings.length ? meetings.map((meeting) => <MeetingCard key={meeting.id} meeting={meeting} />) : <p>No meetings yet.</p>}
      </div>
    </div>
  );
}
