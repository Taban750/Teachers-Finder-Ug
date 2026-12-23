import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, GraduationCap, LayoutDashboard, LogOut, Menu, Moon, Search, Sun, User2, X, Zap } from 'lucide-react';
import { useApp } from '../lib/store';

const NAV = [
  { to: '/search', label: 'Find Teachers' },
  { to: '/tutors', label: 'Online Tutoring' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/faq', label: 'FAQ' },
];

export default function Header() {
  const { theme, toggleTheme, user, logout, activated } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quick, setQuick] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const submitQuick = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(quick.trim() ? `/search?q=${encodeURIComponent(quick.trim())}` : '/search');
    setQuick('');
    setMobileOpen(false);
  };

  const isAdmin = user && (user.role === 'admin' || user.role === 'super_admin');

  return (
    <header className="sticky top-0 z-50 border-b border-stone-900/10 bg-paper/90 backdrop-blur-md dark:border-white/10 dark:bg-night/90">
      {/* utility strip */}
      <div className="hidden border-b border-stone-900/10 bg-pine-950 text-[10.5px] text-pine-100 lg:block dark:border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <p className="flex items-center gap-2 font-medium"><span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />9,800+ verified educators · 134 districts covered · UNEB-season support line open</p>
          <div className="flex items-center gap-4 font-mono">
            <a href="tel:+256414660660" className="transition hover:text-amber-glow">+256 414 660 660</a>
            <a href="mailto:hello@teacherfinder.ug" className="transition hover:text-amber-glow">hello@teacherfinder.ug</a>
            <span className="text-pine-300">Kampala, Uganda</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex h-16 items-center gap-2 sm:gap-4">
          {/* logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Online Teacher Finder Uganda — home">
            <svg viewBox="0 0 64 64" className="h-10 w-10 drop-shadow" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#0c211a" />
              <path d="M32 10 L54 22 L32 34 L10 22 Z" fill="#f2b53a" />
              <path d="M18 27.5 L18 39 C18 42.5 24 46 32 46 C40 46 46 42.5 46 39 L46 27.5 L32 35.5 Z" fill="#f6f1e7" />
              <path d="M50 24 L50 36" stroke="#f2b53a" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="50" cy="40.5" r="2.6" fill="#f2b53a" />
            </svg>
            <span className="leading-tight">
              <span className="block font-display text-[17px] font-black tracking-tight text-pine-950 dark:text-paper sm:text-lg">Teacher Finder <span className="text-amber-deep dark:text-amber-glow">UG</span></span>
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-pine-600 dark:text-pine-300 sm:block">Verified educators · Uganda</span>
            </span>
          </Link>

          {/* quick search */}
          <form onSubmit={submitQuick} className="mx-auto hidden h-10 w-full max-w-md items-center overflow-hidden rounded-xl border border-stone-900/15 bg-white focus-within:border-pine-500 focus-within:ring-2 focus-within:ring-pine-500/30 md:flex dark:border-white/12 dark:bg-night-soft" role="search">
            <Search size={16} className="ml-3 shrink-0 text-stone-400" />
            <input value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Search subject, name, district…" aria-label="Quick search teachers" className="h-full w-full bg-transparent px-2 text-[13px] outline-none placeholder:text-stone-400" />
            <button type="submit" className="mr-1 h-8 shrink-0 rounded-lg bg-pine-800 px-3 text-[11px] font-bold text-paper hover:bg-pine-700 dark:bg-amber-glow dark:text-amber-950">Search</button>
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} className="hidden rounded-xl border border-stone-900/12 p-2.5 transition hover:bg-stone-100 min-[480px]:block dark:border-white/12 dark:hover:bg-white/5">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-haspopup="menu" className="flex h-10 items-center gap-1.5 rounded-xl border border-stone-900/12 bg-white pl-1.5 pr-2 transition hover:border-pine-500 dark:border-white/12 dark:bg-night-soft">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-pine-800 font-display text-[11px] font-black text-amber-glow dark:bg-amber-glow dark:text-amber-950">{user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>
                  <span className="hidden max-w-[90px] truncate text-[12px] font-bold sm:block">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-stone-900/12 bg-white p-1.5 shadow-[var(--shadow-lift)] dark:border-white/12 dark:bg-night-card">
                    <div className="border-b border-stone-900/8 px-3 py-2 dark:border-white/8">
                      <p className="truncate text-[12px] font-extrabold">{user.name}</p>
                      <p className="font-mono text-[9.5px] uppercase tracking-wide text-stone-500">{user.role.replace('_', ' ')}{!activated && ' · pending payment'}</p>
                    </div>
                    <Link to="/dashboard" role="menuitem" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition hover:bg-pine-50 dark:hover:bg-white/5"><LayoutDashboard size={15} /> My Dashboard</Link>
                    <Link to="/dashboard/cv" role="menuitem" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition hover:bg-pine-50 dark:hover:bg-white/5"><Zap size={15} /> CV & Profile Builder</Link>
                    {isAdmin && <Link to="/admin" role="menuitem" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-amber-deep transition hover:bg-amber-glow/15 dark:text-amber-glow"><User2 size={15} /> Admin Portal</Link>}
                    <button onClick={logout} role="menuitem" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[12px] font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"><LogOut size={15} /> Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-xl px-3 py-2.5 text-[12.5px] font-bold text-pine-800 transition hover:bg-pine-50 sm:block dark:text-pine-100 dark:hover:bg-white/5">Sign in</Link>
                <Link to="/register" className="btn-amber !px-3 !py-2.5 !text-[12px] sm:!px-4"><GraduationCap size={15} /> Join <span className="hidden sm:inline">· UGX 10,000</span></Link>
              </>
            )}

            <button className="rounded-xl border border-stone-900/12 p-2.5 lg:hidden dark:border-white/12" onClick={() => setMobileOpen((o) => !o)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* desktop nav row */}
        <nav className="relative hidden h-12 items-center justify-center gap-1 border-t border-stone-900/8 lg:flex dark:border-white/8" aria-label="Primary">
          <div className="flex items-center gap-1">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `rounded-lg px-3.5 py-1.5 text-[12px] font-bold transition ${isActive ? 'bg-pine-800 text-paper dark:bg-amber-glow dark:text-amber-950' : 'text-pine-900 hover:bg-pine-50 dark:text-pine-100 dark:hover:bg-white/5'}`}>
                {n.label}
              </NavLink>
            ))}
            <Link to="/about" className="rounded-lg px-3.5 py-1.5 text-[12px] font-bold text-pine-900 transition hover:bg-pine-50 dark:text-pine-100 dark:hover:bg-white/5">About Us</Link>
            <Link to="/contact" className="rounded-lg px-3.5 py-1.5 text-[12px] font-bold text-pine-900 transition hover:bg-pine-50 dark:text-pine-100 dark:hover:bg-white/5">Contact</Link>
          </div>
          <span className="absolute right-0 hidden font-mono text-[10px] font-semibold text-stone-500 xl:block">Payments pending</span>
        </nav>

        {/* mobile nav */}
        {mobileOpen && (
          <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-stone-900/10 py-3 lg:hidden dark:border-white/10">
            <form onSubmit={submitQuick} className="mb-2 flex h-11 items-center overflow-hidden rounded-xl border border-stone-900/15 bg-white dark:border-white/12 dark:bg-night-soft" role="search">
              <Search size={16} className="ml-3 text-stone-400" />
              <input value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Search subject, name, district…" aria-label="Quick search teachers" className="h-full w-full bg-transparent px-2 text-[14px] outline-none" />
            </form>
            <nav className="grid grid-cols-2 gap-1" aria-label="Mobile" onClick={() => setMobileOpen(false)}>
              {[...NAV, { to: '/about', label: 'About Us' }, { to: '/contact', label: 'Contact' }, { to: '/pricing', label: 'Pricing & Fees' }, { to: '/login', label: 'Sign in' }].map((n) => (
                <NavLink key={n.to + n.label} to={n.to} className="rounded-xl border border-stone-900/10 px-3 py-3 text-[13px] font-bold dark:border-white/10">
                  {n.label}
                </NavLink>
              ))}
              <button onClick={toggleTheme} className="rounded-xl border border-stone-900/10 px-3 py-3 text-left text-[13px] font-bold dark:border-white/10">
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
