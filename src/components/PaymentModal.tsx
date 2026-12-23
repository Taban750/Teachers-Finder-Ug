import { useState } from 'react';
import { fmtUGX } from '../lib/data';
import { DEMO_PAYMENTS_ENABLED, PAYMENT_METHODS } from '../lib/payments';

export interface PaymentLine {
  label: string;
  detail?: string;
  amountUgx: number;
}

interface Props {
  open: boolean;
  title: string;
  lines: PaymentLine[];
  ctaLabel?: string;
  onClose: () => void;
  onPaid: (method: string) => void;
}

/** Local demonstration only. This component does not collect or process money. */
export default function PaymentModal({ open, title, lines, ctaLabel, onClose, onPaid }: Props) {
  const [method, setMethod] = useState('');
  if (!open) return null;
  const total = lines.reduce((sum, line) => sum + line.amountUgx, 0);
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="card-surface w-full max-w-md rounded-3xl p-6">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="mt-2 text-sm text-stone-500">{DEMO_PAYMENTS_ENABLED
          ? 'Demo checkout. No money will be collected.'
          : 'Payments are unavailable until a provider is selected and connected.'}</p>
        <div className="mt-4 space-y-2">
          {lines.map((line) => <div key={line.label} className="flex justify-between gap-3 text-sm">
            <span>{line.label}{line.detail && <small className="block text-stone-500">{line.detail}</small>}</span>
            <strong>{fmtUGX(line.amountUgx)}</strong>
          </div>)}
          <p className="border-t pt-3 font-bold">Total · {fmtUGX(total)}</p>
        </div>
        <label className="label-base mt-4" htmlFor="demo-method">Payment method</label>
        <select id="demo-method" className="input-base" value={method} onChange={(event) => setMethod(event.target.value)}>
          <option value="">Select a method</option>
          {PAYMENT_METHODS.map((item) => <option key={item.id} value={item.label}>{item.label}</option>)}
        </select>
        <div className="mt-5 flex gap-3">
          <button className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-amber flex-1 disabled:opacity-50" disabled={!DEMO_PAYMENTS_ENABLED || !method}
            onClick={() => { if (DEMO_PAYMENTS_ENABLED && method) { onPaid(method); onClose(); } }}>
            {DEMO_PAYMENTS_ENABLED ? 'Simulate payment' : 'Payment unavailable'}
          </button>
        </div>
        {ctaLabel && <p className="mt-2 text-center text-xs text-stone-500">{ctaLabel}</p>}
      </div>
    </div>
  );
}
