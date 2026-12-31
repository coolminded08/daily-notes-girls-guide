# Daily Notes

**Daily Notes** is a privacy-first safety, health, and rights web platform (Web & Android APK-ready) built with **Next.js 16 (App Router + Turbopack)**, **TypeScript (strict)**, **Tailwind CSS v4**, and **PostgreSQL / Supabase** with Row-Level Security (RLS) enforced at the database layer.

> **Important:** The neutral name **"Daily Notes"** and Quick Exit redirect (`https://www.google.com`) are intentional safety choices (`OQ-09`). Use **fake data only** in development until all non-code launch blockers in [`docs/DECISIONS.md`](docs/DECISIONS.md) are passed.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.5.3` (App Router, Turbopack, Server Actions) |
| Language | TypeScript `^5.8` (`strict: true`, `exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`) |
| Styling | Tailwind CSS v4 (logical RTL utilities for `ur` / `ks`) |
| Validation | Zod `4.6.7` |
| Backend / DB | Supabase (PostgreSQL, Auth with TOTP MFA `aal2`, PostgREST, `pg_cron`) |
| Encryption | Server: Node `AES-256-GCM` + AAD + `HMAC-SHA256` (`timingSafeEqual`). Client vault: IndexedDB + Web Crypto `PBKDF2` / `AES-256-GCM`. |
| Testing | Vitest `5.1.2` |

---

## Prerequisites

- **Node.js** `>= 22.0.0`
- **pnpm** `12.x` (or `npm`)
- **Docker Desktop** + **Supabase CLI** (for local PostgreSQL, Auth, Studio, Mailpit)

---

## Local Development Setup

### 1. Install dependencies
```powershell
pnpm install
# or: npm install
```

### 2. Start local Supabase
```powershell
npx supabase start
```
Note the printed local URLs:
- **Studio:** `http://127.0.0.1:54323`
- **API:** `http://127.0.0.1:54321`
- **Mailpit:** `http://127.0.0.1:54324`

### 3. Configure `.env.local`
Copy `.env.example` to `.env.local` and fill in your local values:
```powershell
Copy-Item .env.example .env.local
```

> **Windows PowerShell tip:** Ensure `.env.local` is saved as **UTF-8 without BOM** (PowerShell 5.1 `Set-Content -Encoding UTF8` adds a BOM, which causes `supabase` CLI to fail parsing).

Required variables (validated by [`src/config/env.ts`](src/config/env.ts)):
- `NEXT_PUBLIC_SUPABASE_URL` — `http://127.0.0.1:54321`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — from `npx supabase start`
- `SUPABASE_SECRET_KEY` — from `npx supabase start` (server-only)
- `CASE_ENCRYPTION_KEY` — base64-encoded 32-byte key (generate with `crypto.randomBytes(32).toString('base64')`)
- `CASE_ENCRYPTION_KEY_VERSION` — integer starting at `1`
- `CASE_ENCRYPTION_PREVIOUS_KEYS` — optional JSON map `{ "1": "<base64>" }` for zero-downtime key rotation
- `HASH_PEPPER` — random string, at least 32 characters
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — placeholder strings work in local dev; replace with real keys only for **approved public article images**
- `LEGAL_COPY_APPROVED` — `"false"` in dev; in production, `/ask` and `/case/new` stay disabled until `"true"` (`OQ-12`)

### 4. Apply database migrations & seed data
```powershell
npx supabase db reset
```
This applies all 16 migrations (`0001`–`0016`) and `supabase/seed.sql`.

For future incremental migrations (without wiping local data):
```powershell
npx supabase migration up
```

### 5. Run the dev server
```powershell
npm run dev
```
Open **`http://localhost:3000`** (redirects to `/en`).

---

## Application Portals & Routes

### 1. Public & Anonymous User Portal (Girls)
All public routes support `/en`, `/ur` (RTL), `/ks` (RTL), and `/hi`.

