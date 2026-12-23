import { useState } from 'react';
import { Flag, Check, X, Star, BadgeCheck, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '../lib/store';
import Avatar from '../components/Avatar';

interface FlaggedReview { id: string; reviewer: string; educator: string; educatorHue: number; rating: number; text: string; reason: string; }

const SEED_FLAGGED: FlaggedReview[] = [
  { id: 'fr-5562', reviewer: 'Frustrated Parent · Ntinda', educator: 'Sarah Namuli', educatorHue: 340, rating: 1, text: 'WORST teacher ever, do not go near this school they are all fake and corrupt the headteacher too!!', reason: 'Defamation / not about professional conduct' },
  { id: 'fr-5561', reviewer: 'Anonymous · WhatsApp-sourced', educator: 'David Okello', educatorHue: 215, rating: 1, text: 'Call me on 0771 555 444 I know his real results, the school is hiding them lol', reason: 'Contains phone number — bypasses contact-unlock' },
  { id: 'fr-5560', reviewer: 'Competitor Tutor', educator: 'Sophia Nabirye', educatorHue: 345, rating: 1, text: 'Her results are fabricated, I ran past papers with her students and they all failed. Hire me instead — better prices.', reason: 'Competitor solicitation / spam' },
];

export default function AdminModeration() {
  const { toast } = useApp();
  const [queue, setQueue] = useState(SEED_FLAGGED);

  const act = (id: string, action: 'approve' | 'remove') => {
    const item = queue.find((x) => x.id === id);
    setQueue((q) => q.filter((x) => x.id !== id));
    toast(action === 'approve' ? 'success' : 'info', action === 'approve' ? 'Review approved' : 'Review removed', `“${item?.educator}” · moderator decision recorded in audit ledger.`);
  };

  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><Flag size={22} /> Content moderation</h1>
      <p className="mt-1 text-[11.5px] text-stone-500">Review queue — one decision per item, all decisions logged immutably.</p>

      {queue.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-emerald-500/40 bg-emerald-50/50 px-6 py-16 text-center dark:bg-emerald-950/20">
          <BadgeCheck size={44} className="text-emerald-500" />
          <h2 className="mt-3 font-display text-xl font-black">Queue clear — beautifully done</h2>
          <p className="mt-1 text-[12px] text-stone-500">No flagged reviews waiting. Median resolution time this week: 3h 41m.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {queue.map((r) => (
            <article key={r.id} className="card-surface overflow-hidden rounded-3xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-400/25 bg-red-50/60 px-6 py-2.5 dark:bg-red-950/25">
                <span className="flex items-center gap-2 font-mono text-[9.5px] font-black uppercase tracking-[0.2em] text-red-700 dark:text-red-300"><AlertTriangle size={12} /> Flagged · {r.reason}</span>
                <span className="font-mono text-[9.5px] text-stone-500">{r.id}</span>
              </div>
              <div className="grid gap-4 p-6 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={r.educator} hue={r.educatorHue} size={40} />
                    <div><p className="text-[12px] font-extrabold">{r.educator}</p><p className="text-[9.5px] text-stone-500">Review by {r.reviewer}</p></div>
                  </div>
                  <div className="mt-2 flex gap-0.5">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={13} className={s <= r.rating ? 'fill-amber-400 text-amber-500' : 'text-stone-300 dark:text-stone-700'} />)}</div>
                  <blockquote className="mt-2 rounded-2xl border border-stone-900/10 bg-paper p-4 text-[12px] leading-relaxed dark:border-white/10 dark:bg-night-soft">“{r.text}”</blockquote>
                </div>
                <div className="flex flex-col justify-center gap-2 sm:col-span-5">
                  <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-stone-500">Moderator decision</p>
                  <button onClick={() => act(r.id, 'approve')} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-emerald-600/50 py-3.5 text-[12px] font-black text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40"><Check size={17} strokeWidth={3} /> Keep review<span className="font-normal normal-case opacity-70">— it's fair criticism</span></button>
                  <button onClick={() => act(r.id, 'remove')} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-red-500/50 py-3.5 text-[12px] font-black text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"><Trash2 size={17} /> Remove review<span className="font-normal normal-case opacity-70">— violates policy</span></button>
                  <button onClick={() => act(r.id, 'remove')} className="flex items-center justify-center gap-2 rounded-2xl border border-stone-900/12 py-2.5 text-[10.5px] font-bold text-stone-500 transition hover:border-red-400 hover:text-red-600 dark:border-white/12"><X size={13} /> Remove + warn reviewer account</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.25em] text-stone-400">moderation SLA: acknowledge &lt; 24h · decision &lt; 72h · appeal window 14 days · all actions in the audit ledger</p>
    </div>
  );
}
