import { useState } from 'react';
import { MessageSquare, ShieldCheck, Info, Trash2, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/store';
import { SEED_TEACHERS, rankScore } from '../lib/data';
import Avatar from '../components/Avatar';

export default function Messages() {
  const { messages, allTeachers } = useApp();
  // all threads we have (seeded David Okello + any teacher with messages)
  const threadIds = Object.keys(messages);
  const [active, setActive] = useState<string | null>(threadIds[0] ?? null);
  const [filter, setFilter] = useState('');

  const threads = threadIds
    .map((id) => ({ id, teacher: allTeachers.find((t) => t.id === id) ?? SEED_TEACHERS.find((t) => t.id === id) }))
    .filter((t) => t.teacher && (!filter.trim() || t.teacher.name.toLowerCase().includes(filter.trim().toLowerCase())))
    .sort((a, b) => rankScore(b.teacher!) - rankScore(a.teacher!));

  const activeTeacher = threads.find((t) => t.id === active)?.teacher ?? threads[0]?.teacher;
  const thread = activeTeacher ? messages[activeTeacher.id] ?? [] : [];

  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><MessageSquare size={22} /> Scheduling messages</h1>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-stone-500">
        <span className="flex items-center gap-1.5"><ShieldCheck size={12} className="text-emerald-600" /> Emails, phone numbers and links are automatically blocked</span>
        <span className="flex items-center gap-1.5"><Info size={12} /> Keep exchanges about interviews & scheduling</span>
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        {/* thread list */}
        <div className="lg:col-span-4">
          <div className="relative mb-2">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search conversations…" aria-label="Search conversations" className="input-base !pl-9 !text-[12px]" />
          </div>
          <div className="card-surface divide-y divide-stone-900/8 overflow-hidden rounded-2xl dark:divide-white/8">
            {threads.map(({ id, teacher }) => {
              const last = messages[id][messages[id].length - 1];
              const isActive = activeTeacher?.id === id;
              return (
                <button key={id} onClick={() => setActive(id)} className={`flex w-full items-start gap-3 p-4 text-left transition ${isActive ? 'bg-pine-50 dark:bg-white/5' : 'hover:bg-pine-50/50 dark:hover:bg-white/[0.03]'}`}>
                  <Avatar name={teacher!.name} hue={teacher!.hue} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-extrabold">{teacher!.name}</span>
                    <span className="mt-0.5 line-clamp-1 text-[10.5px] text-stone-500">{last?.text}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[8.5px] text-stone-400">{last ? new Date(last.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</span>
                </button>
              );
            })}
            {threads.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-[12px] text-stone-500">No conversations yet. Message an educator from their profile — unlocking a contact isn't required to chat, only scheduling text is allowed.</p>
                <Link to="/search" className="btn-primary mt-4 !py-2.5 text-[11.5px]">Find educators</Link>
              </div>
            )}
          </div>
        </div>

        {/* active thread */}
        <div className="lg:col-span-8">
          {activeTeacher ? (
            <div className="card-surface flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl">
              <div className="flex items-center gap-3 border-b border-stone-900/8 bg-paper-dim px-5 py-3.5 dark:border-white/8 dark:bg-night-soft">
                <Avatar name={activeTeacher.name} hue={activeTeacher.hue} size={40} />
                <div className="min-w-0">
                  <Link to={`/teacher/${activeTeacher.id}`} className="block truncate text-[13px] font-extrabold hover:underline">{activeTeacher.name}</Link>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-stone-500">{activeTeacher.role.replace('_', ' ')} · {activeTeacher.district}</p>
                </div>
                <Link to={`/teacher/${activeTeacher.id}`} className="ml-auto rounded-xl border border-stone-900/12 px-3 py-2 text-[10.5px] font-bold hover:border-pine-500 dark:border-white/12">View profile</Link>
              </div>
              <div className="flex-1 space-y-2.5 overflow-y-auto bg-paper p-4 dark:bg-night-soft">
                {thread.map((m) => (
                  <div key={m.id} className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[12.5px] leading-snug shadow-sm ${m.from === 'me' ? 'ml-auto rounded-br-md bg-pine-800 text-paper dark:bg-amber-glow dark:text-amber-950' : 'mr-auto rounded-bl-md border border-stone-900/10 bg-white dark:border-white/10 dark:bg-night-card'}`}>
                    {m.text}
                    <span className={`mt-1 block font-mono text-[8px] ${m.from === 'me' ? 'opacity-60' : 'text-stone-400'}`}>{new Date(m.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-stone-900/8 bg-white px-4 py-3 dark:border-white/8 dark:bg-night-card">
                <p className="flex items-center justify-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-stone-400"><ShieldCheck size={10} /> Send contact details from an unlocked profile — not in this thread</p>
                <Link to={`/teacher/${activeTeacher.id}`} className="btn-primary mt-2 w-full !py-2.5 text-[12px]">Continue on {activeTeacher.name.split(' ')[0]}'s profile</Link>
              </div>
            </div>
          ) : (
            <p className="card-surface flex h-full items-center justify-center rounded-2xl p-10 text-center text-[12.5px] text-stone-500">Select a conversation to view the scheduling thread.</p>
          )}
        </div>
      </div>

      {/* retention note */}
      <p className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-stone-400"><Trash2 size={11} /> Threads older than 180 days are auto-purged with interview recordings · Messages are never used for advertising · Reports reviewed by the trust & safety desk within 24h</p>
    </div>
  );
}