| Route | Purpose |
| --- | --- |
| `/en` | Home page, Quick Exit bar, service-hours notice, helplines |
| `/en/help-now` | 24×7 toll-free helplines (`112`, `181`, `1098`, `1930`, `14416`) |
| `/en/cyber-safety` | Cyber safety awareness (sextortion, impersonation, 2FA, OTP scams, `1930`) |
| `/en/safety` | Shared phone safety & honest Quick Exit limits |
| `/en/privacy` | Data minimisation commitments & legal placeholders |
| `/en/services` | Verified local directory (`public.services_public`, district/category filter, 90-day stale badge) |
| `/en/learn`, `/en/learn/[slug]` | Editor-reviewed published guides |
| `/en/feedback` | Anonymous non-emergency feedback form saved to `public.feedback` |
| `/en/sos` | One-tap SOS alert (Web & Android APK GPS detection) → Admin + Safeguarding Lead + up to 3 active `district_police` officers |
| `/en/ask` | Anonymous doctor question (`case_type = 'health'`) |
| `/en/case/new` | Anonymous safety/violence/cyber/rights case submission |
| `/en/case/status`, `/users/login` | `POST`-only Case Code + Secret Phrase lookup & encrypted follow-ups (`no-store`) |
| `/en/tools` | Hub for 7 client-only private health & safety tools |
| `/en/tools/period` | Period tracker (`YYYY-MM-DD`, no timezone shifts, optional PIN-encrypted IndexedDB vault) |
| `/en/tools/pain` | Pain diary (optional PIN-encrypted IndexedDB vault) |
| `/en/tools/anaemia` | Anaemia check (placeholder, memory only) |
| `/en/tools/hygiene-check` | Hygiene & infection check (placeholder, memory only) |
| `/en/tools/mood` | Stress & mood check + 4–4–4–4 breathing timer + `14416` (memory only) |
| `/en/tools/nutrition` | Hydration & nutrition check (placeholder, memory only) |
| `/en/tools/abuse-check` | "Is This Abuse?" check (**answers never stored, even encrypted — `OQ-11`**) |

### 2. Staff Portal (`/staff/*`)
For approved `counsellor`, `doctor`, `safeguarding_lead`, `district_police`, `district_coordinator`, and `editor` accounts. Strictly blocks `admin` accounts and any unapproved/on-hold/rejected account.

| Route | Purpose |
| --- | --- |
| `/staff/register` | Detailed application form with **"Other (specify)"** custom role saved in DB |
| `/staff/login` | Staff login (approval & RBAC enforced before session cookie is issued) |
| `/staff/mfa` | Step 2 of 2 TOTP MFA (`aal2`) verification |
| `/staff/cases`, `/staff/cases/[id]` | Role- & district-scoped encrypted case queue & decrypted threads |
| `/staff/sos` | Dispatched SOS alerts with Google Maps GPS pins & Acknowledge/Resolve |
| `/staff/profile` | Editable profile, password change, **Latest/Previous Login**, and **My Activity Log** |
| `/staff/audit` | Self-activity log (`safeguarding_lead` sees full audit log) |

### 3. Admin Portal (`/admin/*`)
For `admin` accounts only (strictly blocked from `/staff/login` and from reading private case contents per `OQ-19`).

| Route | Purpose |
| --- | --- |
| `/admin/login` | Split-panel admin sign-in |
| `/admin/mfa` | Step 2 of 2 Admin TOTP MFA (`aal2`) verification |
| `/admin/dashboard` | Executive overview with live KPIs (Active SOS, Pending Apps, Feedback, Audit Events) |
| `/admin/sos` | All SOS alerts, GPS pins, Web/APK badge, dispatch count, Acknowledge/Resolve |
| `/admin/staff/new` | Directly create a confirmed staff account with password generator |
| `/admin/directory` | Onboarded Staff (Hold/Reactivate/Delete with reason + inline Grant/Revoke module access) + **Anonymous Users Summary** (counts only, zero messages) |
| `/admin/applications` | Approve (creates Auth user + temp password), Hold (with reason), Reject (with reason), or Delete staff applications |
| `/admin/users` | Staff module permission toggles (`cases`, `sos`, `feedback`, `audit`) |
| `/admin/feedback` | Replied / Unreplied filter tabs, internal notes, permanent Delete |
| `/admin/audit` | Full searchable/filterable append-only audit log (includes `login` & `logout`) |
| `/admin/profile` | Editable display name, designation, phone, bio, password |

---

## Bootstrapping Your First Local Admin

