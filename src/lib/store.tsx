import {
  createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode,
} from 'react';
import {
  BOOST_PACKAGES, DISTRICT_REGION, isLevel, LEVEL_META, SEED_AUDIT, SEED_MEETINGS, SEED_PAYMENTS, SEED_TEACHERS, SUBJECTS,
  type AuditRow, type Meeting, type PaymentRow, type Teacher,
} from './data';

/* ─────────────────────────────────────────────────────────────
   Online Teacher Finder UG — application store
   (Context + reducer, localStorage-persisted; mirrors the Phase 1–7
    flows: auth, T&C, payment fees, unlocks, boosts, meetings, RBAC)
   ───────────────────────────────────────────────────────────── */

export type Role = 'super_admin' | 'admin' | 'teacher' | 'private_tutor' | 'intern_volunteer' | 'employer' | 'student_parent';

export interface SessionUser {
  name: string;
  email: string;
  phone: string;
  username: string;
  role: Role;
  level?: string;
  district?: string;
  organisation?: string;
  subjects?: string[];
}

export interface ChatMsg {
  id: string;
  from: 'me' | 'teacher';
  text: string;
  ts: string;
  moderated?: boolean;
}

export interface FeeSettings {
  registrationFee: number;
  unlockFee: number;
  meetingFee: number;
}

export interface Toast {
  id: number;
  kind: 'success' | 'error' | 'info' | 'warning';
  title: string;
  detail?: string;
}

interface BookingDraft {
  teacherId: string;
  teacherName: string;
  startsAt: string;
  durationMin: number;
  topic: string;
  participantEmail?: string;
}

interface AppState {
  user: SessionUser | null;
  activated: boolean;
  unlocked: string[];
  boosts: Record<string, string>;
  payments: PaymentRow[];
  favorites: string[];
  meetings: Meeting[];
  messages: Record<string, ChatMsg[]>;
  reviewsGiven: Record<string, { rating: number; text: string }>;
  feeSettings: FeeSettings;
  boostPackages: typeof BOOST_PACKAGES;
  auditLog: AuditRow[];
  registeredTeachers: Teacher[];
  verificationOverrides: Record<string, boolean>;
  myProfileComplete: number;
  lastReceipt: PaymentRow | null;
}

const DEFAULT_STATE: AppState = {
  user: null,
  activated: false,
  unlocked: [],
  boosts: {
    't-001': new Date(Date.now() + 11 * 864e5).toISOString(),
    't-005': new Date(Date.now() + 21 * 864e5).toISOString(),
    't-011': new Date(Date.now() + 14 * 864e5).toISOString(),
  },
  payments: SEED_PAYMENTS,
  favorites: ['t-005'],
  meetings: SEED_MEETINGS,
  messages: {
    't-005': [
      { id: 'm1', from: 'teacher', text: 'Hello! Thanks for your interest. I saw your interview request for the Mathematics position at your school.', ts: new Date(Date.now() - 864e5).toISOString() },
      { id: 'm2', from: 'me', text: 'Hi David, yes — the panel is keen. Are you free to propose a slot for next week?', ts: new Date(Date.now() - 860e5).toISOString() },
      { id: 'm3', from: 'teacher', text: 'I have proposed Thursday 10:00 and Friday 14:30. Both are fine for me. Looking forward to meeting the panel.', ts: new Date(Date.now() - 800e5).toISOString() },
    ],
  },
  reviewsGiven: {},
  feeSettings: { registrationFee: 10000, unlockFee: 10000, meetingFee: 35000 },
  boostPackages: BOOST_PACKAGES,
  auditLog: SEED_AUDIT,
  registeredTeachers: [],
  verificationOverrides: {},
  myProfileComplete: 78,
  lastReceipt: null,
};

const STORAGE_KEY = 'otf-ug-state-v2';

function loadPersisted(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { ...DEFAULT_STATE, ...parsed, feeSettings: { ...DEFAULT_STATE.feeSettings, ...parsed.feeSettings }, boostPackages: parsed.boostPackages ?? DEFAULT_STATE.boostPackages };
  } catch {
    return DEFAULT_STATE;
  }
}

