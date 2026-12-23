# Setup and pending work

## Supabase

The selected project is https://supabase.com/dashboard/project/bsfxsyuljkkwabkzxtvi . Sign in to the dashboard with an account that can access it. Copy the project's public publishable key into VITE_SUPABASE_PUBLISHABLE_KEY in a local .env.local file for Docker, or .env.local for Vite. The project URL is already in .env.example. Do not put database passwords or private keys in frontend variables or commit them.

The tutoring migration was applied in the dashboard SQL editor and the three tutoring tables were verified. Dashboard execution does not record a Supabase CLI migration history entry. The existing teacher profile migration was not applied. Reconcile migration history and review the existing project before using CLI migrations.

For local development, install the Supabase CLI and start the local stack with

    supabase start

A local database reset deletes local database data. Use it only when you intend to recreate that local database.
The web demo currently stores its data in the browser. A production application API still needs to connect account profiles, tutor search, bookings and payment confirmation to the database. The new tutoring schema contains tables and an email queue trigger for tutoring requests, status changes and payment recording. The existing meeting and registration flows do not yet enqueue emails.

## Email

The optional notification worker delivers queued tutoring emails through Resend. Create a Resend account and verify a sending domain. Configure a local .env.notifications.local file with DATABASE_URL, RESEND_API_KEY and EMAIL_FROM. Use a database connection string for the selected project and a sender on the verified domain. Keep this file outside version control.

Once the backend writes tutoring events to the database, start the worker with

    docker compose --env-file .env.notifications.local --profile notifications up --build -d notifications

Inspect its status with docker compose ps and its logs with docker compose logs notifications. The worker retries failed deliveries. Confirm delivery with test recipients before using it for real users.

## Payments and meetings

Registration and contact unlock are UGX 10,000 each. The interview meeting price is UGX 35,000. The tutoring checkout currently simulates payment. A payment provider integration and verified payment events are still required before collecting money. Configure the provider for UGX and implement server-side payment confirmation and booking updates. Define the tutoring price before enabling real checkout.

Interview scheduling currently accepts a manually created Google Meet link. Online lessons embed public Jitsi Meet after simulated payment. For production, select a hosted or self-managed video service and connect room creation and paid access to the application backend. Confirm provider capacity and costs for concurrent sessions.

## Web and mobile

Keep the existing React and Vite app for the web. For Android and iOS, use Expo with React Native and share TypeScript models and API calls between the clients. Build native screens for search, booking, notifications and checkout. Jitsi provides a React Native SDK that requires a native development build. Test camera and microphone access on physical devices. Expo Application Services or native build tooling can produce store builds. Store enrollment, review and payment rules need separate consideration.

References

- https://supabase.com/docs/guides/local-development/cli-workflows
- https://docs.expo.dev/tutorial/create-your-first-app/
- https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe/
- https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-react-native-sdk/
