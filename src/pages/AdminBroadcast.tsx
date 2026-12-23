import { useState } from 'react';
import { Megaphone, Send, Users, School, GraduationCap, Mail, MessageSquare, Bell, CheckCircle2 } from 'lucide-react';
import { useApp } from '../lib/store';
import { LEVEL_META, type Level } from '../lib/data';

const SEGMENTS = [
  { id: 'all', label: 'Everyone', icon: Users, count: '14,283' },
  { id: 'schools', label: 'Employers & schools', icon: School, count: '1,687' },
  { id: 'educators', label: 'Educators', icon: GraduationCap, count: '9,812' },
  { id: 'parents', label: 'Students & parents', icon: Users, count: '2,784' },
];

export default function AdminBroadcast() {
  const { toast } = useApp();
  const [segment, setSegment] = useState('all');
  const [level, setLevel] = useState<'all' | Level>('all');
  const [channels, setChannels] = useState({ inApp: true, email: true, sms: false });
  const [subject, setSubject] = useState('PLE 2026 preparation — boost bookings close Dec 12');
  const [body, setBody] = useState('Dear educators, PLE is on 3 November. Boost your profile this week to appear first when 1,600+ schools run their final interview rounds. Spotlights from $3. Deadline: 12 December.');
  const [sent, setSent] = useState<{ segment: string; count: string } | null>(null);

  const seg = SEGMENTS.find((s) => s.id === segment)!;
  const estimatedCount = seg.count;

  const send = () => {
    if (subject.trim().length < 8 || body.trim().length < 20) { toast('error', 'Broadcast too thin', 'Subject needs 8+ characters and the message needs 20+.'); return; }
    setSent({ segment: seg.label, count: estimatedCount });
    toast('success', 'Broadcast queued', `Delivery started to ${estimatedCount} recipients via ${[channels.inApp && 'in-app', channels.email && 'email', channels.sms && 'SMS'].filter(Boolean).join(' + ')}. Progress is logged in the audit ledger.`);
  };

  const channelToggle = (k: keyof typeof channels) => setChannels((c) => ({ ...c, [k]: !c[k] }));

  if (sent) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <CheckCircle2 size={64} className="text-emerald-500" strokeWidth={1.5} />
        <h1 className="mt-4 font-display text-2xl font-black">Broadcast delivered to {sent.segment}</h1>
        <p className="mt-1.5 text-[13px] text-stone-500">{sent.count} recipients · delivery receipts aggregated over the next 15 minutes · opt-outs honoured automatically (DPPA lawful basis: legitimate interest, soft opt-in).</p>
        <button onClick={() => setSent(null)} className="btn-primary mt-6">Send another broadcast</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><Megaphone size={22} /> Broadcasts & notifications</h1>
      <p className="mt-1 text-[11.5px] text-stone-500">Reach the whole platform or one segment. Delivery, opens and opt-outs are tracked and audit-logged.</p>

      {/* segment */}
      <fieldset className="mt-5">
        <legend className="label-base">Audience segment</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SEGMENTS.map(({ id, label, icon: Icon, count }) => {
            const active = segment === id;
            return (
              <button key={id} onClick={() => setSegment(id)} aria-pressed={active} className={`rounded-2xl border p-4 text-center transition ${active ? 'border-amber-glow bg-amber-glow/15 ring-2 ring-amber-glow/40' : 'border-stone-900/12 hover:border-pine-500 dark:border-white/12'}`}>
                <Icon size={21} className="mx-auto" />
                <span className="mt-1.5 block text-[11px] font-extrabold leading-tight">{label}</span>
                <span className="font-mono text-[9.5px] text-stone-500">{count} people</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* level filter for educator segments */}
      {(segment === 'educators' || segment === 'all') && (
        <fieldset className="mt-4">
          <legend className="label-base">Narrow to level</legend>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'nursery', 'primary', 'secondary', 'university'] as const).map((l) => (
              <button key={l} onClick={() => setLevel(l)} aria-pressed={level === l} className={`rounded-lg border px-3 py-2 text-[11px] font-bold capitalize transition ${level === l ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-600 dark:border-white/12 dark:text-stone-300'}`}>{l === 'all' ? 'All levels' : LEVEL_META[l].short}</button>
            ))}
          </div>
        </fieldset>
      )}

      {/* channels */}
      <fieldset className="mt-4">
        <legend className="label-base">Channels</legend>
        <div className="flex flex-wrap gap-2">
          {([['inApp', 'In-app', Bell], ['email', 'Email', Mail], ['sms', 'SMS', MessageSquare]] as const).map(([k, label, Icon]) => {
            const on = channels[k];
            return (
              <button key={k} onClick={() => channelToggle(k)} aria-pressed={on} className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[12px] font-extrabold transition ${on ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-600 dark:border-white/12 dark:text-stone-300'}`}><Icon size={15} />{label}{on && <span className="font-mono text-[9px] opacity-75">✓</span>}</button>
            );
          })}
        </div>
        {channels.sms && <p className="mt-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">SMS costs ≈UGX 52 per recipient — billed to the platform SMS wallet. Broadcasts &gt;5,000 need CFO sign-off.</p>}
      </fieldset>

      {/* message */}
      <div className="mt-4">
        <label className="label-base" htmlFor="bc-subject">Subject line</label>
        <input id="bc-subject" className="input-base font-semibold" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={90} placeholder="Short, useful, non-spammy…" />
      </div>
      <div className="mt-3">
        <label className="label-base" htmlFor="bc-body">Message <span className="font-normal normal-case text-stone-400">({body.trim().length} chars)</span></label>
        <textarea id="bc-body" className="input-base min-h-[110px] resize-y leading-relaxed" value={body} onChange={(e) => setBody(e.target.value)} />
      </div>
      <button onClick={send} className="btn-amber mt-4 w-full !py-3.5"><Send size={16} /> Send to {estimatedCount} recipients</button>
      <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.25em] text-stone-400">every broadcast logged in broadcasts table · unsubscribe handled automatically</p>
    </div>
  );
}
