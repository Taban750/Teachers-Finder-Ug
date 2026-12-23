# Teacher Finder Uganda

React, TypeScript and Vite marketplace prototype for finding educators and scheduling meetings.

## Current implementation

### Education categories and boosts

Search and online tutoring have separate nursery, primary, secondary, technical,
vocational (VOC), tertiary college and university categories. Each profile has
one category. Search first applies the selected category and other filters,
then places active boosts ahead of ordinary profiles in every sort mode.
Profiles within each group use the selected sort and a stable ID tie-breaker.

Educators can open their profile from the dashboard and select a boost package.
The demo checkout records the package duration locally. Renewals extend an
active boost from its current expiry. Expired boosts lose priority.

These are browser-local demonstrations. Live paid placement requires shared
profile and boost records and payment confirmation from a payment provider.
Run the ranking tests with `npm test` using Node 22 or newer.

- Registration and educator contact unlock are each UGX 10,000.
- Video meetings are UGX 35,000 each. The meeting form accepts a participant name and email, date, time in EAT and topic.
- A meeting can be scheduled with a manually supplied Google Meet link. The demo checkout reveals the link in the local interface.
- Online Tutoring lets students search online teachers, request a time and view sessions. Teachers can confirm requests in the local demo.
- A confirmed, demo-paid lesson opens an embedded Jitsi Meet room. Tutoring uses Jitsi for in-app video. The separate interview screen accepts a Google Meet link.
- Meeting and tutoring email drafts open in the user's mail application. The tutoring migration was applied to the selected Supabase project. An optional Resend email worker is included for future shared tutoring data.
- The homepage can read the verified-profile count from the specified Supabase project when a public project key is supplied and the existing profile migration has been applied.

The application still uses browser-local demo state for accounts, profiles, payments and meetings. The tutoring screens do not yet use the Supabase migration. The email worker needs a connected backend to populate its queue. The app does not process real payments, create Google Meet links automatically, send email automatically from the preview, or enforce paid access across devices. Do not use the demo checkout to collect real payments.

## Run locally

### Payment providers

MTN MoMo, Airtel Money and bank cards are planned payment methods. Provider
fields are empty in `src/lib/payments.ts`. Live payments are unavailable.
The checkout simulator is disabled by default. For local UI demonstrations,
set `VITE_ENABLE_DEMO_PAYMENTS=true` in `.env.local` and restart Vite.
For Docker, pass the same file with `docker compose --env-file .env.local up --build`.
Simulation never transfers money. Real payment processing still requires a
selected provider and backend payment confirmation.

    npm ci
    npm run dev

Open the address printed by Vite. To enable the Supabase count, copy .env.example to .env.local and fill in the project's public publishable key. Without a key, the homepage displays demo counts.

## Try tutoring

1. Open Online Tutoring and select an online teacher.
2. Sign in with the Student / Parent demo account and request a future time.
3. Sign out, choose that teacher in the Online tutor demo selector on the sign-in page, and confirm the request under Tutoring sessions.
4. Sign back in as the student, simulate payment, and join the lesson.

These demo accounts share data only in the same browser. Joining loads the public Jitsi service and may request camera and microphone permission.

## Docker

    docker compose --env-file .env.local up --build

Open http://localhost:8080. Compose reads the public configuration from a local .env.local file if supplied. Rebuild after changing it.

See DEPLOYMENT.md and docs/SETUP.md for deployment status, provider setup and mobile plans.
