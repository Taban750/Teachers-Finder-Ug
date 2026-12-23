import { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './lib/store';
import Layout from './components/Layout';
import Home from './pages/Home';

/* Code-splitting: every non-critical route lazy-loads (Phase 7 performance) */
const SearchPage = lazy(() => import('./pages/Search'));
const Tutors = lazy(() => import('./pages/Tutors'));
const TutoringSessions = lazy(() => import('./pages/TutoringSessions'));
const TeacherProfile = lazy(() => import('./pages/TeacherProfile'));
const Register = lazy(() => import('./pages/Register'));
const Login = lazy(() => import('./pages/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const About = lazy(() => import('./pages/About'));
const HowItWorks = lazy(() => import('./pages/HowItWorks'));
const Pricing = lazy(() => import('./pages/Pricing'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Contact = lazy(() => import('./pages/Contact'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Opportunities = lazy(() => import('./pages/Opportunities'));

const DashboardLayout = lazy(() => import('./components/DashboardLayout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Shortlist = lazy(() => import('./pages/Shortlist'));
const Interviews = lazy(() => import('./pages/Interviews'));
const Messages = lazy(() => import('./pages/Messages'));
const CVBuilder = lazy(() => import('./pages/CVBuilder'));
const Billing = lazy(() => import('./pages/Billing'));
const Settings = lazy(() => import('./pages/Settings'));

const AdminLayout = lazy(() => import('./components/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/AdminOverview'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminFees = lazy(() => import('./pages/AdminFees'));
const AdminModeration = lazy(() => import('./pages/AdminModeration'));
const AdminBroadcast = lazy(() => import('./pages/AdminBroadcast'));
const AdminAudit = lazy(() => import('./pages/AdminAudit'));

function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10" aria-busy="true" aria-label="Loading page">
      <div className="skeleton h-40 w-full rounded-3xl" />
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="skeleton h-56 rounded-3xl" />)}
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* public site — all inside Layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/tutors" element={<Tutors />} />
              <Route path="/teacher/:id" element={<TeacherProfile />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/about" element={<About />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/opportunities" element={<Opportunities />} />

              {/* member dashboard */}
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="shortlist" element={<Shortlist />} />
                <Route path="interviews" element={<Interviews />} />
                <Route path="tutoring" element={<TutoringSessions />} />
                <Route path="messages" element={<Messages />} />
                <Route path="cv" element={<CVBuilder />} />
                <Route path="billing" element={<Billing />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* hidden super-admin portal (Phase 6) */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="fees" element={<AdminFees />} />
                <Route path="moderation" element={<AdminModeration />} />
                <Route path="broadcast" element={<AdminBroadcast />} />
                <Route path="audit" element={<AdminAudit />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </AppProvider>
  );
}
