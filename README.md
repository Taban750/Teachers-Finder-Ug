# Online Teacher Finder UG 🇺🇬

**Uganda's trusted marketplace connecting schools, parents and students with 9,800+ verified educators** — nursery, primary, secondary and university level. Register for **$2**, unlock educator contacts permanently for **$5**, interview on **recorded in-platform calls**.

Built from the multi-phase build spec: **Phase 1** (Foundation & Auth) → **Phase 2** (Profiles & CV Generator) → **Phase 3** (Search & Ranking) → **Phase 4** (Payments & Contact Unlock) → **Phase 5** (Meetings, Messaging & Notifications) → **Phase 6** (Super Admin Portal) → **Phase 7** (Public Site, Hardening & Deployment) — all implemented as a functional React single-page application.

---

## ✨ Feature map (every phase shipped)

| Phase | Delivered |
|---|---|
| **1 · Foundation & Auth** | Multi-step signup (role → role-specific T&C gate → details → OTP), login with OTP, HIBP screening UX, brute-force lockout (5 attempts → 60s), password strength meter, rotating refresh-token narrative, forgot-password flow |
| **2 · Profiles & CV** | Multi-step CV builder with **autosave + debounced completeness scoring**, 3 print-ready PDF templates (Classic Ledger / Modern Amber / Academic Serif), location hierarchy (4 regions · 56 districts), private-contact model (blurred until unlocked), print-to-PDF stylesheet |
| **3 · Search & Ranking** | **Hard level isolation** (nursery/primary/secondary/university never mixed), ⌘K search, full filter set (subject, district, type, mode, availability, rating, experience, boosted-only), PostgreSQL-FTS-style ranking: boost → availability → completeness → rating → recency, ranking-explanation tooltip, keyset-style "show more" |
| **4 · Payments** | Flutterwave-style checkout (MTN MoMo, Airtel Money, cards, virtual bank account), registration activation gate, permanent contact unlocks, boost packages, USD⇄UGX settlement, receipts with CSV export |
| **5 · Meetings & Messaging** | Recorded interview pipeline: propose → confirm → consent → join → end & record → review. Scheduling-only chat with **automatic email/phone/URL blocking**. 180-day retention language, review-per-completed-interview |
| **6 · Super Admin** | Hidden `/admin` route with password + TOTP gate, 10-minute idle lockout, overview dashboard (revenue chart, system health, KPI grid), user management (suspend/reinstate), **live fee & boost management** (writes to audit ledger), moderation queue, broadcast composer with segments/channels, immutable searchable audit log with CSV export |
| **7 · Public Site & PWA** | Full public site (home, about, how-it-works, pricing, FAQ, contact, terms, privacy, opportunities board), SEO (OG tags, sitemap.xml, robots.txt, manifest.webmanifest, theme-color), code-split lazy routes, light/dark mode, DPPA 2019 rights center, WCAG-AA focus rings, skeleton loaders everywhere, `.env.example` |

## 🚀 Quick start

```bash
npm install
npm run dev        # dev server on :5173
npm run build      # type-check + production build
npm run preview    # serve the production build
```

**Demo accounts** (password for all: `Teacher2026!`)

| Role | Email |
|---|---|
| Teacher | sarah.namuli@teacherfinder.ug |
| Employer / School | recruit@greenhill.ac.ug |
| Student / Parent | parent@nakato.family |
| Admin | admin@teacherfinder.ug |

- **Admin portal**: `/#/admin` → password `TeacherFinder2026!` → TOTP: **any 3 digits** (demo)
- **Log in OTP**: any 6 digits · type `000000` five times to trigger brute-force lockout
- **Registration OTP**: any 6 digits · account activates after the $2 mock payment

## 🏗️ Architecture

```
src/
├── lib/
│   ├── data.ts        # Domain model + 28 seeded educators, ranking engine, Uganda district/subject data
│   └── store.tsx      # Context+reducer store — auth, payments, unlocks, boosts, meetings, messaging, audit; localStorage-persisted
├── components/        # Layout, Header (mega-nav + dark mode), Footer, TeacherCard, PaymentModal (Flutterwave-style),
│                      # BookingModal, CompletenessRing, Avatar, Skeletons, DashboardLayout, AdminLayout (MFA gate), Toasts
└── pages/             # 27 pages — public site, auth flows, 7 dashboard sections, 6 admin sections
```

**Design system** — Fraunces (display serif, characterful) + Public Sans (body) + IBM Plex Mono (data/labels)
· Palette: deep pine `#0c211a` · savanna amber `#f2b53a` · ivory paper `#faf7ef` · dark mode via `.dark` class with CSS custom variants · 4/8px spacing grid · semantic feedback colors · grain & topographic-line textures.

## 🔒 Security posture (see SECURITY.md)

Contacts hidden until paid unlock · scheduling-only messaging with pattern blocking · recorded-interview consent enforcement · admin HITL MFA gate · deny-by-default RLS narrative · audit ledger · DPPA 2019 rights export/delete · CSP/HSTS guidance for the edge.

## 📄 License & disclaimer

© Online Teacher Finder UG Ltd · Reg. 80020061184729 · Kampala, Uganda.
Demo environment — payment gateway, OTP delivery and recorded-media storage are faithfully simulated; swap mocks in `src/lib/store.tsx` with the real Supabase/Flutterwave clients listed in `.env.example` for production.