type Action =
  | { type: 'LOGIN'; user: SessionUser; activated?: boolean }
  | { type: 'SIGNUP'; user: SessionUser }
  | { type: 'LOGOUT' }
  | { type: 'ACTIVATE'; payment: PaymentRow }
  | { type: 'UNLOCK'; teacherId: string; payment: PaymentRow }
  | { type: 'BOOST'; teacherId: string; boostId: string; days: number; payment: PaymentRow }
  | { type: 'TOGGLE_FAV'; teacherId: string }
  | { type: 'ADD_MEETING'; meeting: Meeting }
  | { type: 'UPDATE_MEETING'; id: string; patch: Partial<Meeting> }
  | { type: 'ADD_MESSAGE'; teacherId: string; msg: ChatMsg }
  | { type: 'ADD_REVIEW'; teacherId: string; rating: number; text: string }
  | { type: 'UPDATE_FEES'; feeSettings?: FeeSettings; boostPackages?: typeof BOOST_PACKAGES }
  | { type: 'ADD_AUDIT'; entry: Omit<AuditRow, 'id' | 'ts'> }
  | { type: 'ADD_TEACHER'; teacher: Teacher }
  | { type: 'SET_TEACHER_VERIFIED'; teacherId: string; verified: boolean; actor: string }
  | { type: 'SET_CV_COMPLETE'; value: number }
  | { type: 'SET_RECEIPT'; payment: PaymentRow | null }
  | { type: 'MEETING_PAYMENT'; id: string; payment: PaymentRow };

function auditEntry(entry: Omit<AuditRow, 'id' | 'ts'>): AuditRow {
  return { ...entry, id: `a-${Date.now().toString(36)}`, ts: new Date().toISOString().replace('T', ' ').slice(0, 19) };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.user, activated: action.activated ?? true };
    case 'SIGNUP':
      return { ...state, user: action.user, activated: false };
    case 'LOGOUT':
      return { ...state, user: null, activated: false };
    case 'ACTIVATE':
      return {
        ...state,
        activated: true,
        payments: [action.payment, ...state.payments],
        auditLog: [auditEntry({ actor: state.user?.username ?? 'user', action: 'account.activated', target: `Registration fee ${action.payment.id}`, ip: '102.89.x.x' }), ...state.auditLog],
        lastReceipt: action.payment,
      };
    case 'UNLOCK':
      return {
        ...state,
        unlocked: state.unlocked.includes(action.teacherId) ? state.unlocked : [...state.unlocked, action.teacherId],
        payments: [action.payment, ...state.payments],
        auditLog: [auditEntry({ actor: state.user?.username ?? 'you', action: 'contact.unlocked', target: action.teacherId, ip: '102.89.x.x' }), ...state.auditLog],
        lastReceipt: action.payment,
      };
    case 'BOOST': {
      const existing = state.boosts[action.teacherId] ??
        [...state.registeredTeachers, ...SEED_TEACHERS].find((t) => t.id === action.teacherId)?.boostedUntil;
      const expiry = new Date(Math.max(Date.now(), existing ? new Date(existing).getTime() || 0 : 0) + action.days * 864e5).toISOString();
      return {
        ...state,
        boosts: { ...state.boosts, [action.teacherId]: expiry },
        payments: [action.payment, ...state.payments],
        auditLog: [auditEntry({ actor: state.user?.username ?? 'you', action: 'boost.purchased', target: `${action.teacherId} · ${action.boostId}`, ip: '102.89.x.x' }), ...state.auditLog],
        lastReceipt: action.payment,
      };
    }
    case 'TOGGLE_FAV':
      return { ...state, favorites: state.favorites.includes(action.teacherId) ? state.favorites.filter((f) => f !== action.teacherId) : [...state.favorites, action.teacherId] };
    case 'ADD_MEETING':
      return { ...state, meetings: [action.meeting, ...state.meetings] };
    case 'UPDATE_MEETING':
      return { ...state, meetings: state.meetings.map((m) => (m.id === action.id ? { ...m, ...action.patch } : m)) };
    case 'ADD_MESSAGE':
      return { ...state, messages: { ...state.messages, [action.teacherId]: [...(state.messages[action.teacherId] ?? []), action.msg] } };
    case 'ADD_REVIEW':
      return { ...state, reviewsGiven: { ...state.reviewsGiven, [action.teacherId]: { rating: action.rating, text: action.text } } };
    case 'UPDATE_FEES':
      return {
        ...state,
        feeSettings: action.feeSettings ?? state.feeSettings,
        boostPackages: action.boostPackages ?? state.boostPackages,
        auditLog: [auditEntry({ actor: 'admin', action: 'fee.updated', target: action.feeSettings ? `registration $${action.feeSettings.registrationFee} · unlock $${action.feeSettings.unlockFee}` : 'boost packages', ip: '197.239.10.7' }), ...state.auditLog],
      };
    case 'ADD_AUDIT':
      return { ...state, auditLog: [auditEntry(action.entry), ...state.auditLog] };
    case 'ADD_TEACHER':
      return { ...state, registeredTeachers: [action.teacher, ...state.registeredTeachers] };
    case 'SET_TEACHER_VERIFIED':
      return {
        ...state,
        verificationOverrides: { ...state.verificationOverrides, [action.teacherId]: action.verified },
        auditLog: [auditEntry({
          actor: action.actor,
          action: action.verified ? 'teacher.verified' : 'teacher.verification.revoked',
          target: action.teacherId,
          ip: '197.239.10.7',
        }), ...state.auditLog],
      };
    case 'SET_CV_COMPLETE':
      return { ...state, myProfileComplete: action.value };
    case 'SET_RECEIPT':
      return { ...state, lastReceipt: action.payment };
    case 'MEETING_PAYMENT':
      return {
        ...state,
        meetings: state.meetings.map((m) => m.id === action.id ? { ...m, meetingPaid: true } : m),
        payments: [action.payment, ...state.payments],
        lastReceipt: action.payment,
      };
    default:
      return state;
  }
}