1. Open **Supabase Studio** (`http://127.0.0.1:54323`) → **Authentication → Users → Add user → Create new user**.
2. Enter e.g. `admin@local.test` and a password, and check **Auto Confirm User**.
3. Run in **SQL Editor**:
   ```sql
   insert into public.staff_profiles (user_id, role, active, display_label, allowed_modules)
   select id, 'admin', true, 'Local Admin', array['sos', 'feedback', 'audit']::text[]
   from auth.users
   where email = 'admin@local.test'
   on conflict (user_id) do update
     set role = 'admin', active = true;
   ```
4. Sign in at **`http://localhost:3000/admin/login`**.
5. On `/admin/mfa`, click **Set Up Admin Authenticator** and (in local dev only) click **Dev Only: Auto-fill Real 6-Digit Code** (or **Dev Only: Generate Fresh Code** on subsequent logins) to complete real RFC 6238 `aal2` MFA without a physical phone.

*(TOTP MFA is enabled in `supabase/config.toml` under `[auth.mfa.totp]`. If you change `config.toml`, restart with `npx supabase stop && npx supabase start`.)*

---

## Database Migrations (`supabase/migrations/`)

| File | Summary |
| --- | --- |
| `0001_enums_and_helpers.sql` | Core enums & `security definer` helpers (`search_path = ''`) |
| `0002_core_tables.sql` | `staff_profiles`, `role_change_requests`, `cases`, `case_messages`, `case_events`, `services`, `case_referrals`, `articles`, `article_versions`, `rate_limits`, `audit_log`, `settings` |
| `0003_security_functions_and_triggers.sql` | Immutable `audit_log` & `OQ-19` role-change triggers |
| `0004_rls_and_grants.sql` | Deny-by-default RLS & explicit `GRANT`s for every table |
| `0005_cron_and_views.sql` | `services_public` (90-day stale flag), `pg_cron` urgent escalation & rate-limit purge |
| `0006_feedback.sql` | Anonymous `feedback` table + admin/lead RLS |
| `0007_district_roles.sql` | `district_police` & `district_coordinator` enum values |
| `0008_district_policies.sql` | `assigned_district` column + district-scoped RLS |
| `0009_staff_applications.sql` | `staff_applications` table & approval workflow RLS |
| `0010_staff_app_custom_role.sql` | `requested_role_other` column for "Other (specify)" role |
| `0011_sos_alerts.sql` | `sos_alerts` table (Web/APK + up to 3 `district_police` officers) |
| `0012_admin_profile_fields.sql` | Optional `contact_phone`, `designation`, `bio` on `staff_profiles` |
| `0013_feedback_status.sql` | `status` (`unreplied`/`replied`), `admin_note`, `replied_at` + admin `UPDATE`/`DELETE` |
| `0014_staff_module_permissions.sql` | `allowed_modules` per-staff workspace toggles |
| `0015_audit_self_select.sql` | Allows active `aal2` staff to read only their own `audit_log` rows |
| `0016_staff_hold_and_reason.sql` | `account_status` (`active`/`on_hold`) & `status_reason` on `staff_profiles` |

---

## Folder Structure (Key Modules)

