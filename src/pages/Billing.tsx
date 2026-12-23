import { Receipt, Download, Zap, CheckCircle2, RefreshCcw, XCircle, FileText } from 'lucide-react';
import { useApp } from '../lib/store';
import { fmtUGX } from '../lib/data';

const STATUS = {
  success: { label: 'Successful', icon: CheckCircle2, cls: 'text-emerald-700 border-emerald-600/35 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300' },
  pending: { label: 'Pending', icon: RefreshCcw, cls: 'text-amber-800 border-amber-600/35 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300' },
  refunded: { label: 'Refunded', icon: RefreshCcw, cls: 'text-sky-800 border-sky-600/35 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-300' },
  failed: { label: 'Failed', icon: XCircle, cls: 'text-red-700 border-red-500/35 bg-red-50 dark:bg-red-950/40 dark:text-red-300' },
} as const;

export default function Billing() {
  const { payments, feeSettings, lastReceipt, toast } = useApp();
  const successful = payments.filter((p) => p.status === 'success');
  const total = successful.reduce((s, p) => s + p.amount, 0);

  const downloadReceipt = (id: string) => {
    const p = payments.find((x) => x.id === id);
    if (!p) return;
    const content = [
      'ONLINE TEACHER FINDER UG LTD', 'Plot 14, Ntinda Complex · Ntinda Road · Kampala · Uganda', 'TIN 1023456789 · Reg 80020061184729', '─'.repeat(52), `RECEIPT ${p.id}`, `Date: ${p.date}`, `Customer: ${p.user}`, `Purpose: ${p.purpose}`, `Method: ${p.method}`, `Amount: $UGX ${p.amount.toLocaleString('en-UG')} (≈ ${fmtUGX(p.amount)})`, '─'.repeat(52), 'Thank you for supporting Uganda’s education sector.', 'DPPA 2019 · Questions: accounts@teacherfinder.ug',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TeacherFinderUG-Receipt-${p.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast('success', 'Receipt downloaded', `${p.id} saved to your downloads.`);
  };

  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><Receipt size={22} /> Billing & receipts</h1>
      <p className="mt-1 text-[12px] text-stone-500">Every payment, unlock and boost — settled in UGX via Flutterwave. VAT invoices on request for LPO schools.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="card-surface rounded-2xl p-5"><p className="font-display text-3xl font-black tabular">${total.toFixed(2)}</p><p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-500">Lifetime spend</p></div>
        <div className="card-surface rounded-2xl p-5"><p className="font-display text-3xl font-black tabular">{successful.length}</p><p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-500">Successful payments</p></div>
        <div className="card-surface col-span-2 rounded-2xl p-5 sm:col-span-1"><p className="font-display text-3xl font-black tabular">UGX {feeSettings.unlockFee.toLocaleString('en-UG')}<span className="text-base">/unlock</span></p><p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-500">Current contact-unlock fee</p></div>
      </div>

      {lastReceipt && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-600/35 bg-emerald-50 p-4 dark:bg-emerald-950/30">
          <p className="flex items-center gap-2 text-[12px] font-bold text-emerald-800 dark:text-emerald-300"><CheckCircle2 size={16} /> Latest receipt: {lastReceipt.id} · ${lastReceipt.amount.toFixed(2)} · {lastReceipt.purpose}</p>
          <button onClick={() => downloadReceipt(lastReceipt.id)} className="flex items-center gap-1.5 rounded-lg border border-emerald-600/40 px-3 py-1.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-100 dark:text-emerald-300"><Download size={12} /> Download</button>
        </div>
      )}

      <div className="card-surface mt-5 overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-stone-900/8 bg-paper-dim px-5 py-3 dark:border-white/8 dark:bg-night-soft">
          <h2 className="font-display text-[15px] font-bold">Transaction history</h2>
          <button onClick={() => {
            const csv = ['id,date,purpose,amount_ugx,method,status', ...payments.map((p) => [p.id, p.date, `"${p.purpose}"`, p.amount, p.method, p.status].join(','))].join('\n');
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
            const a = document.createElement('a');
            a.href = url; a.download = 'teacherfinderug-statement.csv'; a.click(); URL.revokeObjectURL(url);
            toast('success', 'Statement exported', 'CSV statement downloaded.');
          }} className="flex items-center gap-1.5 text-[11px] font-bold text-pine-800 hover:underline dark:text-amber-glow"><FileText size={12} /> Export CSV</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[11.5px]">
            <thead>
              <tr className="border-b border-stone-900/10 font-mono text-[9px] uppercase tracking-[0.16em] text-stone-500 dark:border-white/10">
                <th className="px-5 py-3">Transaction</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Purpose</th><th className="px-3 py-3">Method</th><th className="px-3 py-3 text-right">Amount</th><th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => {
                const S = STATUS[p.status];
                return (
                  <tr key={p.id} className="border-b border-stone-900/6 transition hover:bg-pine-50/50 dark:border-white/5 dark:hover:bg-white/[0.03]">
                    <td className="px-5 py-3 font-mono font-bold">{p.id}<button onClick={() => downloadReceipt(p.id)} aria-label={`Download receipt ${p.id}`} className="ml-2 align-middle text-stone-400 hover:text-pine-800 dark:hover:text-amber-glow"><Download size={11} className="inline" /></button></td>
                    <td className="px-3 py-3 font-mono text-[10px] text-stone-500">{p.date}</td>
                    <td className="max-w-[220px] truncate px-3 py-3 font-medium" title={p.purpose}>{p.purpose}</td>
                    <td className="px-3 py-3">{p.method}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold tabular">UGX {p.amount.toLocaleString('en-UG')}<span className="block text-[8.5px] font-normal text-stone-400">{fmtUGX(p.amount)}</span></td>
                    <td className="px-5 py-3"><span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-wide ${S.cls}`}><S.icon size={10} />{S.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-stone-400"><Zap size={11} /> Need an LPO invoice or bulk-hiring billing? Email <a href="mailto:accounts@teacherfinder.ug" className="font-bold text-pine-800 underline dark:text-amber-glow">accounts@teacherfinder.ug</a> — replies within one business day.</p>
    </div>
  );
}
