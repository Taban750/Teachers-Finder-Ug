import { useState } from 'react';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { FAQS } from '../lib/data';
import { Link } from 'react-router-dom';

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow"><MessageCircleQuestion size={13} /> FAQ</p>
      <h1 className="mt-2 font-display text-4xl font-black tracking-tight">Answers, before you ask.</h1>
      <p className="mt-2 text-[13px] text-stone-600 dark:text-stone-300">Everything schools, parents and educators need to know — fees, verification, interviews, data privacy and refunds.</p>
      <div className="mt-8 divide-y divide-stone-900/10 overflow-hidden rounded-3xl border border-stone-900/10 bg-white shadow-[var(--shadow-card)] dark:divide-white/10 dark:border-white/10 dark:bg-night-card">
        {FAQS.map((item, i) => (
          <div key={i}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-pine-50/60 dark:hover:bg-white/5">
              <span className="text-[13.5px] font-extrabold">{item.q}</span>
              <ChevronDown size={18} className={`shrink-0 text-pine-600 transition-transform duration-300 dark:text-amber-glow ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <div className="px-6 pb-5 text-[12.5px] leading-relaxed text-stone-600 dark:text-stone-300">{item.a}</div>}
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-amber-glow/40 bg-amber-glow/10 p-5 text-center">
        <p className="font-display text-lg font-bold">Still curious?</p>
        <p className="mt-1 text-[12px] text-stone-600 dark:text-stone-300">Our Kampala desk answers in business hours — usually within the hour.</p>
        <Link to="/contact" className="btn-primary mt-3 !py-2.5 text-[12px]">Contact us</Link>
      </div>
    </div>
  );
}
