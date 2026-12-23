import { Link } from 'react-router-dom';
import { Facebook, MapPin, Phone, Mail, MessageCircle, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-stone-900/10 bg-pine-950 text-pine-100 dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-3">
            <div className="flex items-center gap-2.5">
              <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
                <rect width="64" height="64" rx="14" fill="#f2b53a" />
                <path d="M32 10 L54 22 L32 34 L10 22 Z" fill="#0c211a" />
                <path d="M18 27.5 L18 39 C18 42.5 24 46 32 46 C40 46 46 42.5 46 39 L46 27.5 L32 35.5 Z" fill="#0c211a" opacity="0.85" />
              </svg>
              <p className="font-display text-lg font-black text-paper">Teacher Finder <span className="text-amber-glow">UG</span></p>
            </div>
            <p className="mt-3 max-w-[34ch] text-[12px] leading-relaxed text-pine-200">Uganda's trusted marketplace connecting schools, parents and students with verified nursery, primary, secondary and university educators — since 2019.</p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-glow/30 bg-amber-glow/10 px-3 py-2 text-[10.5px] font-semibold text-amber-glow">
              <ShieldCheck size={14} /> Data Protection & Privacy Act, 2019 compliant
            </div>
          </div>

          <nav className="md:col-span-2" aria-label="Marketplace">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-glow">Marketplace</p>
            <ul className="mt-3 space-y-2 text-[12px] font-semibold">
              <li><Link to="/search?level=nursery" className="hover:text-amber-glow">Nursery Teachers</Link></li>
              <li><Link to="/search?level=primary" className="hover:text-amber-glow">Primary Teachers</Link></li>
              <li><Link to="/search?level=secondary" className="hover:text-amber-glow">Secondary Teachers</Link></li>
              <li><Link to="/search?level=university" className="hover:text-amber-glow">Lecturers</Link></li>
              <li><Link to="/search?role=private_tutor" className="hover:text-amber-glow">Private Tutors</Link></li>
              <li><Link to="/tutors" className="hover:text-amber-glow">Online tutoring</Link></li>
              <li><Link to="/search?role=intern_volunteer" className="hover:text-amber-glow">Interns & Volunteers</Link></li>
              <li><Link to="/opportunities" className="hover:text-amber-glow">Vacancies Board</Link></li>
            </ul>
          </nav>

          <nav className="md:col-span-2" aria-label="Company">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-glow">Company</p>
            <ul className="mt-3 space-y-2 text-[12px] font-semibold">
              <li><Link to="/about" className="hover:text-amber-glow">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-glow">How It Works</Link></li>
              <li><Link to="/pricing" className="hover:text-amber-glow">Pricing & Fees</Link></li>
              <li><Link to="/faq" className="hover:text-amber-glow">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-amber-glow">Contact</Link></li>
              <li><Link to="/register" className="hover:text-amber-glow">Register — UGX 10,000</Link></li>
            </ul>
          </nav>

          <nav className="md:col-span-2" aria-label="Legal">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-glow">Legal</p>
            <ul className="mt-3 space-y-2 text-[12px] font-semibold">
              <li><Link to="/terms" className="hover:text-amber-glow">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-amber-glow">Privacy Policy</Link></li>
              <li><Link to="/terms#refunds" className="hover:text-amber-glow">Refund Policy</Link></li>
              <li><Link to="/privacy#rights" className="hover:text-amber-glow">Your DPPA Rights</Link></li>
              <li><Link to="/admin" className="hover:text-amber-glow">Admin Sign In</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-glow">Head Office</p>
            <ul className="mt-3 space-y-2.5 text-[12px]">
              <li className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-amber-glow" />Plot 14, Ntinda Complex,<br />Ntinda Road, Kampala, Uganda</li>
              <li><a href="tel:+256414660660" className="flex items-center gap-2 hover:text-amber-glow"><Phone size={14} className="shrink-0 text-amber-glow" />+256 414 660 660</a></li>
              <li><a href="mailto:hello@teacherfinder.ug" className="flex items-center gap-2 hover:text-amber-glow"><Mail size={14} className="shrink-0 text-amber-glow" />hello@teacherfinder.ug</a></li>
              <li><a href="https://wa.me/256772660660" className="flex items-center gap-2 hover:text-amber-glow"><MessageCircle size={14} className="shrink-0 text-amber-glow" />WhatsApp: +256 772 660 660</a></li>
              <li><a href="https://www.facebook.com/teacherfinderug" className="flex items-center gap-2 hover:text-amber-glow"><Facebook size={14} className="shrink-0 text-amber-glow" />facebook.com/teacherfinderug</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-[10.5px] font-medium text-pine-300 sm:flex-row">
          <p>© {new Date().getFullYear()} Online Teacher Finder UG Ltd · Reg. No. 80020061184729 · TIN 1023456789</p>
          <div className="flex items-center gap-4 font-mono">
            <span>MTN MoMo</span><span aria-hidden="true">·</span><span>Airtel Money</span><span aria-hidden="true">·</span><span>Visa</span><span aria-hidden="true">·</span><span>Flutterwave</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
