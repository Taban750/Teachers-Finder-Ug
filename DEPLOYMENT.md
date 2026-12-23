# DEPLOYMENT.md — Online Teacher Finder UG

## Targets
- **Web (this repo)**: static SPA → Vercel (current), Netlify, or any CDN with SPA fallback to `/index.html`.
- **API (monorepo `/server`)**: Node 20 + Express + Supabase PostgreSQL — Render/Fly.io/ECS.
- **Data**: Supabase (Postgres + Storage + RLS), Flutterwave (payments), Yo! or Africa's Talking (SMS).

## Supabase educator profiles
- `supabase/migrations/20261028150000_teacher_profile_verification.sql` creates `teacher_profiles` with an optional `current_school` and an unverified-by-default status.
- The migration enables RLS, restricts educator updates to `current_school`, and provides `set_teacher_verification` for admin JWTs with `app_metadata.role` set to `admin` or `super_admin`.
- Assign admin claims only through a trusted server using the service role; never accept an admin role from client-controlled user metadata.
- Apply the migration to the linked Supabase project with `supabase db push`. This client currently uses local demo state; connect it to Supabase Auth and this profile/RPC API before treating its admin UI or profile edits as production data.

## Vercel (current production path)
```bash
npm run build          # outputs dist/
# deploy via the Vercel integration; framework: Vite; output dir: dist
```
- SPA fallback: all routes serve `/index.html` (HashRouter used for static-host safety).
- Cache: immutable assets (`/assets/*`, hashed) — 1y; HTML — no-cache.
- Env: only `VITE_*` vars are baked into the bundle — publishable keys only.

## Docker (reference monorepo)
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY client/package*.json client/
RUN cd client && npm ci
COPY client/ client/
RUN cd client && npm run build
FROM nginx:1.27-alpine
COPY --from=build /app/client/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

## CI/CD pipeline (GitHub Actions sketch)
1. **PR checks**: eslint · prettier · `tsc -b` · vitest unit · Playwright E2E (signup/OTP/payment/search/unlock/admin).
2. **Security**: gitleaks secret scan · npm audit (fail on critical) · dependency-review.
3. **Staging**: auto-deploy on merge to `develop` → smoke tests against seeded Supabase test project.
4. **Production**: manual approval → migrate (supabase db push) → deploy → canary 10% → full rollout → synthetic checks.
5. **Rollback**: previous Vercel deployment promoted in < 2 min; DB migrations are additive-only.

## Go-live checklist
- [ ] All `.env` values from `.env.example` set (rotate demo keys!)
- [ ] Supabase: RLS enabled on every table, deny-by-default policies verified with `supabase test db`
- [ ] Flutterwave: live keys + webhook URL registered; test payment $5 unlock end-to-end
- [ ] SMS sender ID registered with UCC; OTP template approved
- [ ] DNS: `teacherfinder.ug` A/ALIAS + `www` CNAME; TLS via Vercel/Cloudflare
- [ ] CSP live in Report-Only first, then enforcing; HSTS preload submitted
- [ ] Sentry + uptime monitors (UptimeRobot/BetterStack) on `/`, `/#/search`, API health
- [ ] Nightly `pg_dump` verified restorable to staging once
- [ ] Penetration test signed off · PDPO compliance letter filed · T&Cs reviewed by Ugandan counsel
