import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'General enquiry', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [ref] = useState(`OTF-${Math.floor(100000 + Math.random() * 900000)}`);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(form.email) || form.message.trim().length < 10) {
      setError('Please fill your name, a valid email and a message of at least 10 characters.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-black tracking-tight">Get in touch with our team</h1>
      <p className="mt-2 max-w-lg text-[13px] text-stone-600 dark:text-stone-300">Recruitment season or not, we answer. Schools, parents, educators, partners and press.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {[
            { icon: MapPin, title: 'Head office', lines: ['Bunga, Kampala, Uganda'] },
            { icon: Phone, title: 'Call us', lines: ['0742259976', '0775566832'], href: 'tel:+256742259976' },
            { icon: Mail, title: 'Email', lines: ['hello@teacherfinder.ug', 'schools@teacherfinder.ug (bulk hiring)', 'support@teacherfinder.ug (account help)'], href: 'mailto:hello@teacherfinder.ug' },
            { icon: Clock, title: 'Hours', lines: ['Mon–Fri: 8:00 – 18:00 EAT', 'Saturday: 9:00 – 14:00 · PLE/UCE exam weeks: extended support'] },
          ].map(({ icon: Icon, title, lines, href }) => (
            <div key={title} className="flex items-start gap-4 rounded-2xl border border-stone-900/10 bg-white p-5 dark:border-white/10 dark:bg-night-card">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950"><Icon size={20} /></span>
              <div className="text-[12.5px] leading-relaxed">
                <p className="font-extrabold">{title}</p>
                {lines.map((l, i) => title === 'Call us' ? <a key={i} href={i === 0 ? 'tel:+256742259976' : 'tel:+256775566832'} className="block text-pine-800 underline underline-offset-2 dark:text-amber-glow">{l}</a> : href && i === 0 ? <a key={i} href={href} className="block text-pine-800 underline underline-offset-2 dark:text-amber-glow">{l}</a> : <p key={i} className="text-stone-600 dark:text-stone-300">{l}</p>)}
              </div>
            </div>
          ))}
          <a href="tel:+256775566832" className="btn-primary flex items-center justify-center gap-2 rounded-2xl py-4 text-[13px] font-black"><Phone size={19} /> Call 0775566832</a>
        </div>

        <div className="lg:col-span-3">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-emerald-600/30 bg-emerald-50 p-10 text-center dark:bg-emerald-950/30">
              <CheckCircle2 size={56} className="text-emerald-500" strokeWidth={1.6} />
              <h2 className="mt-4 font-display text-2xl font-black">Thanks for reaching out</h2>
              <p className="mt-1.5 max-w-sm text-[13px] text-stone-600 dark:text-stone-300">Reference <code className="font-mono font-bold">{ref}</code>. We typically reply within the business hour, check {form.email}.</p>
              <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: 'General enquiry', message: '' }); }} className="btn-ghost mt-6">Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} className="card-surface rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold">How can we help?</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label className="label-base" htmlFor="c-name">Your name *</label><input id="c-name" className="input-base" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sarah Namuli" /></div>
                <div><label className="label-base" htmlFor="c-email">Email *</label><input id="c-email" type="email" className="input-base" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
              </div>
              <div className="mt-4">
                <label className="label-base" htmlFor="c-subject">Subject</label>
                <select id="c-subject" className="input-base" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                  {['General enquiry', 'I am a school hiring educators', 'I am an educator needing help', 'Payment / refund issue', 'Verification support', 'Partnership / NGO enquiry', 'Report a problem with a profile'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="mt-4">
                <label className="label-base" htmlFor="c-msg">Message *</label>
                <textarea id="c-msg" className="input-base min-h-[140px] resize-y" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us what you need…" />
              </div>
              {error && <p role="alert" className="mt-3 rounded-xl border border-red-400/40 bg-red-50 px-4 py-2.5 text-[11.5px] font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
              <button type="submit" className="btn-primary mt-4 w-full !py-3.5"><Send size={16} /> Send message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
