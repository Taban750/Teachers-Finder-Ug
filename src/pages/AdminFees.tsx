import { useState } from 'react';
import { Wallet, Zap, Save, History, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../lib/store';
import { fmtUGX } from '../lib/data';

export default function AdminFees() {
  const { feeSettings, updateFees, boostPackages, updateBoostPackages, toast } = useApp();
  const [reg, setReg] = useState(feeSettings.registrationFee);
  const [unlock, setUnlock] = useState(feeSettings.unlockFee);
  const [meeting, setMeeting] = useState(feeSettings.meetingFee);
  const [packages, setPackages] = useState(boostPackages.map((p) => ({ ...p })));
  const [dirty, setDirty] = useState(false);

  const computeDirty = (r: number, u: number, pkgs: typeof packages, m = meeting) => r !== feeSettings.registrationFee || u !== feeSettings.unlockFee || m !== feeSettings.meetingFee || JSON.stringify(pkgs) !== JSON.stringify(boostPackages);
  const save = () => {
    updateFees({ registrationFee: reg, unlockFee: unlock, meetingFee: meeting });
    updateBoostPackages(packages as typeof boostPackages);
    setDirty(false);
    toast('success', 'Fees updated', `Registration $${reg.toFixed(2)} · Unlock $${unlock.toFixed(2)} · ${packages.length} boost packages live. Effective immediately for new transactions.`);
  };

  const setPackage = (i: number, patch: Partial<(typeof packages)[number]>) => setPackages((p) => {
    const next = p.map((x, j) => (j === i ? { ...x, ...patch } : x));
    setDirty(computeDirty(reg, unlock, next));
    return next;
  });

  const setRegVal = (v: number) => { setReg(v); setDirty(computeDirty(v, unlock, packages)); };
  const setUnlockVal = (v: number) => { setUnlock(v); setDirty(computeDirty(reg, v, packages)); };

  return (
    <div>
      <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><Wallet size={22} /> Fees & boost packages</h1>
      <p className="mt-1 text-[11.5px] text-stone-500">Changes apply to new transactions immediately and are written to the immutable audit ledger. All amounts are in UGX.</p>

      {/* core fees */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[
          { label: 'Registration fee (one-time)', val: reg, setter: setRegVal, desc: 'Paid after OTP verification; account activates on confirmed payment.' },
          { label: 'Contact unlock fee (permanent)', val: unlock, setter: setUnlockVal, desc: 'Per educator profile. Non-transferable; refundable 14 days if unreachable.' },
          { label: 'Video meeting fee', val: meeting, setter: (v: number) => { setMeeting(v); setDirty(computeDirty(reg, unlock, packages, v)); }, desc: 'Per scheduled Google Meet meeting.' },
        ].map((f) => (
          <div key={f.label} className="card-surface rounded-3xl p-6">
            <label className="label-base" htmlFor={`fee-${f.label}`}>{f.label}</label>
            <div className="mt-1 flex items-center gap-3">
              <span className="font-display text-3xl font-black text-stone-400">UGX</span>
              <input id={`fee-${f.label}`} type="number" min={0} step={1} className="input-base !py-3 font-display text-2xl font-black tabular" value={f.val} onChange={(e) => f.setter(Math.max(0, Number(e.target.value)))} aria-describedby={`desc-${f.label}`} />
            </div>
            <p className="mt-1.5 font-mono text-[11px] font-bold text-pine-700 dark:text-pine-300">≈ {fmtUGX(f.val)} / settlement</p>
            <p id={`desc-${f.label}`} className="mt-1 text-[10.5px] leading-snug text-stone-500">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* boost packages */}
      <div className="card-surface mt-4 overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-900/8 bg-paper-dim px-6 py-3.5 dark:border-white/8 dark:bg-night-soft">
          <h2 className="flex items-center gap-2 font-display text-[15px] font-bold"><Zap size={16} className="text-amber-deep dark:text-amber-glow" /> Visibility boost packages</h2>
          <button onClick={() => setPackages((p) => [...p, { id: `boost-${Date.now().toString(36)}`, name: 'Custom · new tier', days: 14, price: 10000, tagline: 'Custom ranking window', reach: '~5,000 views' }])} className="flex items-center gap-1.5 rounded-lg border border-pine-600/40 px-3 py-1.5 text-[10.5px] font-bold text-pine-800 transition hover:bg-pine-50 dark:text-amber-glow"><Plus size={12} /> Add tier</button>
        </div>
        <div className="divide-y divide-stone-900/8 dark:divide-white/8">
          {packages.map((p, i) => (
            <div key={p.id} className="grid grid-cols-12 items-center gap-3 px-6 py-4">
              <input className="input-base col-span-6 !text-[12px] font-bold sm:col-span-3" value={p.name} onChange={(e) => setPackage(i, { name: e.target.value })} aria-label="Package name" />
              <div className="col-span-6 flex items-center gap-1.5 sm:col-span-3"><input type="number" min={1} className="input-base !py-2 font-mono font-bold tabular" value={p.days} onChange={(e) => setPackage(i, { days: Math.max(1, Number(e.target.value)) })} aria-label="Duration in days" /><span className="text-[10.5px] font-bold text-stone-500">days</span></div>
              <div className="col-span-6 flex items-center gap-1.5 sm:col-span-3"><span className="font-mono font-bold text-stone-400">UGX</span><input type="number" min={0} step={1} className="input-base !py-2 font-mono font-black tabular" value={p.price} onChange={(e) => setPackage(i, { price: Math.max(0, Number(e.target.value)) })} aria-label="Price in UGX" /><span className="whitespace-nowrap font-mono text-[9px] text-stone-500">{fmtUGX(p.price)}</span></div>
              <div className="col-span-6 flex justify-end sm:col-span-3"><button onClick={() => setPackages((arr) => arr.filter((_, j) => j !== i))} aria-label={`Remove ${p.name}`} className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"><Trash2 size={15} /></button></div>
            </div>
          ))}
        </div>
      </div>

      {/* save bar */}
      <div className="sticky bottom-4 z-10 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-glow/50 bg-pine-950 px-5 py-3.5 text-paper shadow-[var(--shadow-lift)]">
        <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-glow"><History size={13} /> {dirty ? 'Unsaved changes — will write to audit ledger' : 'All fee settings saved & in effect'}</p>
        <button onClick={save} disabled={!dirty} className="btn-amber !py-2.5 disabled:cursor-not-allowed disabled:opacity-40"><Save size={15} /> Save & publish fees</button>
      </div>

      <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.25em] text-stone-400">fee_settings → fee_settings_history · every change versioned & attributed</p>
    </div>
  );
}
