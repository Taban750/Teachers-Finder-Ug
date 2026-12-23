import { Link } from 'react-router-dom';
import { Heart, Lock, BadgeCheck, Trash2, Search, ArrowRight } from 'lucide-react';
import { useApp } from '../lib/store';
import Avatar from '../components/Avatar';
import PaymentModal from '../components/PaymentModal';
import { fmtUGX, type Teacher } from '../lib/data';
import { useState } from 'react';

export default function Shortlist() {
  const { allTeachers, favorites, toggleFavorite, unlocked, unlockContact, feeSettings, activated } = useApp();
  const [unlockFor, setUnlockFor] = useState<Teacher | null>(null);

  const saved = allTeachers.filter((t) => favorites.includes(t.id));
  const unlockedTeachers = saved.filter((t) => unlocked.includes(t.id));
  const lockedTeachers = saved.filter((t) => !unlocked.includes(t.id));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-black tracking-tight"><Heart size={22} className="fill-red-400 text-red-500" /> My shortlist</h1>
          <p className="mt-1 text-[12px] text-stone-500">{saved.length} educator{saved.length === 1 ? '' : 's'} saved · {unlockedTeachers.length} contact{unlockedTeachers.length === 1 ? '' : 's'} unlocked</p>
        </div>
        <Link to="/search" className="btn-ghost !py-2.5 text-[12px]"><Search size={14} /> Find more educators</Link>
      </div>

      {saved.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-stone-300 px-6 py-16 text-center dark:border-white/15">
          <Heart size={42} className="text-stone-300 dark:text-stone-600" />
          <h2 className="mt-4 font-display text-xl font-bold">Your shortlist is empty</h2>
          <p className="mt-1.5 max-w-sm text-[12.5px] text-stone-500">Browse verified educators and tap the heart icon to save up to your hiring pipeline. Unlock contacts once you've interviewed on record.</p>
          <Link to="/search" className="btn-primary mt-5"><Search size={15} /> Search educators <ArrowRight size={15} /></Link>
        </div>
      ) : (
        <>
          {/* locked group */}
          {lockedTeachers.length > 0 && (
            <section className="mt-6" aria-labelledby="locked-h">
              <h2 id="locked-h" className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-stone-500"><Lock size={13} /> Not yet unlocked ({lockedTeachers.length})</h2>
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {lockedTeachers.map((t) => (
                  <div key={t.id} className="card-surface flex flex-col rounded-2xl p-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={t.name} hue={t.hue} size={56} />
                      <div className="min-w-0 flex-1">
                        <Link to={`/teacher/${t.id}`} className="block truncate font-display text-[14px] font-bold leading-tight hover:underline">{t.name}</Link>
                        <p className="truncate text-[10.5px] text-stone-500">{t.subjects.slice(0, 2).join(' · ')} · {t.district}</p>
                        <p className="mt-0.5 text-[11px] font-bold text-amber-deep dark:text-amber-glow">★ {t.rating.toFixed(1)} · {t.reviews} reviews</p>
                      </div>
                      <button onClick={() => toggleFavorite(t.id)} aria-label="Remove from shortlist" className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"><Trash2 size={15} /></button>
                    </div>
                    <button onClick={() => setUnlockFor(t)} className="btn-amber mt-3 !py-2.5 text-[11.5px]"><Lock size={13} /> Unlock · {fmtUGX(feeSettings.unlockFee)}</button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* unlocked group */}
          {unlockedTeachers.length > 0 && (
            <section className="mt-7" aria-labelledby="unlocked-h">
              <h2 id="unlocked-h" className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400"><BadgeCheck size={13} /> Contacts unlocked ({unlockedTeachers.length})</h2>
              <div className="mt-3 space-y-2">
                {unlockedTeachers.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-50/60 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/20">
                    <Link to={`/teacher/${t.id}`} className="font-display text-[13px] font-bold hover:underline">{t.name}</Link>
                    <a href={`tel:${t.phone}`} className="font-mono text-[11.5px] font-bold text-pine-800 underline underline-offset-2 dark:text-pine-200">{t.phone}</a>
                    <a href={`mailto:${t.email}`} className="break-all font-mono text-[10.5px] text-stone-600 underline underline-offset-2 dark:text-stone-300">{t.email}</a>
                    <button onClick={() => toggleFavorite(t.id)} aria-label="Remove from shortlist" className="ml-auto rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <PaymentModal
        open={!!unlockFor}
        title={unlockFor ? `Unlock ${unlockFor.name}` : ''}
        lines={unlockFor ? [{ label: 'Permanent contact unlock', detail: `${unlockFor.name} · ${unlockFor.district}`, amountUgx: feeSettings.unlockFee }] : []}
        ctaLabel={`Pay UGX ${feeSettings.unlockFee.toLocaleString('en-UG')} · Unlock forever`}
        onClose={() => setUnlockFor(null)}
        onPaid={(method) => unlockFor && unlockContact(unlockFor, method)}
      />
      {!activated && (
        <p className="mt-4 flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-700 dark:text-amber-400"><Lock size={12} /> Unlocks require an activated account — complete registration from the Overview tab.</p>
      )}
    </div>
  );
}
