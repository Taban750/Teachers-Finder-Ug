import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Heart, CalendarClock, MessageSquare, FileText, Receipt, Settings, ChevronRight, Home, LogOut, Lock, Video } from 'lucide-react';
import { useApp } from '../lib/store';
import { useEffect } from 'react';

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/shortlist', label: 'Shortlist', icon: Heart, end: false },
  { to: '/dashboard/interviews', label: 'Interviews', icon: CalendarClock, end: false },
  { to: '/dashboard/tutoring', label: 'Tutoring sessions', icon: Video, end: false },
  { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare, end: false },
  { to: '/dashboard/cv', label: 'CV & Profile', icon: FileText, end: false },
  { to: '/dashboard/billing', label: 'Billing & Receipts', icon: Receipt, end: false },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings, end: false },
];

export default function DashboardLayout() {
  const { user, logout, activated } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user) navigate('/login', { replace: true, state: { from: location.pathname } });
  }, [user, navigate, location.pathname]);

  if (!user) return null;

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition ${isActive ? 'bg-pine-800 text-paper shadow-[var(--shadow-card)] dark:bg-amber-glow dark:text-amber-950' : 'text-stone-600 hover:bg-pine-50 dark:text-stone-300 dark:hover:bg-white/5'}`;

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-4">
      {/* mobile tab bar */}
      <nav className="mb-4 flex gap-1.5 overflow-x-auto pb-1 lg:hidden" aria-label="Dashboard sections">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-extrabold transition ${isActive ? 'border-pine-600 bg-pine-800 text-paper dark:border-amber-glow dark:bg-amber-glow dark:text-amber-950' : 'border-stone-900/12 text-stone-600 dark:border-white/12 dark:text-stone-300'}`}>
            <Icon size={13} />{label}
          </NavLink>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* sidebar */}
        <aside className="hidden lg:col-span-3 lg:block xl:col-span-3">
          <div className="card-surface sticky top-[7.5rem] rounded-3xl p-5">
            <div className="flex items-center gap-3 border-b border-stone-900/10 pb-4 dark:border-white/10">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pine-800 font-display text-[16px] font-black text-amber-glow dark:bg-amber-glow dark:text-amber-950">
                {user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-extrabold">{user.name}</p>
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-stone-500">{user.role.replace('_', ' ')}</p>
                {!activated && <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-glow/20 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-amber-800 dark:text-amber-300"><Lock size={9} /> Pending payment</span>}
              </div>
            </div>
            <nav className="mt-4 space-y-1" aria-label="Dashboard">
              {NAV.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={linkCls}>
                  <Icon size={16} />{label}<ChevronRight size={14} className="ml-auto opacity-50" />
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 space-y-1 border-t border-stone-900/10 pt-4 dark:border-white/10">
              <button onClick={() => navigate('/')} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-[12px] font-bold text-stone-500 transition hover:bg-pine-50 hover:text-pine-800 dark:hover:bg-white/5"><Home size={15} /> Back to site</button>
              <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-[12px] font-bold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"><LogOut size={15} /> Sign out</button>
            </div>
          </div>
        </aside>

        {/* content */}
        <div className="min-w-0 lg:col-span-9 xl:col-span-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
