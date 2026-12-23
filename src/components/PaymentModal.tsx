import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock, ShieldCheck, Smartphone, CreditCard, Building2, X, Loader2 } from 'lucide-react';

export interface PaymentLine {
  label: string;
  detail?: string;
  amountUsd: number;
}

interface Props {
  open: boolean;
  title: string;
  lines: PaymentLine[];
  ctaLabel?: string;
  onClose: () => void;
  onPaid: (method: string) => void;
}

type Method = 'mtn' | 'airtel' | 'card' | 'bank';
const METHODS: { id: Method; label: string; sub: string; icon: ReactNode }[] = [
  { id: 'mtn', label: 'MTN MoMo', sub: 'Instant prompt to your phone', icon: <Smartphone size={17} /> },
  { id: 'airtel', label: 'Airtel Money', sub: 'Instant prompt to your phone', icon: <Smartphone size={17} /> },
  { id: 'card', label: 'Visa / Mastercard', sub: 'Debit & credit cards', icon: <CreditCard size={17} /> },
  { id: 'bank', label: 'Bank transfer', sub: 'Flutterwave virtual account', icon: <Building2 size={17} /> },
];
const METHOD_LABEL: Record<Method, string> = { mtn: 'MTN MoMo', airtel: 'Airtel Money', card: 'Visa / Mastercard', bank: 'Bank transfer' };

