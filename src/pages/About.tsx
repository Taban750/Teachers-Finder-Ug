import { Link } from 'react-router-dom';
import { Target, Eye, ShieldCheck, MapPin, Users, BadgeCheck, HeartHandshake, ArrowRight } from 'lucide-react';
import Avatar from '../components/Avatar';

const TEAM = [
  { name: 'Ronald Kalema', role: 'Founder & CEO', hue: 210, bio: 'Former UNEB assessment officer. Founded Teacher Finder UG in 2019 to fix Uganda\'s teacher-hiring chaos.' },
  { name: 'Hellen Namusoso', role: 'Head of Educator Verification', hue: 330, bio: 'Former headteacher. Leads the 11-person Kampala verification desk processing 240 applications a week.' },
  { name: 'Dr. Ivan Ssenyonjo', role: 'Head of Safety & Data', hue: 150, bio: 'Data protection officer. DPPA 2019 compliance, recorded-interview infrastructure and audit systems.' },
  { name: 'Patience Adoch', role: 'Head of Schools & Partnerships', hue: 20, bio: 'Former DEO. Manages relationships with 1,600+ schools and the annual national hiring calendar.' },
];
const MILESTONES = [
  { y: '2019', t: 'Founded with 40 seed profiles' },
  { y: '2021', t: 'First 100 schools onboarded; launched contact-unlock model' },
  { y: '2022', t: 'Recorded platform interviews introduced; UNEB partnership for PLE season' },
  { y: '2023', t: 'Expanded to all 134 districts; launched visibility boosts' },
  { y: '2024', t: '30,000 lifetime connections; DPPA 2019 certification renewed' },
  { y: '2026', t: '9,800+ verified educators · CV generator · opportunities board' },
];

export default function About() {
  return (
    <div>
      <section className="relative overflow-hidden bg-pine-950 py-16 text-paper">
        <img src="/images/hero-classroom.jpg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-pine-950/90 to-pine-950/20" />
        <div className="relative mx-auto max-w-7xl px-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-glow">About us</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">Connecting Uganda with educators who care</h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-pine-100">Online Teacher Finder UG is Uganda's most trusted educator marketplace, connecting nursery, primary, secondary and university classrooms with ID verified teachers, tutors and lecturers since 2019.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Target, title: 'Our mission', text: "To connect educators, learners and institutions through a welcoming platform that makes teaching talent and learning opportunities easier to discover." },
            { icon: Eye, title: 'Our vision', text: "A future where every learner can find inspiring educators and every educator has the opportunity to grow, connect and make a difference." },
            { icon: ShieldCheck, title: 'Our promise', text: "We aim to make every connection clear, respectful and worthwhile, with helpful information, transparent pricing and support along the way." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card-surface rounded-3xl p-6">
              <Icon size={26} className="text-pine-600 dark:text-amber-glow" />
              <h2 className="mt-3 font-display text-xl font-bold">{title}</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">{text}</p>
            </div>
          ))}
        </div>

        <section className="mt-12" aria-labelledby="values-heading">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">What guides us</p>
          <h2 id="values-heading" className="mt-2 font-display text-3xl font-black tracking-tight">Our core values</h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">These values shape how we serve educators, learners and the institutions that support them.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: HeartHandshake, title: 'Integrity', text: 'We value honesty, clear information and responsible decisions in every interaction.' },
              { icon: Users, title: 'Inclusion', text: 'We welcome diverse backgrounds, learning needs and teaching journeys.' },
              { icon: BadgeCheck, title: 'Excellence', text: 'We strive for quality and keep improving the experience for our community.' },
              { icon: Target, title: 'Opportunity', text: 'We help talent find pathways to teach, learn and grow.' },
              { icon: ShieldCheck, title: 'Respect', text: 'We treat people and their information with care.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="card-surface rounded-3xl p-5">
                <Icon size={24} className="text-pine-600 dark:text-amber-glow" />
                <h3 className="mt-3 font-display text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-black tracking-tight">Our community at a glance</h2>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[['9,800+', 'verified educators'], ['1,687', 'schools & organisations'], ['30,000+', 'lifetime connections'], ['134', 'districts covered'], ['4.8★', 'average educator rating'], ['92%', 'schools re-hire through us']].map(([n, l]) => (
                <div key={l} className="rounded-2xl border border-stone-900/10 bg-paper-dim p-4 dark:border-white/10 dark:bg-night-soft">
                  <p className="font-display text-2xl font-black tabular text-pine-800 dark:text-amber-glow">{n}</p>
                  <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wide text-stone-500">{l}</p>
                </div>
              ))}
            </div>
            <h2 className="mt-8 font-display text-xl font-bold">Our story</h2>
            <ol className="mt-3 border-l-2 border-pine-200 pl-5 dark:border-pine-800">
              {MILESTONES.map((m) => (
                <li key={m.y} className="relative pb-4 text-[12.5px]"><span className="absolute -left-[26.5px] top-1 h-3 w-3 rounded-full border-2 border-pine-600 bg-paper dark:bg-night" /><strong className="font-mono text-[11px] text-pine-700 dark:text-amber-glow">{m.y}</strong>, {m.t}</li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="font-display text-3xl font-black tracking-tight">Meet the team</h2>
            <div className="mt-5 space-y-3">
              {TEAM.map((p) => (
                <div key={p.name} className="flex items-start gap-4 rounded-2xl border border-stone-900/10 bg-white p-4 dark:border-white/10 dark:bg-night-card">
                  <Avatar name={p.name} hue={p.hue} size={56} />
                  <div>
                    <p className="text-[13px] font-extrabold">{p.name}</p>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-amber-deep dark:text-amber-glow">{p.role}</p>
                    <p className="mt-1 text-[11.5px] leading-snug text-stone-600 dark:text-stone-300">{p.bio}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-amber-glow/40 bg-amber-glow/10 p-5">
              <p className="flex items-center gap-2 font-display text-base font-bold"><HeartHandshake size={18} /> Partner with us</p>
              <p className="mt-1 text-[12px] leading-relaxed">District education offices, teacher colleges and education NGOs, let's put your educators in front of every school in your district.</p>
              <Link to="/contact" className="btn-primary mt-3 !py-2 text-[11.5px]">Talk to partnerships <ArrowRight size={13} /></Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center rounded-3xl border border-stone-900/10 bg-pine-950 px-6 py-12 text-center text-paper dark:border-white/10">
          <Users size={30} className="text-amber-glow" />
          <h2 className="mt-3 font-display text-3xl font-black">Find your next teaching connection</h2>
          <p className="mt-2 max-w-md text-[13px] text-pine-200">Join free to browse, register for UGX 10,000 to get listed or unlock interview leads, and hire with evidence.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/search" className="btn-amber">Browse educators <ArrowRight size={15} /></Link>
            <Link to="/register" className="rounded-xl border border-white/30 px-5 py-3 text-[13px] font-bold text-paper hover:bg-white/10"><BadgeCheck size={15} className="mr-1.5 inline" />Register, UGX 10,000</Link>
          </div>
          <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-pine-300"><MapPin size={11} /> Bunga · Kampala · Uganda</p>
        </div>
      </section>
    </div>
  );
}