export interface AppStore extends AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toasts: Toast[];
  toast: (kind: Toast['kind'], title: string, detail?: string) => void;
  dismissToast: (id: number) => void;
  login: (user: SessionUser, activated?: boolean) => void;
  signup: (user: SessionUser) => void;
  logout: () => void;
  activateAccount: (method: string) => void;
  unlockContact: (teacher: Teacher, method: string) => boolean;
  buyBoost: (teacherId: string, boostId: string, method: string) => boolean;
  toggleFavorite: (id: string) => void;
  addMeeting: (draft: BookingDraft) => void;
  confirmMeeting: (id: string) => void;
  scheduleMeeting: (id: string, meetUrl: string) => void;
  payMeeting: (id: string, method: string) => void;
  giveConsent: (id: string) => void;
  completeMeeting: (id: string) => void;
  reviewMeeting: (id: string, teacherId: string, rating: number, text: string) => void;
  sendMessage: (teacherId: string, text: string) => { ok: boolean; reason?: string };
  updateFees: (fees: FeeSettings) => void;
  updateBoostPackages: (packages: typeof BOOST_PACKAGES) => void;
  setTeacherVerified: (teacherId: string, verified: boolean) => boolean;
  setCVComplete: (value: number) => void;
  allTeachers: Teacher[];
}

const StoreContext = createContext<AppStore | null>(null);

let toastId = 0;