/** Flutterwave-style simulated checkout. Amounts in USD, settled in UGX. */
export default function PaymentModal({ open, title, lines, ctaLabel, onClose, onPaid }: Props) {
  const [method, setMethod] = useState<Method>('mtn');
  const [phone, setPhone] = useState('0772 123 456');
  const [card, setCard] = useState('4412 8801 2345 4412');
  const [stage, setStage] = useState<'form' | 'processing' | 'done'>('form');
  const [error, setError] = useState('');
  const total = lines.reduce((s, l) => s + l.amountUsd, 0);

  useEffect(() => {
    if (open) {
      setStage('form');
      setError('');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && stage !== 'processing' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, stage]);

  const pay = () => {
    if ((method === 'mtn' || method === 'airtel') && phone.replace(/\D/g, '').length < 9) {
      setError('Enter a valid Ugandan mobile money number (e.g. 0772 123 456).');
      return;
    }
    if (method === 'card' && card.replace(/\D/g, '').length < 12) {
      setError('Enter a valid card number.');
      return;
    }
    setError('');
    setStage('processing');
    window.setTimeout(() => setStage('done'), 1700);
  };

  const finish = () => {
    onPaid(METHOD_LABEL[method]);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" onClick={() => stage !== 'processing' && onClose()} />
          <div className="fixed inset-0 z-[61] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl dark:bg-night-card sm:rounded-3xl"
            >
              {/* header */}
              <div className="flex items-center justify-between border-b border-stone-900/10 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-800 text-amber-glow dark:bg-amber-glow dark:text-amber-950">
                    <Lock size={17} />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-bold leading-tight">{title}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Secured by Flutterwave · PCI-DSS</p>
                  </div>
                </div>
                {stage !== 'processing' && (
                  <button onClick={onClose} aria-label="Close payment" className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-white/5">
                    <X size={18} />
                  </button>
                )}
              </div>

              {stage === 'done' ? (
                <div className="flex flex-col items-center px-6 py-8 text-center">
                  <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14 }}>
                    <CheckCircle2 size={72} className="text-emerald-500" strokeWidth={1.6} />
                  </motion.div>
                  <h3 className="mt-4 font-display text-2xl font-bold">Payment successful</h3>
                  <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                    ${total.toFixed(2)} via {METHOD_LABEL[method]} · Receipt sent to your email & SMS.
                  </p>
                  <div className="mt-5 w-full rounded-2xl border border-emerald-600/30 bg-emerald-50 p-4 text-left text-[12px] dark:bg-emerald-950/30">
                    {lines.map((l) => (
                      <div key={l.label} className="flex justify-between py-0.5">
                        <span>{l.label}</span>
                        <span className="font-mono tabular">${l.amountUsd.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="mt-1.5 flex justify-between border-t border-emerald-600/20 pt-1.5 font-bold">
                      <span>Total ({`≈ UGX ${Math.round(total * 3700).toLocaleString()}`})</span>
                      <span className="tabular">${total.toFixed(2)}</span>
                    </div>
                  </div>
                  <button onClick={finish} className="btn-primary mt-6 w-full !py-3">Done</button>
                </div>
              ) : (
                <div className="px-6 py-5">
                  {/* summary */}
                  <div className="rounded-2xl border border-stone-900/10 bg-paper p-4 dark:border-white/10 dark:bg-night-soft">
                    {lines.map((l) => (
                      <div key={l.label} className="flex items-start justify-between gap-4 py-1 text-[13px]">
                        <span>
                          {l.label}
                          {l.detail && <span className="block text-[10.5px] text-stone-500">{l.detail}</span>}
                        </span>
                        <span className="font-mono font-semibold tabular">${l.amountUsd.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="mt-2 flex items-center justify-between border-t border-stone-900/15 pt-2 dark:border-white/15">
                      <span className="text-[13px] font-extrabold">Total due</span>
                      <div className="text-right">
                        <span className="font-display text-lg font-black tabular">${total.toFixed(2)}</span>
                        <span className="block font-mono text-[10px] text-stone-500">≈ UGX {Math.round(total * 3700).toLocaleString()} @ 3,700</span>
                      </div>
                    </div>
                  </div>

                  {/* methods */}
                  <fieldset className="mt-4">
                    <legend className="label-base">Payment method</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {METHODS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMethod(m.id)}
                          aria-pressed={method === m.id}
                          className={`rounded-xl border p-3 text-left transition ${method === m.id ? 'border-pine-600 bg-pine-50 ring-2 ring-pine-600/30 dark:border-amber-glow dark:bg-amber-glow/10 dark:ring-amber-glow/30' : 'border-stone-900/12 hover:border-pine-500 dark:border-white/12'}`}
                        >
                          <span className="flex items-center gap-1.5 text-[12px] font-extrabold">{m.icon}{m.label}</span>
                          <span className="mt-0.5 block text-[10px] text-stone-500 dark:text-stone-400">{m.sub}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {/* method fields */}
                  <div className="mt-3">
                    {(method === 'mtn' || method === 'airtel') && (
                      <>
                        <label className="label-base" htmlFor="momo">Mobile Money number</label>
                        <input id="momo" className="input-base font-mono" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="0772 123 456" />
                        <p className="mt-1.5 text-[10.5px] text-stone-500">You will receive a prompt on this number to approve ${total.toFixed(2)}.</p>
                      </>
                    )}
                    {method === 'card' && (
                      <>
                        <label className="label-base" htmlFor="card">Card number</label>
                        <input id="card" className="input-base font-mono tracking-wider" value={card} onChange={(e) => setCard(e.target.value)} inputMode="numeric" placeholder="4412 8801 2345 4412" />
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <input className="input-base font-mono" defaultValue="09/29" aria-label="Expiry" />
                          <input className="input-base font-mono" defaultValue="•••" aria-label="CVV" inputMode="numeric" />
                        </div>
                      </>
                    )}
                    {method === 'bank' && (
                      <div className="rounded-xl border border-sky-600/25 bg-sky-50 p-3 text-[11.5px] leading-relaxed text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                        <p className="font-bold">Flutterwave virtual account</p>
                        <p className="mt-1 font-mono text-[11px]">Bank: I&M Bank Uganda · A/C 0004123456789 · Name: TeacherFinder UG Ltd</p>
                        <p className="mt-1">Transfer exactly <strong>UGX {Math.round(total * 3700).toLocaleString()}</strong>. Your account activates automatically once the transfer is detected (usually under 5 minutes).</p>
                      </div>
                    )}
                  </div>

                  {error && <p role="alert" className="mt-3 rounded-lg border border-red-400/40 bg-red-50 px-3 py-2 text-[11.5px] font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

                  <button onClick={pay} disabled={stage === 'processing'} className="btn-amber mt-4 w-full !py-3.5 text-[14px] disabled:opacity-70">
                    {stage === 'processing' ? (
                      <><Loader2 size={17} className="animate-spin" /> Processing payment…</>
                    ) : (
                      <><Lock size={16} /> {ctaLabel ?? `Pay $${total.toFixed(2)} now`}</>
                    )}
                  </button>
                  <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-stone-500">
                    <ShieldCheck size={11} /> Encrypted in transit · DPPA 2019 compliant · Never shared with educators
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
