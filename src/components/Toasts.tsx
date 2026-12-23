import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react';
import { useApp } from '../lib/store';

const ICONS = {
  success: <CheckCircle2 size={19} className="text-emerald-500" />,
  error: <XCircle size={19} className="text-red-500" />,
  info: <Info size={19} className="text-sky-500" />,
  warning: <TriangleAlert size={19} className="text-amber-500" />,
};

export default function Toasts() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-5 right-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 80, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-stone-900/10 bg-white/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur dark:border-white/10 dark:bg-night-card/95"
            role="status"
          >
            <span className="mt-0.5 shrink-0">{ICONS[t.kind]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold leading-snug">{t.title}</p>
              {t.detail && <p className="mt-0.5 text-[11.5px] leading-snug text-stone-500 dark:text-stone-400">{t.detail}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss notification" className="shrink-0 rounded-lg p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-white/5">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