function makePayment(user: SessionUser | null, purpose: string, amount: number, method: string): PaymentRow {
  return {
    id: `TXN-${String(Math.floor(10000 + Math.random() * 89999))}`,
    date: new Date().toISOString().replace('T', ' ').slice(0, 16),
    user: user?.name ?? 'Guest',
    purpose,
    amount,
    method,
    status: 'success',
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined as unknown as AppState, loadPersisted);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem('otf-theme');
      if (stored === 'dark' || stored === 'light') return stored;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('otf-theme', theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    try {
      const { ...persist } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persist));
    } catch { /* quota — non-fatal */ }
  }, [state]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const dismissToast = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  const toast = useCallback((kind: Toast['kind'], title: string, detail?: string) => {
    const id = ++toastId;
    setToasts((ts) => [...ts.slice(-2), { id, kind, title, detail }]);
    window.setTimeout(() => dismissToast(id), 5200);
  }, [dismissToast]);

  const login = useCallback((user: SessionUser, activated?: boolean) => dispatch({ type: 'LOGIN', user, activated }), []);
  const signup = useCallback((user: SessionUser) => dispatch({ type: 'SIGNUP', user }), []);
  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), []);

  const activateAccount = useCallback((method: string) => {
    const fee = state.feeSettings.registrationFee;
    const payment = makePayment(state.user, 'Registration · account activation', fee, method);
    dispatch({ type: 'ACTIVATE', payment });
    const user = state.user;
    if (user && ['teacher', 'private_tutor', 'intern_volunteer'].includes(user.role) && isLevel(user.level ?? null) &&
      ![...state.registeredTeachers, ...SEED_TEACHERS].some((t) => t.email.toLowerCase() === user.email.toLowerCase())) {
      const level = user.level ?? '';
      if (isLevel(level)) {
        const district = user.district || 'Kampala';
        dispatch({ type: 'ADD_TEACHER', teacher: {
          id: 'member-' + crypto.randomUUID(), name: user.name,
          role: user.role as Teacher['role'], level, title: LEVEL_META[level].label + ' educator',
          subjects: user.subjects?.length ? user.subjects : [SUBJECTS[level][0]],
          district, region: DISTRICT_REGION[district] ?? 'Central', experience: 0,
          mode: 'In-person', status: 'open', rating: 0, reviews: 0, completeness: 40,
          verified: false, boostedUntil: null, lastActiveDays: 0, bio: '',
          qualifications: [], languages: [], email: user.email, phone: user.phone,
          joined: new Date().getFullYear(), hue: 160,
        } });
      }
    }
    toast('success', 'Demo account activated', `Registration of UGX ${fee.toLocaleString('en-UG')} simulated via ${method}.`);
  }, [state.feeSettings.registrationFee, state.user, state.registeredTeachers, toast]);

  const unlockContact = useCallback((teacher: Teacher, method: string): boolean => {
    if (state.unlocked.includes(teacher.id)) {
      toast('info', 'Already unlocked', 'This contact was permanently unlocked for your account.');
      return true;
    }
    const fee = state.feeSettings.unlockFee;
    const payment = makePayment(state.user, `Contact unlock · ${teacher.name}`, fee, method);
    dispatch({ type: 'UNLOCK', teacherId: teacher.id, payment });
    toast('success', 'Contact unlocked — forever', `${teacher.name}'s phone and email are now visible on their profile.`);
    return true;
  }, [state.feeSettings.unlockFee, state.unlocked, state.user, toast]);

  const buyBoost = useCallback((teacherId: string, boostId: string, method: string): boolean => {
    const pkg = state.boostPackages.find((p) => p.id === boostId);
    if (!pkg) return false;
    const payment = makePayment(state.user, `Visibility boost · ${pkg.days} days`, pkg.price, method);
    dispatch({ type: 'BOOST', teacherId, boostId: pkg.id, days: pkg.days, payment });
    toast('success', `${pkg.name} activated`, `Your profile now ranks at the top of boosted results for ${pkg.days} days.`);
    return true;
  }, [state.boostPackages, state.user, toast]);

  const toggleFavorite = useCallback((id: string) => dispatch({ type: 'TOGGLE_FAV', teacherId: id }), []);

  const addMeeting = useCallback((draft: BookingDraft) => {
    dispatch({
      type: 'ADD_MEETING',
      meeting: {
        id: `mt-${Date.now().toString(36)}`,
        teacherId: draft.teacherId,
        teacherName: draft.teacherName,
        withName: state.user?.name ?? 'You',
        startsAt: draft.startsAt,
        durationMin: draft.durationMin,
        topic: draft.topic,
        participantEmail: draft.participantEmail,
        meetingPaid: false,
        status: 'proposed',
        consentGiven: false,
      },
    });
    toast('success', 'Meeting request saved', 'Open Meetings to view the request and prepare an email invitation.');
  }, [state.user, toast]);

  const confirmMeeting = useCallback((id: string) => {
    dispatch({ type: 'UPDATE_MEETING', id, patch: { status: 'confirmed' } });
    toast('success', 'Meeting confirmed', 'A recorded interview link has been generated. Both parties must consent before joining.');
  }, [toast]);

  const scheduleMeeting = useCallback((id: string, meetUrl: string) => {
    dispatch({ type: 'UPDATE_MEETING', id, patch: { status: 'confirmed', meetUrl } });
    toast('success', 'Meeting scheduled', 'The Google Meet link is saved in this demo.');
  }, [toast]);

  const payMeeting = useCallback((id: string, method: string) => {
    if (!state.meetings.some((m) => m.id === id && !m.meetingPaid)) return;
    const payment = makePayment(state.user, 'Video meeting', state.feeSettings.meetingFee, method);
    dispatch({ type: 'MEETING_PAYMENT', id, payment });
    toast('success', 'Demo meeting payment recorded');
  }, [state.meetings, state.user, state.feeSettings.meetingFee, toast]);

  const giveConsent = useCallback((id: string) => {
    dispatch({ type: 'UPDATE_MEETING', id, patch: { consentGiven: true } });
    toast('info', 'Recording consent recorded', 'You may now join the recorded interview room.');
  }, [toast]);

  const completeMeeting = useCallback((id: string) => {
    dispatch({ type: 'UPDATE_MEETING', id, patch: { status: 'completed' } });
    toast('success', 'Meeting completed', 'You can now leave a review.');
  }, [toast]);

  const reviewMeeting = useCallback((id: string, teacherId: string, rating: number, text: string) => {
    dispatch({ type: 'ADD_REVIEW', teacherId, rating, text });
    dispatch({ type: 'UPDATE_MEETING', id, patch: { status: 'reviewed' } });
    toast('success', 'Review published', 'Thank you — your review helps other schools and parents hire with confidence.');
  }, [toast]);

  // Messaging guard: scheduling only — no emails, phones, or URLs (Phase 5)
  const sendMessage = useCallback((teacherId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return { ok: false, reason: 'Message is empty.' };
    const emailRe = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
    const phoneRe = /(\+?\d[\d\s().-]{7,}\d)/;
    const urlRe = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|ug|net|co|org|io|me)\b)/i;
    if (emailRe.test(trimmed)) return { ok: false, reason: 'Emails are not allowed in scheduling messages. Use a contact unlock to exchange details safely.' };
    if (phoneRe.test(trimmed)) return { ok: false, reason: 'Phone numbers are not allowed in scheduling messages. Use a contact unlock to reach the educator.' };
    if (urlRe.test(trimmed)) return { ok: false, reason: 'Links are not allowed in scheduling messages. Meet on the recorded platform call instead.' };
    if (trimmed.length > 400) return { ok: false, reason: 'Keep scheduling messages under 400 characters.' };
    dispatch({ type: 'ADD_MESSAGE', teacherId, msg: { id: `msg-${Date.now().toString(36)}`, from: 'me', text: trimmed, ts: new Date().toISOString() } });
    return { ok: true };
  }, []);

  const updateFees = useCallback((fees: FeeSettings) => dispatch({ type: 'UPDATE_FEES', feeSettings: fees }), []);
  const updateBoostPackages = useCallback((packages: typeof BOOST_PACKAGES) => dispatch({ type: 'UPDATE_FEES', boostPackages: packages }), []);
  const setTeacherVerified = useCallback((teacherId: string, verified: boolean): boolean => {
    if (state.user?.role !== 'admin' && state.user?.role !== 'super_admin') {
      toast('error', 'Admin access required', 'Only an administrator can grant or revoke a verified badge.');
      return false;
    }
    dispatch({ type: 'SET_TEACHER_VERIFIED', teacherId, verified, actor: state.user.username });
    toast('success', verified ? 'Educator verified' : 'Verification revoked', verified ? 'The blue verified badge is now visible on this educator profile.' : 'The verified badge has been removed.');
    return true;
  }, [state.user, toast]);
  const setCVComplete = useCallback((value: number) => dispatch({ type: 'SET_CV_COMPLETE', value }), []);

  const allTeachers = useMemo(() => {
    // merge user-generated profiles + store boost overrides onto seed data
    const now = Date.now();
    const boosted = SEED_TEACHERS.map((t) => {
      const override = state.boosts[t.id];
      return {
        ...t,
        verified: state.verificationOverrides[t.id] ?? t.verified,
        boostedUntil: override ?? (t.boostedUntil && new Date(t.boostedUntil).getTime() > now ? t.boostedUntil : null),
      };
    });
    const registered = state.registeredTeachers.map((teacher) => ({
      ...teacher,
      verified: state.verificationOverrides[teacher.id] ?? teacher.verified,
      boostedUntil: state.boosts[teacher.id] ?? teacher.boostedUntil,
    }));
    return [...registered, ...boosted];
  }, [state.boosts, state.registeredTeachers, state.verificationOverrides]);

  const value: AppStore = {
    ...state,
    theme,
    toggleTheme,
    toasts,
    toast,
    dismissToast,
    login,
    signup,
    logout,
    activateAccount,
    unlockContact,
    buyBoost,
    toggleFavorite,
    addMeeting,
    confirmMeeting,
    scheduleMeeting,
    payMeeting,
    giveConsent,
    completeMeeting,
    reviewMeeting,
    sendMessage,
    updateFees,
    updateBoostPackages,
    setTeacherVerified,
    setCVComplete,
    allTeachers,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp(): AppStore {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
