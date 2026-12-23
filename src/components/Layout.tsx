import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Toasts from './Toasts';
import PullToRefresh from './PullToRefresh';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper bg-grain text-pine-950 dark:bg-night dark:text-stone-200">
      <PullToRefresh />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-amber-glow focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-amber-950">
        Skip to main content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toasts />
    </div>
  );
}
