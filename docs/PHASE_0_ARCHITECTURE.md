# Phase 0 Architecture & Delivery Plan

**Status:** Updated with [DECISIONS.md](file:///d:/Girls-Guide/docs/DECISIONS.md) (`OQ-01`–`OQ-19`) — **no application code has been written yet.**

## 1. SRS vs. Build Prompt Alignment & Conflicts

Source read: `SRS Girls’ Safety, Health and Rights Platform.md` (Draft v0.1, 270 lines).
Where the build prompt is stricter or narrower than the SRS, the build prompt governs.

| Topic | SRS | Build Prompt | Resolution |
| --- | --- | --- | --- |
| SRS location | Root file with spaces/curly quote | References `docs/SRS.md` | Move to `docs/SRS.md` in Phase 1, contents unchanged (`OQ-01`). |
| Girl accounts | "Registered girl" role | Excluded in R1 | Not built. Anonymous code+secret via `POST` body only (`OQ-04`). |
| Evidence upload (FR-17) | Priority S | Excluded in R1 | Not built. Never ask for intimate images. |
| IVR, chat, P2P messaging, location tracking, AI | Release 2 / Not building | Excluded in R1 | Not built. |
| Offline mode | Listed in Release 2 | Included in R1 Phase 8 (public help pages only) | Build minimal SW caching public help pages only; never cache private/staff routes. |
| Case management | Suggests evaluating Primero first | Build minimal Supabase schema | Build minimal custom schema; decide on Primero before real data (`OQ-02`). |
| Referral tracking (FR-16) | Priority M | Not explicitly listed as a table | Add `case_referrals` table with RLS matching `cases` + pgTAP (`OQ-08`). |
| Admin / Editor case access | Admin cannot read case contents | Admin & Editor cannot read case rows **or** messages | Stricter RLS + two-person role-change approval (`OQ-19`). |
| Period tracker "often" threshold | "Periods often closer than 21 or >45 days" | Open question for doctor | 2+ of last 6 cycles, marked `NOT_CLINICALLY_APPROVED` (`OQ-10`). |
| Abuse-check answers | "Simple questions, then a route to help" | Placeholder questions/results | **Never store abuse-check answers**, even encrypted (`OQ-11`). |

---

## 2. Phased Delivery Plan

Each phase ends with real command outputs, checks run, explicit list of what is not done, and waiting for approval.

| Phase | Scope | Verification Gate |
| --- | --- | --- |
| **0 (current)** | Read SRS; deliver plan, folder structure, schema, threat model, open questions. No code. | User approval of Phase 0 docs. |
| **1** | Next.js 16 + pnpm + TS strict + Tailwind + ESLint + Vitest/Playwright config; Zod startup env validation; `proxy.ts` security headers (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, frame-ancestors none); `.env.example`; GitHub Actions CI; move SRS to `docs/SRS.md`. | `pnpm lint`, `pnpm typecheck`, `pnpm build`, secret-leak check. |
| **2** | Supabase SQL migrations (enums, tables, indexes, constraints, explicit `GRANT`s, RLS deny-by-default, `security definer` helpers, append-only `audit_log`, `pg_cron` escalation & cleanup jobs, 90-day unverified flag view); generated TS types; pgTAP test suite covering every role × every table. | `supabase db reset`, pgTAP pass, Supabase security advisor clean. |
| **3** | Typed helpline config (`112`, `181`, `1098`, `1930`, `14416`); `next-intl` (`en`, `ur`, `ks`, `hi`) with RTL logical CSS & missing-translation report; self-hosted fonts; Quick Exit (`location.replace` + disclaimer); public shell, `/`, `/help-now`, `/safety`, `/privacy`, loading/empty/error/not-found states. | Playwright RTL + quick exit + `tel:` links, bundle < 500 KB check. |
| **4** | Server-only crypto (`AES-256-GCM`, random IV, `key_version`, AAD binding `case_id` + `message_id` + `key_version`), CSPRNG code (`XXXXX-XXXXX`, 50 bits) & secret (`XXXX-XXXX-XXXX-XXXX`, 80 bits) + HMAC hashing (`HASH_PEPPER`), daily-rotating IP hash rate limiting (Vercel header only, generous limits, never on help pages); `POST`-body lookup only (never URL/browser storage); service-hours (`enabled: false`, `Asia/Kolkata`) & POCSO guard (production disables `/ask` & `/case/new` while legal placeholders remain); `/ask`, `/case/new`, `/case/status` with `Cache-Control: no-store`. | Unit tests (round-trip, AAD tamper, hash), prod-disabled legal-placeholder test, Playwright submit/check flow, no secrets in client bundle. |
| **5** | Staff Auth (public signup off, admin invite); `/staff/login`, `/staff/mfa` (enforced `aal2`); `/staff/cases`, `/staff/cases/[id]`, `/staff/users`, `/staff/audit`; two-person approval for granting `safeguarding_lead`/`counsellor`/`doctor`, no self-role-change, immediate session revocation on deactivate (`OQ-19`); role-scoped server actions + audit logging; idempotent `pg_cron` escalation test. | pgTAP (every role + `OQ-19` rules) + Playwright staff MFA & reply + unauthorised role rejection tests. |
| **6** | `/services` directory (district/need filter, 90-day stale flag), `/learn` & `/learn/[slug]` (draft → review → publish workflow, Cloudinary signed server upload for approved public images only); `/staff/content`, `/staff/services`. | Playwright public read + editor/admin write + Cloudinary signing unit tests. |
| **7** | Client-only IndexedDB + Web Crypto (PBKDF2 from 6+ digit PIN) encrypted store; no-save mode & one-tap delete; period tracker engine (`YYYY-MM-DD`, no timezone shifts, 3-cycle min, range of last 6, versioned unapproved clinical thresholds, danger signs); placeholder engines/screens for `/tools/pain`, `/tools/anaemia`, `/tools/abuse-check`. | Unit tests (leap years, month boundaries, overlaps, future dates, warnings, crypto tamper), Playwright verifies zero network requests carry tracker data. |
| **8** | Public-only Service Worker (never caches `/case/*` or `/staff/*`); WCAG 2.2 AA audit (axe + keyboard + 44 px targets + reduced motion); mobile 360 px & 3G performance check; Lighthouse; dependency audit; client-bundle secret scan. | Full CI + Playwright + Lighthouse + axe + security checklist. |
| **9** | Operational docs: setup, deployment, key backup & rotation, DB backup & restore, incident response, launch gate checklist. | Doc completeness review against Section 12. |

---

## 3. Proposed Folder Structure

```text
d:\Girls-Guide\
├── .env.example                    # Variable names only, no values
├── .github/
│   └── workflows/
│       └── ci.yml                  # lint, typecheck, test, build, audit
├── docs/
│   ├── SRS.md                      # Moved from root (OQ-01)
│   ├── PHASE_0_ARCHITECTURE.md     # This document
│   ├── OPEN_QUESTIONS.md           # Unresolved decisions
│   ├── LIMITS.md                   # Free-tier & operational limits
│   ├── SETUP.md                    # Phase 9
│   ├── DEPLOYMENT.md               # Phase 9
│   ├── KEY_HANDLING.md             # Phase 9
│   ├── BACKUP_RESTORE.md           # Phase 9
│   ├── INCIDENT_RESPONSE.md        # Phase 9
│   └── LAUNCH_GATE.md              # Phase 9
├── messages/                       # next-intl dictionaries
│   ├── en.json                     # Source strings (placeholder/legal marked)
│   ├── ur.json                     # Urdu (RTL) — human verified only
│   ├── ks.json                     # Kashmiri (RTL) — human verified only
│   └── hi.json                     # Hindi — human verified only
├── public/
│   ├── fonts/                      # Self-hosted SIL OFL WOFF2 fonts
│   ├── icons/                      # Neutral app icons
│   ├── manifest.webmanifest        # Neutral app name & theme
│   └── sw.js                       # Public help pages cache ONLY
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 0001_enums_and_helpers.sql
│   │   ├── 0002_core_tables.sql
│   │   ├── 0003_rls_and_grants.sql
│   │   ├── 0004_audit_and_triggers.sql
│   │   ├── 0005_cron_jobs.sql
│   │   └── 0006_views.sql
│   ├── seed.sql                    # Dev-only fake data ([PLACEHOLDER])
│   └── tests/
│       └── rls.test.sql            # pgTAP: every role x every table
├── src/
│   ├── proxy.ts                    # Next.js 16 proxy: locale routing, CSP/headers, no-store on private
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── layout.tsx          # dir="ltr|rtl", neutral metadata, persistent Help + Quick Exit
│   │   │   ├── loading.tsx
│   │   │   ├── error.tsx
│   │   │   ├── not-found.tsx
│   │   │   ├── page.tsx            # /
│   │   │   ├── help-now/page.tsx
│   │   │   ├── services/page.tsx
│   │   │   ├── learn/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── ask/page.tsx        # Anonymous doctor question (type = 'health')
│   │   │   ├── case/
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── status/page.tsx
│   │   │   ├── tools/
│   │   │   │   ├── period/page.tsx
│   │   │   │   ├── pain/page.tsx
│   │   │   │   ├── anaemia/page.tsx
│   │   │   │   └── abuse-check/page.tsx
│   │   │   ├── safety/page.tsx
│   │   │   └── privacy/page.tsx
│   │   ├── staff/
│   │   │   ├── layout.tsx          # Neutral title, no-store, no public SW
│   │   │   ├── login/page.tsx
│   │   │   ├── mfa/page.tsx
│   │   │   ├── cases/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── content/page.tsx
│   │   │   ├── services/page.tsx
│   │   │   ├── users/page.tsx
│   │   │   └── audit/page.tsx
│   │   └── api/
│   │       └── health/route.ts     # Liveness only, zero sensitive info
│   ├── components/
│   │   ├── safety/                 # PersistentHelpBar, QuickExitButton, HelplineList, ServiceHoursNotice
│   │   ├── layout/                 # Header, LocaleSwitcher, SkipLink
│   │   ├── cases/                  # CaseForm, CaseStatusLookup, CaseCodeOnceView
│   │   ├── tools/                  # PeriodTrackerClient, CheckEngineClient, PinLockModal
│   │   ├── staff/                  # Role-gated tables, triage controls, audit viewer
│   │   └── ui/                     # Minimal accessible primitives (no UI kit)
│   ├── config/
│   │   ├── env.ts                  # Zod-validated runtime env (split public vs server-only)
│   │   ├── helplines.ts            # Single typed source: 112, 181, 1098, 1930, 14416
│   │   ├── safety.ts               # Quick exit URL, neutral titles, CSP helpers
│   │   └── clinical-thresholds.ts  # Versioned period rules, marked NOT_CLINICALLY_APPROVED
│   ├── lib/
│   │   ├── crypto/
│   │   │   ├── case-cipher.ts      # server-only: AES-256-GCM + random IV + key_version
│   │   │   ├── hashing.ts          # server-only: HMAC-SHA256 w/ HASH_PEPPER, timingSafeEqual
│   │   │   ├── case-tokens.ts      # server-only: CSPRNG code & secret generation
│   │   │   └── device-vault.ts     # client-only: IndexedDB + Web Crypto PBKDF2/AES-GCM
│   │   ├── rate-limit.ts           # server-only: daily-rotating IP HMAC bucket + DB check
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser publishable client (staff auth & session reads only)
│   │   │   ├── server.ts           # Cookie-bound server client (RLS applies)
│   │   │   ├── admin.ts            # server-only: narrow SUPABASE_SECRET_KEY helpers
│   │   │   └── database.types.ts   # Generated from Supabase CLI
│   │   ├── auth/
│   │   │   └── require-staff.ts    # server-only: verifies active staff_profiles + aal2 + role
│   │   ├── cloudinary.ts           # server-only: signed upload for approved public article images
│   │   ├── period/
│   │   │   ├── engine.ts           # Pure calendar math (YYYY-MM-DD, no Date timezone shifts)
│   │   │   └── types.ts
│   │   ├── checks/                 # Placeholder check definitions & pure evaluator
│   │   └── validation/             # Zod schemas shared by forms & server actions
│   ├── actions/                    # Server Actions (each validates Zod + authz internally)
│   │   ├── cases.ts                # Public submit/status (server-only secret client)
│   │   ├── staff-cases.ts          # Staff triage/assign/reply/escalate (session client, RLS)
│   │   ├── content.ts              # Editor/admin workflow
│   │   ├── services.ts             # Editor/admin directory + verify
│   │   └── staff-users.ts          # Admin invite/deactivate/role
│   └── i18n/
│       ├── routing.ts              # next-intl locales: en, ur, ks, hi
│       └── request.ts
├── scripts/
│   ├── check-translations.ts       # Reports missing ur/ks/hi keys falling back to en
│   └── check-client-secrets.ts     # Verifies secret keys do not appear in .next/static
├── tests/
│   ├── unit/
│   └── e2e/                        # Playwright
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json                   # strict: true
```

---

## 4. Database Schema Design (PostgreSQL / Supabase)

### 4.1 Enums
- `staff_role`: `'counsellor'`, `'doctor'`, `'safeguarding_lead'`, `'editor'`, `'admin'`
- `case_type`: `'safety'`, `'health'`, `'violence'`, `'online_abuse'`, `'marriage'`, `'rights'`, `'other'` (Doctor questions use `'health'`)
- `case_priority`: `'routine'`, `'high'`, `'urgent'` *(column `cases.priority` is `NULL` until a human triages — `OQ-03`)*
- `case_status`: `'new'`, `'open'`, `'awaiting_girl'`, `'referred'`, `'closed'`
- `sender_type`: `'girl'`, `'staff'`, `'system'`
- `referral_status`: `'planned'`, `'made'`, `'acknowledged'`, `'completed'`, `'declined'`, `'cancelled'`
- `role_request_status`: `'pending'`, `'approved'`, `'rejected'`, `'cancelled'`
- `age_band`: `'under_18'`, `'18_to_24'`, `'prefer_not_to_say'` *(optional, nullable, **no automated decisions** — `OQ-18`)*
- `article_state`: `'draft'`, `'in_review'`, `'published'`, `'archived'`
- `locale_code`: `'en'`, `'ur'`, `'ks'`, `'hi'`
- `contact_preference`: `'none'`, `'case_code_only'`, `'safe_phone_window'`

### 4.2 Tables

All tables:
- `ENABLE ROW LEVEL SECURITY` immediately on creation.
- Default deny; explicit `REVOKE ALL ON TABLE ... FROM PUBLIC, anon, authenticated;` followed by minimal `GRANT`s.
- All timestamps are `timestamptz NOT NULL DEFAULT now()`.
- No sensitive free text in `cases`, `case_events`, `audit_log`, `rate_limits`, or logs.

1. **`staff_profiles`**
   - `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT`
   - `role staff_role NOT NULL`
   - `active boolean NOT NULL DEFAULT false`
   - `display_label text NOT NULL` *(internal alias, never real personal contact)*
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - *Indexes:* `(role, active)`

2. **`cases`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `code_hash text NOT NULL UNIQUE` *(HMAC-SHA256 of `XXXXX-XXXXX` keyed with `HASH_PEPPER`)*
   - `secret_hash text NOT NULL` *(HMAC-SHA256 of `XXXX-XXXX-XXXX-XXXX` keyed with `HASH_PEPPER`)*
   - `case_type case_type NOT NULL`
   - `priority case_priority NULL` *(`NULL` until a human triages — `OQ-03`)*
   - `self_reported_urgent boolean NOT NULL DEFAULT false`
   - `age_band age_band NULL` *(optional, **never** drives automated logic — `OQ-18`)*
   - `status case_status NOT NULL DEFAULT 'new'`
   - `assignee_id uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
   - `district text NULL` *(constrained allowlist or nullable text, max 64 chars)*
   - `contact_preference contact_preference NOT NULL DEFAULT 'case_code_only'`
   - `first_staff_reply_at timestamptz NULL`
   - `escalated_at timestamptz NULL`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - `closed_at timestamptz NULL`
   - *Indexes:* `(status, priority, created_at)`, `(assignee_id, status)`, `(case_type, status)`, partial index `WHERE escalated_at IS NULL AND first_staff_reply_at IS NULL AND (priority = 'urgent' OR self_reported_urgent = true)` for `pg_cron`.

3. **`case_messages`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `case_id uuid NOT NULL REFERENCES cases(id) ON DELETE RESTRICT`
   - `sender_type sender_type NOT NULL`
   - `sender_staff_id uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
   - `ciphertext bytea NOT NULL` *(AES-256-GCM ciphertext + auth tag; AAD binds `case_id`, `id` (message_id), and `key_version` — `OQ-14`)*
   - `iv bytea NOT NULL` *(12-byte random IV per message, `CHECK (octet_length(iv) = 12)`)*
   - `key_version integer NOT NULL CHECK (key_version >= 1)`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - *Check constraint:* `(sender_type = 'staff' AND sender_staff_id IS NOT NULL) OR (sender_type <> 'staff' AND sender_staff_id IS NULL)`
   - *Indexes:* `(case_id, created_at ASC)`

4. **`case_events`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `case_id uuid NOT NULL REFERENCES cases(id) ON DELETE RESTRICT`
   - `actor_staff_id uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
   - `event_type text NOT NULL CHECK (event_type IN ('created','triaged','assigned','status_changed','escalated','replied','referral'))`
   - `from_value text NULL` *(short enum/state token only — never message text)*
   - `to_value text NULL`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - *Indexes:* `(case_id, created_at DESC)`, unique partial index on `(case_id, event_type)` for `event_type = 'escalated'` *(makes `pg_cron` escalation idempotent!)*.

5. **`services`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `name text NOT NULL`
   - `district text NOT NULL`
   - `need_category text NOT NULL` *(e.g. `clinic`, `women_doctor`, `one_stop_centre`, `cwc`, `legal_aid`, `police`, `mental_health`)*
   - `phone text NULL`
   - `address_public text NULL`
   - `is_active boolean NOT NULL DEFAULT true`
   - `verified_at timestamptz NULL`
   - `verified_by uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - *View `services_public` / `services_with_staleness`:* computes `needs_reverification = (verified_at IS NULL OR verified_at < now() - interval '90 days')`.
   - *Indexes:* `(district, need_category) WHERE is_active = true`, `(verified_at)`.

6. **`articles`** & **`article_versions`**
   - `articles`:
     - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
     - `slug text NOT NULL UNIQUE`
     - `category text NOT NULL`
     - `published_version_id uuid NULL` *(FK added via ALTER after `article_versions`)*
     - `created_at timestamptz NOT NULL DEFAULT now()`
     - `updated_at timestamptz NOT NULL DEFAULT now()`
   - `article_versions`:
     - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
     - `article_id uuid NOT NULL REFERENCES articles(id) ON DELETE RESTRICT`
     - `locale locale_code NOT NULL`
     - `title text NOT NULL`
     - `summary text NOT NULL`
     - `body_md text NOT NULL`
     - `image_public_id text NULL` *(Cloudinary public ID for approved public image only)*
     - `state article_state NOT NULL DEFAULT 'draft'`
     - `author_id uuid NOT NULL REFERENCES staff_profiles(user_id) ON DELETE RESTRICT`
     - `reviewer_id uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
     - `reviewed_at timestamptz NULL`
     - `next_review_due_at timestamptz NULL`
     - `published_at timestamptz NULL`
     - `created_at timestamptz NOT NULL DEFAULT now()`
   - *Check constraint:* `state <> 'published' OR (reviewer_id IS NOT NULL AND reviewed_at IS NOT NULL)`
   - *Indexes:* `(article_id, locale, state)`, `(next_review_due_at) WHERE state = 'published'`.

7. **`rate_limits`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `key_hash text NOT NULL` *(HMAC-SHA256 of `bucket_name + ':' + utc_day + ':' + client_ip`)*
   - `window_start timestamptz NOT NULL`
   - `request_count integer NOT NULL DEFAULT 1 CHECK (request_count >= 1)`
   - `expires_at timestamptz NOT NULL`
   - *Unique constraint:* `(key_hash, window_start)`
   - *Indexes:* `(expires_at)` for `pg_cron` cleanup.

8. **`audit_log`** *(append-only)*
   - `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `actor_id uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
   - `actor_role staff_role NULL`
   - `action text NOT NULL` *(e.g. `'case.read'`, `'case.reply'`, `'case.assign'`, `'case.escalate'`, `'staff.invite'`, `'service.verify'`, `'article.publish'`)*
   - `target_table text NOT NULL`
   - `target_id text NULL` *(UUID/ID only, never case content or girl text)*
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - *Append-only protection:* No `UPDATE`/`DELETE` `GRANT`s for any role, plus a `BEFORE UPDATE OR DELETE` trigger raising an exception.

9. **`settings`**
   - `key text PRIMARY KEY` *(e.g. `'service_hours'`, `'reply_targets_minutes'`, `'escalation_minutes'`)*
   - `value jsonb NOT NULL`
   - `updated_by uuid NULL REFERENCES staff_profiles(user_id) ON DELETE SET NULL`
   - `updated_at timestamptz NOT NULL DEFAULT now()`

10. **`case_referrals`** *(approved in `OQ-08`)*
    - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
    - `case_id uuid NOT NULL REFERENCES cases(id) ON DELETE RESTRICT`
    - `service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT`
    - `status referral_status NOT NULL DEFAULT 'planned'`
    - `created_by uuid NOT NULL REFERENCES staff_profiles(user_id) ON DELETE RESTRICT`
    - `created_at timestamptz NOT NULL DEFAULT now()`
    - `updated_at timestamptz NOT NULL DEFAULT now()`
    - *No free-text case content column.*
    - *Indexes:* `(case_id, created_at DESC)`, `(service_id, status)`.

11. **`role_change_requests`** *(two-person approval for `OQ-19`)*
    - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
    - `target_user_id uuid NOT NULL REFERENCES staff_profiles(user_id) ON DELETE RESTRICT`
    - `requested_role staff_role NOT NULL`
    - `requested_by uuid NOT NULL REFERENCES staff_profiles(user_id) ON DELETE RESTRICT`
    - `approved_by uuid NULL REFERENCES staff_profiles(user_id) ON DELETE RESTRICT`
    - `status role_request_status NOT NULL DEFAULT 'pending'`
    - `created_at timestamptz NOT NULL DEFAULT now()`
    - `decided_at timestamptz NULL`
    - *Check constraints:*
      - `requested_by <> target_user_id` *(no one can request a role change for themselves)*
      - `approved_by IS NULL OR (approved_by <> requested_by AND approved_by <> target_user_id)` *(second-person approval; target cannot self-approve)*
      - `status <> 'approved' OR (approved_by IS NOT NULL AND decided_at IS NOT NULL)`
    - *Enforced by DB trigger on `staff_profiles`:*
      - Blocks direct `UPDATE` of `role` when `target_user_id = auth.uid()` (no self-role-change).
      - Granting `safeguarding_lead`, `counsellor`, or `doctor` requires an approved `role_change_requests` row approved by an existing active `safeguarding_lead` (`aal2`). The very first `safeguarding_lead` is bootstrapped once manually in SQL (documented in Phase 9).
      - Every role change writes an immutable row to `audit_log` via trigger.
      - Setting `active = false` revokes access immediately in RLS (every policy checks `active = true`) and triggers server-side Supabase Auth session revocation / ban so open sessions cannot continue.

### 4.3 Helper `security definer` Functions
All set `SET search_path = ''`, revoke `EXECUTE` from `PUBLIC`, and grant only where required:
- `private.current_staff_role()` → returns `staff_role` if `auth.uid()` matches an `active = true` row in `staff_profiles` AND `(auth.jwt() ->> 'aal') = 'aal2'`; otherwise `NULL`.
- `private.is_active_staff_aal2()` → boolean helper.
- `private.audit_immutable()` → trigger function blocking `UPDATE`/`DELETE` on `audit_log`.
- `private.enforce_staff_role_change()` → trigger enforcing `OQ-19` (no self-role-change, two-person `safeguarding_lead` approval for sensitive roles, automatic `audit_log` insert).

### 4.4 Row-Level Security (RLS) Matrix

Every staff rule requires `active = true` AND JWT claim `aal = 'aal2'`. Roles are read strictly from `public.staff_profiles`, never `user_metadata`.

| Table | `anon` | `counsellor` | `doctor` | `safeguarding_lead` | `editor` | `admin` |
| --- | --- | --- | --- | --- | --- | --- |
| `staff_profiles` | NONE | SELECT own | SELECT own | SELECT own + active staff list (id/role/label) | SELECT own | SELECT/INSERT/UPDATE *(role changes constrained by `OQ-19` trigger)* |
| `role_change_requests` | NONE | NONE | NONE | SELECT/UPDATE (approve/reject non-self requests) | NONE | SELECT/INSERT (request only; cannot self-approve) |
| `cases` | NONE | SELECT/UPDATE assigned (`assignee_id = uid`) | SELECT/UPDATE assigned (`assignee_id = uid AND case_type = 'health'`) | SELECT/UPDATE **all** | **NONE** | **NONE** |
| `case_messages` | NONE | SELECT/INSERT on assigned cases | SELECT/INSERT on assigned `health` cases | SELECT/INSERT on **all** | **NONE** | **NONE** |
| `case_events` | NONE | SELECT/INSERT on assigned cases | SELECT/INSERT on assigned `health` cases | SELECT/INSERT on **all** | **NONE** | **NONE** |
| `case_referrals` | NONE | SELECT/INSERT/UPDATE on assigned cases | SELECT/INSERT/UPDATE on assigned `health` cases | SELECT/INSERT/UPDATE on **all** | **NONE** | **NONE** |
| `services` | SELECT active & verified | SELECT active | SELECT active | SELECT active | SELECT/INSERT/UPDATE | SELECT/INSERT/UPDATE |
| `articles` / `article_versions` | SELECT `published` only | SELECT `published` | SELECT `published` (or assigned review) | SELECT `published` | SELECT/INSERT/UPDATE | SELECT/INSERT/UPDATE |
| `rate_limits` | NONE | NONE | NONE | NONE | NONE | NONE (server secret key only) |
| `audit_log` | NONE | NONE | NONE | SELECT | NONE | SELECT |
| `settings` | SELECT public keys only (`service_hours`, `reply_targets_minutes`) | SELECT | SELECT | SELECT | SELECT | SELECT/UPDATE |

*Anonymous submissions (`cases`, `case_messages`, `case_events`) and anonymous status lookups run strictly in server-side code using narrow `server-only` functions backed by `SUPABASE_SECRET_KEY` after Zod validation and rate limiting.*

### 4.5 `pg_cron` Jobs
1. **`escalate_unanswered_urgent_cases`** (every 5 minutes):
   - Finds cases where `(priority = 'urgent' OR self_reported_urgent = true) AND first_staff_reply_at IS NULL AND status IN ('new','open') AND escalated_at IS NULL` and age exceeds configured `escalation_minutes` (only during active service hours, or always — confirm in OQ-07).
   - Uses `INSERT INTO case_events ... ON CONFLICT DO NOTHING` (backed by unique partial index) + sets `cases.escalated_at = now()` + writes `audit_log` entry (`actor_id = NULL`, `action = 'case.escalate'`). Idempotent.
2. **`purge_expired_rate_limits`** (hourly):
   - Deletes rows from `rate_limits WHERE expires_at < now()`.

---

## 5. Threat Model

### 5.1 Actors & Assets
- **Actors:** Controlling/abusive family member with physical access to a shared phone; online blackmailer/predator; opportunistic internet attacker (brute force, scraping, XSS); malicious/compromised staff account (horizontal/vertical privilege escalation); curious admin/editor; inadvertent data leak via logs/caches/third-party scripts.
- **Assets:** Girl's identity & device-use privacy; case messages & health questions; case code/secret; period tracker data; staff credentials & MFA; `SUPABASE_SECRET_KEY`, `CASE_ENCRYPTION_KEY`, `HASH_PEPPER`, `CLOUDINARY_API_SECRET`.

### 5.2 Key Threats & Mitigations

| Threat | Mitigation |
| --- | --- |
| **Shoulder-surfing / phone seizure** | Persistent Quick Exit (`location.replace()`), neutral titles/URLs/icons, no sensitive data in `localStorage`/URLs/notifications, plain warning that Quick Exit doesn't wipe full history, no-save mode & one-tap delete for period tracker. |
| **Shared browser cache reveals case/staff pages** | `Cache-Control: no-store` on `/case/*` and `/staff/*`; Service Worker explicitly excludes private/staff/API routes and caches only public help pages. |
| **Network/tracker fingerprinting** | Zero third-party scripts, fonts, analytics, or trackers; self-hosted fonts; strict CSP; `Referrer-Policy: no-referrer`. |
| **Database breach or ciphertext swapping** | AES-256-GCM encryption at rest with random 12-byte IV, `key_version`, and **AAD binding `case_id` + `message_id` + `key_version`** (`OQ-14`); key lives only in server env with verified offline backup. Only HMAC-SHA256 hashes of case code/secret stored. |
| **Brute-force of case codes or staff login** | 10-char code (`XXXXX-XXXXX`, 50 bits) & 16-char secret (`XXXX-XXXX-XXXX-XXXX`, 80 bits) generated with CSPRNG; submitted strictly via `POST` body, never URL/browser storage (`OQ-04`, `OQ-05`); identical generic error (`timingSafeEqual`); generous DB-backed rate limits using daily-rotating HMAC of Vercel-set IP header only (never rate-limit help pages, `OQ-15`). |
| **Admin or editor snooping / self-promotion** | Explicit RLS denial for `admin` and `editor` on `cases`, `case_messages`, `case_events`, `case_referrals`; DB trigger blocks self-role-change; granting `safeguarding_lead`/`counsellor`/`doctor` requires second-person approval from an existing `safeguarding_lead` via `role_change_requests`; disabling staff immediately revokes RLS access and open sessions (`OQ-19`). |
| **Unapproved legal copy live in production** | While legal wording remains a placeholder, `/ask` and `/case/new` stay disabled in production (automated test required, `OQ-12`). |
| **Abuse-check answers discovered on device** | Abuse-check answers are **never stored**, even encrypted (`OQ-11`). Pain diary may use the encrypted local-only vault like period data. |
| **Compromised staff password** | MFA level `aal2` enforced inside PostgreSQL RLS policies (`auth.jwt() ->> 'aal' = 'aal2'`), not just UI or `proxy.ts`. Public signup disabled; admin invites only. |
| **Server-side secret leak to client bundle** | `import 'server-only'` in `admin.ts`, `case-cipher.ts`, `hashing.ts`, `cloudinary.ts`; automated CI check scanning `.next/static` for secret names/prefixes. |
| **Privilege escalation via `user_metadata`** | Roles live exclusively in `staff_profiles` table, read via `security definer` helper with empty `search_path`. |
| **Tampering with audit logs** | Append-only `audit_log` (no `UPDATE`/`DELETE` grants + DB trigger rejecting mutations); no case message text recorded. |
| **Period tracker data exfiltrated** | Strictly client-side IndexedDB encrypted via Web Crypto (PBKDF2 from 6+ digit PIN); zero network calls carry tracker data (enforced by Playwright test); honest warning about short PIN limits. |
| **Unanswered urgent case silently dropped** | Outside service hours, form states nobody is reading now and shows helplines first; during hours, idempotent `pg_cron` job escalates to `safeguarding_lead` and logs event. |
| **Unverified/stale directory or bad clinical info** | 90-day staleness flag on `services`; mandatory reviewer + review date constraint to publish `article_versions`; clinical thresholds versioned and marked `NOT_CLINICALLY_APPROVED` until doctor sign-off. |
| **Security header bypass / clickjacking** | Strict CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `frame-ancestors 'none'` set in `proxy.ts` / `next.config.ts`. |