```text
src/
├── proxy.ts                         # CSP, HSTS, Referrer-Policy, Permissions-Policy, no-store on private routes
├── config/
│   ├── env.ts                       # Zod startup validation + isCaseSubmissionEnabled()
│   ├── helplines.ts                 # Single typed source for 112, 181, 1098, 1930, 14416
│   ├── safety.ts                    # Neutral branding, Quick Exit URL, timezone
│   └── clinical-thresholds.ts       # Versioned period rules (NOT_CLINICALLY_APPROVED)
├── actions/
│   ├── admin-auth.ts                # Admin login/logout (strict role === 'admin' + audit log)
│   ├── admin-mfa.ts                 # Admin TOTP MFA actions
│   ├── admin-staff.ts               # Direct staff creation, permissions, hold/reactivate, delete
│   ├── admin-feedback.ts            # Feedback replied/unreplied/delete
│   ├── admin-profile.ts             # Admin profile & password update
│   ├── staff.ts                     # Staff login/logout (blocks admin & unapproved/on-hold)
│   ├── staff-mfa.ts                 # Shared TOTP MFA engine + dev-only RFC 6238 helpers
│   ├── staff-applications.ts        # Submit & approve/hold/reject/delete staff applications
│   ├── staff-profile.ts             # Staff profile & password update
│   ├── cases.ts                     # Anonymous submit, POST-only lookup, encrypted follow-up
│   ├── feedback.ts                  # Anonymous feedback submission
│   └── sos.ts                       # Explicit user SOS dispatch + officer acknowledgment
├── components/
│   ├── admin/                       # AdminShell (collapsible sidebar + mobile drawer), AdminLiveClock, etc.
│   ├── staff/                       # StaffShell (permission-driven sidebar + mobile drawer), StaffRegisterForm, etc.
│   ├── safety/                      # PersistentHelpBar, QuickExitButton, HelplineList, SosButtonClient, SW registrar
│   ├── cases/                       # CaseForm, CaseStatusLookup
│   ├── tools/                       # PeriodTrackerClient, PainDiaryClient, CheckEngineClient, BreathingExercise
│   ├── audit/                       # AuditLogTableClient (mode="admin" | "self")
│   └── sos/                         # SosInboxClient
├── lib/
│   ├── auth/staff-auth.ts           # HttpOnly cookies, getAuthIdentity(), getStaffSession(), RLS PostgREST client
│   ├── crypto/                      # case-cipher.ts, case-tokens.ts, hashing.ts, device-vault.ts
│   ├── period/                      # Pure YYYY-MM-DD calendar math engine & types
│   ├── checks/                      # Placeholder health & safety check definitions & evaluator
│   ├── supabase/admin.ts            # server-only PostgREST helper using SUPABASE_SECRET_KEY
│   ├── rate-limit.ts                # Daily-rotating IP HMAC rate limiter (never used on help pages)
│   └── cloudinary.ts                # Signed uploads for approved public article images only
└── app/
    ├── [locale]/                    # Public pages, /tools/*, /ask, /case/*, /sos, /feedback, /services, /learn
    ├── users/login/                 # Anonymous Case Code + Secret portal
    ├── staff/                       # Staff login, register, MFA, cases, sos, feedback, audit, profile
    ├── admin/                       # Admin login, MFA, dashboard, sos, staff/new, directory, applications, users, feedback, audit, profile
    └── api/health/                  # Liveness endpoint
```

---

## Scripts & Verification

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run typecheck` | Run `next typegen && tsc --noEmit` (strict TS) |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit tests |
| `npm run build` | Build production bundle |
| `npm run check:secrets` | Scan `.next/static` client bundles to ensure no server secrets leaked |
| `node --experimental-strip-types scripts/check-translations.ts` | Report missing `ur`/`ks`/`hi` keys falling back to `en` |

---

## How to Extend Safely

1. **Adding a database change:** Never edit already-applied migrations. Create a new file `supabase/migrations/0017_your_change.sql`, enable RLS immediately, revoke default grants, add explicit policies, then run `npx supabase migration up`.
2. **Adding a new Postgres enum value:** Put `ALTER TYPE ... ADD VALUE` in its own migration file before referencing the new value in RLS policies (PostgreSQL transaction requirement — see `0007` and `0008`).
3. **Keeping Admin & Staff code clean:** Admin code belongs in `admin-*` / `components/admin/` / `app/admin/`; Staff code belongs in `staff-*` / `components/staff/` / `app/staff/`.
4. **Adding translations:** Edit `messages/ur.json`, `messages/ks.json`, or `messages/hi.json` using **human-verified translations only** (`OQ-16`). Run `scripts/check-translations.ts` to verify coverage.
5. **Never weaken these invariants:**
   - Do **not** store abuse-check answers anywhere (`OQ-11`).
   - Do **not** put case codes/secrets in URLs or `localStorage` (`OQ-04`).
   - Do **not** rate-limit emergency helpline or awareness pages (`OQ-15`).
   - Do **not** cache `/case/*`, `/staff/*`, `/admin/*`, `/users/*`, or `/api/*` in `public/sw.js`.
   - Do **not** grant `admin` or `editor` read access to `cases` or `case_messages` (`OQ-19`).

---

## Key Architecture Docs & Launch Blockers

Before deploying for real users, review and clear every launch blocker documented in:
- [`docs/PHASE_0_ARCHITECTURE.md`](docs/PHASE_0_ARCHITECTURE.md) — full architecture, threat model, and RLS matrix
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — locked `OQ-01`–`OQ-19` decisions and consolidated launch blockers
- [`docs/LIMITS.md`](docs/LIMITS.md) — free-tier constraints and production hosting requirements
- [`docs/SRS.md`](docs/SRS.md) — Software Requirements Specification
