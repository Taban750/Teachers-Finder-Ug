import { ShieldCheck } from 'lucide-react';
export default function Terms() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-deep dark:text-amber-glow">Legal</p>
      <h1 className="mt-2 font-display text-4xl font-black tracking-tight">Terms & Conditions</h1>
      <p className="mt-2 flex items-center gap-2 text-[12px] text-stone-500"><ShieldCheck size={14} /> Version 4.2 · Last updated 1 September 2026 · Governed by the laws of the Republic of Uganda</p>
      <div className="prose-none mt-8 space-y-7 text-[13px] leading-relaxed text-stone-700 dark:text-stone-300">
        {[
          ['1. The platform', 'Online Teacher Finder UG (“the platform”, “we”, “us”) is operated by Online Teacher Finder UG Ltd, a company registered in Uganda (Reg. No. 80020061184729), located at Plot 14, Ntinda Complex, Ntinda Road, Kampala. The platform is a marketplace connecting educators (teachers, private tutors, lecturers, interns, volunteers) with institutions and individuals seeking education services. We are a venue, not a party to employment contracts formed between users.'],
          ['2. Registration fee', 'A one-time, non-refundable registration fee (default $2.00) is charged per account after OTP verification. The fee covers identity screening, account activation and lifetime access to core features. Fees may be adjusted by the platform from time to time; adjustments apply only to new registrations and are announced 30 days in advance on this page.'],
          ['3. Contact unlock fee', 'Educator phone numbers and email addresses are hidden by default. A permanent unlock fee (default $5.00) is charged per educator profile and grants the unlocking account perpetual access to those contact details. Unlocking constitutes a license for recruitment purposes only; mass marketing, resale or disclosure to third parties is prohibited and may result in account suspension without refund.'],
          ['4. Visibility boosts', 'Boost packages (Spotlight 7 days/$3, Momentum 30 days/$10, Term Pass 90 days/$25) place a profile at the top of search results for the selected level and district. Boosted profiles are always labelled. Boost fees are non-refundable once the boost is activated. Boosts do not guarantee employment or interviews.'],
          ['5. Educator obligations', 'Educators warrant that certificates, IDs and references they submit are genuine; that they hold valid teaching credentials for the level they advertise (UNEB/MOES licensing for teachers, institutional affiliation for lecturers); and that they will maintain professional conduct on recorded interviews and in messaging. Misrepresentation results in removal from the platform and referral to relevant authorities, including UNEB and the Uganda Police.'],
          ['6. Employer obligations', 'Employers (schools, NGOs, tutoring centres, companies) warrant that they are registered entities with authority to hire; that vacancy posts are lawful, non-discriminatory and accurately describe pay and conditions; and that educator contact data unlocked on the platform is used solely for bona fide recruitment.'],
          ['7. Recorded interviews', 'All interviews conducted through the platform are recorded with the explicit consent of both parties. Recordings are stored on encrypted private storage for up to 180 days, accessible only to the two participants and platform administrators under strict access control, then permanently deleted. Neither party may distribute recordings without the other\'s written consent except to platform administrators for dispute resolution.'],
          ['8. Messaging', 'In-platform messaging is strictly for scheduling interviews and shortlisting. Messages containing phone numbers, email addresses, URLs or social-media handles are automatically blocked. Repeated attempts constitute contact-scraping and lead to suspension with forfeiture of unlocked contacts.'],
          ['9. Reviews', 'One review per completed recorded interview. Reviews must reflect genuine professional experience. We remove reviews found, after moderation, to be fabricated, defamatory, or retaliatory. Educators may publicly respond once to any review.'],
          ['10. Fees, currency and refunds', 'Fees are listed in USD and settled in Uganda Shillings (UGX) at the prevailing Flutterwave rate (indicatively 1 USD = 3,700 UGX). Contact unlocks are refundable within 14 days if the educator is unreachable or credentials were materially misrepresented, verified by our team. Registration and boost fees are non-refundable once delivered. Disputed charges: email accounts@teacherfinder.ug within 30 days.'],
          ['11. Dispute resolution', 'Disputes arising from this agreement are subject to the exclusive jurisdiction of the courts of Uganda. Before litigation, parties must attempt good-faith resolution through platform mediation: write to disputes@teacherfinder.ug. Mediation is conducted within 21 days of referral.'],
          ['12. Changes to these terms', 'We may update these terms with 14 days\' notice to registered users by email and in-app banner. Continued use after the effective date constitutes acceptance. Material changes require re-acceptance before next sign-in.'],
        ].map(([title, body]) => (
          <section key={title as string}>
            <h2 className="font-display text-lg font-bold text-pine-900 dark:text-pine-100">{title as string}</h2>
            <p className="mt-1">{body as string}</p>
          </section>
        ))}
        <p id="refunds" className="rounded-2xl border border-amber-glow/40 bg-amber-glow/10 p-4 text-[11.5px] font-semibold text-amber-950 dark:text-amber-200">Refund & Fee Disputes: accounts@teacherfinder.ug · 30-day window · UGX-settled refunds return to the original payment method within 7 business days.</p>
      </div>
    </div>
  );
}
