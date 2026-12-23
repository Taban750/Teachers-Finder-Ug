import { ShieldCheck, Download, Trash2, Mail } from 'lucide-react';
export default function Privacy() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Legal</p>
      <h1 className="mt-2 font-display text-4xl font-black tracking-tight">Privacy Policy</h1>
      <p className="mt-2 flex items-center gap-2 text-[12px] text-stone-500"><ShieldCheck size={14} /> Data Protection & Privacy Act, 2019 (Uganda) · Version 4.2 · Last updated 1 September 2026</p>
      <div className="mt-8 space-y-7 text-[13px] leading-relaxed text-stone-700 dark:text-stone-300">
        {[
          ['1. Who we are (data controller)', 'Online Teacher Finder UG Ltd, Plot 14 Ntinda Complex, Ntinda Road, Kampala, Uganda. Our Data Protection Officer: dataprivacy@teacherfinder.ug. Registration with the Personal Data Protection Office (PDPO) of Uganda: PDPO/2023/0457.'],
          ['2. Data we collect', 'Account data (name, phone, email, username, password hash — Argon2id). Profile data (photos, bio, qualifications, subjects, districts, languages). Verification data (national ID images, certificates — stored on encrypted private storage with EXIF stripped). Transaction data (payments via Flutterwave; we never see raw card numbers). Communication data (in-platform messages, recorded interviews, reviews). Technical data (IP address, device, session tokens — used for security and audit logs).'],
          ['3. How we use it', 'To create and verify accounts; operate the marketplace (search, unlocks, boosts); process payments and issue receipts; conduct recorded interviews and retain them 180 days; detect fraud, abuse and contact scraping; comply with tax, AML and education-sector regulations; and improve the platform. We never sell your personal data. We never use educator contacts for anything except enabling your hire.'],
          ['4. Legal bases under the DPPA', 'Consent (T&C + recording consents, withdrawable); contract (platform services you signed up for); legal obligation (UNEB/MOES verification audits, tax records); legitimate interest (fraud prevention, ranking integrity).'],
          ['5. Who we share it with', 'Flutterwave (payments), cloud storage providers (encrypted at rest, EU or South-African regions), SMS/email gateway providers for OTPs and notifications, and lawful authorities when compelled by court order or regulatory notice. Educator contact details are shared only with accounts that paid the unlock fee. Recordings are shared only with their two participants and platform administrators.'],
          ['6. Retention', 'Account data: life of account + 7 years for financial records. Recordings: 180 days then permanent deletion. Verification documents: life of account + 2 years. Audit logs: 5 years. You may request earlier deletion — see Rights below.'],
          ['7. Security', 'TLS 1.3 in transit; AES-256 at rest; Argon2id password hashing; HIBP screening at signup and password change; rotating refresh tokens with reuse detection; role-based access control with row-level security; deny-by-default storage; access-logged signed URLs for recordings; quarterly penetration tests.'],
        ].map(([title, body]) => (
          <section key={title as string}>
            <h2 className="font-display text-lg font-bold text-pine-900 dark:text-pine-100">{title as string}</h2>
            <p className="mt-1">{body as string}</p>
          </section>
        ))}

        <section id="rights">
          <h2 className="font-display text-lg font-bold text-pine-900 dark:text-pine-100">8. Your rights under the DPPA 2019</h2>
          <p className="mt-1">You have the right to access, correct, delete, and port your data; to withdraw consent; to object to processing; and to lodge a complaint with the PDPO. Exercising rights is free of charge.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <a href="mailto:dataprivacy@teacherfinder.ug?subject=Data%20export%20request" className="flex flex-col items-start gap-1.5 rounded-2xl border border-pine-600/30 bg-pine-50 p-4 transition hover:shadow dark:bg-pine-900/30"><Download size={18} className="text-pine-700 dark:text-amber-glow" /><span className="text-[12px] font-extrabold">Export my data</span><span className="text-[10.5px] text-stone-500">Machine-readable JSON of everything we hold — delivered within 14 days.</span></a>
            <a href="mailto:dataprivacy@teacherfinder.ug?subject=Account%20deletion%20request" className="flex flex-col items-start gap-1.5 rounded-2xl border border-red-400/40 bg-red-50 p-4 transition hover:shadow dark:bg-red-950/30"><Trash2 size={18} className="text-red-500" /><span className="text-[12px] font-extrabold">Delete my account</span><span className="text-[10.5px] text-stone-500">Complete erasure within 30 days, subject to legal retention duties.</span></a>
            <a href="mailto:dataprivacy@teacherfinder.ug" className="flex flex-col items-start gap-1.5 rounded-2xl border border-sky-600/30 bg-sky-50 p-4 transition hover:shadow dark:bg-sky-950/30"><Mail size={18} className="text-sky-600 dark:text-sky-400" /><span className="text-[12px] font-extrabold">Ask the DPO</span><span className="text-[10.5px] text-stone-500">dataprivacy@teacherfinder.ug — we answer within 2 business days.</span></a>
          </div>
        </section>
      </div>
    </div>
  );
}
