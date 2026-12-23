# Teacher Finder Uganda

React, TypeScript and Vite marketplace prototype for finding educators and scheduling meetings.

## Current implementation

- Registration and educator contact unlock are each UGX 10,000.
- Video meetings are UGX 35,000 each. The meeting form accepts a participant name and email, date, time in EAT and topic.
- A meeting can be scheduled with a manually supplied Google Meet link. The demo checkout reveals the link in the local interface.
- Meeting email drafts open in the user's mail application. Automatic email delivery is pending.
- The homepage can read the verified-profile count from the specified Supabase project when a public project key is supplied and the existing profile migration has been applied.

The application still uses browser-local demo state for accounts, profiles, payments and meetings. It does not process real payments, create Meet links automatically, send email automatically or enforce paid access across devices. Do not use the demo checkout to collect real payments.

## Run locally

    npm ci
    npm run dev

Open the address printed by Vite. To enable the Supabase count, copy .env.example to .env.local and fill in the project's public publishable key. Without a key, the homepage displays demo counts.

## Docker

    docker compose up --build

Open http://localhost:8080. Compose reads the public configuration from a local .env file if supplied. Rebuild after changing it.

See DEPLOYMENT.md for deployment status and remaining work.
