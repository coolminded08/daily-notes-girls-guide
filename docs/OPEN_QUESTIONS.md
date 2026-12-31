# Open Questions

All unanswered requirements, legal decisions, clinical thresholds, and operational choices are tracked here before Phase 1 coding begins. Nothing in this file is assumed silently.

> **Status:** Decisions for `OQ-01` through `OQ-19` are recorded in [DECISIONS.md](file:///d:/Girls-Guide/docs/DECISIONS.md), which overrides any recommendation below where they differ.

## How to use this file
Each question lists **Why it matters**, **Options**, and a **Recommendation**. Owners should reply with the chosen option (or a custom decision) so it can be locked before the dependent phase starts.

---

## OQ-01: SRS File Location & Canonical Name
- **Why it matters:** The build prompt references `docs/SRS.md`, while the workspace currently contains `SRS Girls’ Safety, Health and Rights Platform.md` at the repo root.
- **Options:**
  1. Move/rename it to `docs/SRS.md` in Phase 1.
  2. Keep it at the root and add a pointer in `docs/SRS.md`.
- **Recommendation:** Option 1 (`docs/SRS.md`), keeping the exact contents intact.
- **Blocks:** Phase 1 (documentation hygiene only).

## OQ-02: Evaluate Primero vs. Custom Supabase Case Management
- **Why it matters:** SRS §13.2 recommends evaluating Primero before building custom case management, while the build prompt specifies a custom PostgreSQL/Supabase schema for Release 1.
- **Options:**
  1. Proceed with the custom minimal Supabase schema for R1 pilot (fake data in dev, launch-gated for real data).
  2. Pause R1 case features until Primero is evaluated and hosted.
- **Recommendation:** Option 1 for the R1 prototype/pilot architecture, with an explicit check during the launch gate (Section 12) on whether an owning NGO wants to migrate to Primero.
- **Blocks:** Phase 2 & 4 (confirmation).

## OQ-03: Initial Case Priority & Triage Queue
- **Why it matters:** SRS FR-12 says triage (`urgent`, `high`, `routine`) is decided by a trained person. The prompt requires `pg_cron` to escalate unanswered `urgent` cases. We also need to know who sees newly submitted unassigned cases before a safeguarding lead assigns them.
- **Options:**
  1. New cases start as `priority = 'untriaged'` (or `'urgent'` if the submitter checks a self-reported "I am in immediate danger" box, while clearly showing 112/181/1098 first). Only `safeguarding_lead` sees unassigned cases and assigns them to `counsellor` or `doctor`.
  2. Duty counsellor rotation auto-assigns unassigned cases; `safeguarding_lead` sees all.
- **Recommendation:** Option 1. Add `'untriaged'` (or a `self_reported_urgent boolean` flag alongside human-set `priority`). This preserves human triage while letting `pg_cron` escalate unacknowledged `urgent` or `self_reported_urgent` cases.
- **Blocks:** Phase 2 (schema enum & RLS), Phase 4 (submission flow), Phase 5 (escalation).

## OQ-04: Two-Way Case Follow-up vs. Read-Only Status Check
- **Why it matters:** The prompt states "submit and check a case, staff MFA and reply" and `case_messages` has `sender_type`. Should the girl be able to send follow-up messages using her case code + secret phrase?
- **Options:**
  1. Allow encrypted follow-up messages from the girl on `/case/status` (rate-limited, authenticated by code + secret phrase).
  2. Read-only status + staff replies on `/case/status` (if she needs to add info, she submits a new case).
- **Recommendation:** Option 1 (subject to strict rate limiting and no file uploads), because a girl may need to safely clarify contact timing or answer a doctor's follow-up question without opening a duplicate case.
- **Blocks:** Phase 4.

## OQ-05: Case Code & Secret Phrase Format
- **Why it matters:** High entropy prevents brute force, while usability matters on small phones when a girl has to copy/memorise a code safely.
- **Options:**
  1. Code: 10 chars Crockford Base32 (`XXXXX-XXXXX`, ~50 bits, ambiguous chars excluded). Secret: 16 chars Crockford Base32 (`XXXX-XXXX-XXXX-XXXX`, ~80 bits) or 6 diceware words.
  2. Code: 12 hex/alphanumeric chars. Secret: 6-word English passphrase (harder for non-English speakers).
- **Recommendation:** Option 1 with **neutral Crockford Base32** (language-independent, no English words that reveal context, easy to write down or copy). Store only HMAC-SHA256 hashes keyed with `HASH_PEPPER`.
- **Decision:** Approved (corrected to `XXXXX-XXXXX`, 10 chars / 50 bits; secret `XXXX-XXXX-XXXX-XXXX`, 16 chars / 80 bits; CSPRNG). See [DECISIONS.md](file:///d:/Girls-Guide/docs/DECISIONS.md).
- **Blocks:** Phase 4.

## OQ-06: Escalation Notification Mechanism
- **Why it matters:** `pg_cron` can detect unanswered urgent cases and write an escalation event into `case_events` / flag the case in the staff console, but free tiers have no built-in SMS/phone/email alerting service.
- **Options:**
  1. In-database escalation only for R1 dev/demo (`case_events` row + persistent banner in `/staff/cases` for `safeguarding_lead`), plus a documented hook point for production alerts.
  2. Integrate an external email/SMS provider now (requires approval + paid/external service).
- **Recommendation:** Option 1 until a registered organisation selects an approved India-region alerting provider. Never put case text in any alert notification.
- **Blocks:** Phase 5.

## OQ-07: Exact Service Hours, Timezone & Reply Targets
- **Why it matters:** Outside service hours, forms must state nobody is reading now and display helplines. Reply targets must not be promised unless configured.
- **Options:**
  1. Store configurable service hours (days, open/close time, `Asia/Kolkata`, holiday dates) and target minutes (`urgent`, `high`, `routine`) in the `settings` table. Default to placeholder/closed (`enabled: false`) in dev so the UI never fakes live coverage.
  2. Hardcode SRS proposed targets (15m / 4h / 2 working days) and 9–5 Mon–Sat hours.
- **Recommendation:** Option 1. Default seed values clearly marked `[PLACEHOLDER]` and unconfigured until real staff confirm coverage.
- **Blocks:** Phase 2 (settings schema), Phase 4 & 5 (UI copy & `pg_cron` window).

## OQ-08: Case Referral Tracking (SRS FR-16)
- **Why it matters:** SRS FR-16 (Priority M) asks for referral tracking to One Stop Centre, police, CWC, legal aid, or clinic with status. It is not explicitly listed as a separate table in Section 6 of the build prompt.
- **Options:**
  1. Track referrals as structured `case_events` entries (`event_type = 'referral'`, metadata containing service ID and status, no sensitive free text).
  2. Add a dedicated `case_referrals` table linked to `cases` and `services`.
- **Recommendation:** Option 2 (clean FK to `services`, clear status enum, same strict RLS as `cases`). Ask owner to confirm before Phase 2.
- **Blocks:** Phase 2.

## OQ-09: Neutral Quick Exit URL & App Branding
- **Why it matters:** Quick exit uses `location.replace()` to a neutral site. Page titles, app manifest name, favicon, and URLs on private screens must be neutral.
- **Options:**
  1. Neutral site: configurable env/config constant (placeholder default e.g. `https://www.google.com` or a regional weather/news page). Neutral app name: e.g. `"Daily Notes"` or `"Study Helper"` (must not reveal safety/health/women focus).
  2. User selects preferred neutral site locally.
- **Recommendation:** Option 1 for a single, fast, deterministic redirect with zero localStorage dependency. Confirm the exact neutral URL and app name with local listening sessions (SRS §12).
- **Blocks:** Phase 3.

## OQ-10: Clinical Threshold for "Often" in Period Tracker
- **Why it matters:** Prompt §8 explicitly flags: "How many unusual cycles count as 'often' is an open question for the doctor."
- **Options:**
  1. Temporary placeholder rule: flag if **2 or more of the last 6 recorded cycles** (or 2 consecutive cycles) are `< 21` or `> 45` days.
  2. Flag only on 3+ unusual cycles.
- **Recommendation:** Option 1 as a **clearly marked `NOT_CLINICALLY_APPROVED`** constant in the versioned thresholds file, awaiting OB/GYN sign-off before launch.
- **Blocks:** Phase 7 (doctor sign-off required before launch, not dev).

## OQ-11: Content for Pain Diary, Anaemia Check, and "Is This Abuse?" Check
- **Why it matters:** Prompt §8 requires placeholder questions/results until qualified doctors and safeguarding experts supply them.
- **Options:**
  1. Build the generic schema-driven check engine, UI, local-only encrypted storage (optional), and emergency escalation links (`112`, `181`, `1098`, `14416`), populated only with `[PLACEHOLDER]` items marked **not clinically/expert approved**.
- **Recommendation:** Option 1. Confirm who will supply and sign off the final question banks.
- **Blocks:** Launch gate (not Phase 7 engine dev).

## OQ-12: Mandatory Reporting (POCSO) & DPDP Legal Wording
- **Why it matters:** Before any case form, the app must explain who reads it and when the law (POCSO Act, 2012) requires reporting sexual offences against a child. DPDP Act 2023 / Rules 2025 also govern children's data.
- **Options:**
  1. Display clearly marked `[PLACEHOLDER — LEGAL APPROVAL REQUIRED]` text in English (with fallback warnings in other locales) before `/case/new` and `/ask`.
- **Recommendation:** Option 1 for development; real legal wording from an Indian child-rights lawyer is a hard blocker for the launch gate.
- **Blocks:** Launch gate (not Phase 4 dev).

## OQ-13: Data Retention & Deletion Periods
- **Why it matters:** SRS §7 requires a written deletion period for each data type.
- **Options:**
  - `rate_limits`: delete automatically after expiry (e.g., 24 hours).
  - Closed `cases` & `case_messages`: legal review required (statutory child-protection retention vs. minimisation).
  - `audit_log`: append-only; retention period set by legal counsel.
- **Recommendation:** Implement automated cleanup of expired `rate_limits` immediately in Phase 2 (`pg_cron`), and defer automated deletion of `cases` / `audit_log` until legal counsel sets written retention periods.
- **Blocks:** Phase 2 (for `cases`/`audit_log` auto-purge only).

## OQ-14: Encryption Key Rotation Format (`CASE_ENCRYPTION_KEY`)
- **Why it matters:** Prompt §7 lists `CASE_ENCRYPTION_KEY` (singular) as an env var while also requiring a `key_version` column on `case_messages` and a rotation procedure.
- **Options:**
  1. Keep `CASE_ENCRYPTION_KEY` as the active key (version `v1`), plus optional `CASE_ENCRYPTION_KEY_PREV` (or `CASE_ENCRYPTION_KEY_V1`, etc.) documented for zero-downtime decryption during rotation.
  2. Store a JSON map inside `CASE_ENCRYPTION_KEY` (e.g. `{"1":"base64..."}`).
- **Recommendation:** Option 1 (`CASE_ENCRYPTION_KEY` as base64-encoded 32-byte key for active writes, plus optional `CASE_ENCRYPTION_KEY_VERSION` defaulting to `1`, and `CASE_ENCRYPTION_PREVIOUS_KEYS` optional JSON map for reading older versions during rotation). Keeps `.env.example` simple and compliant with Section 7.
- **Blocks:** Phase 1 (env schema) & Phase 4 (crypto module).

## OQ-15: Rate-Limit IP Hash Rotation Interval
- **Why it matters:** Prompt §7 requires "a keyed, rotating hash of the IP, then delete it. Never store raw IPs."
- **Options:**
  1. Rotate daily by including the current UTC date (`YYYY-MM-DD`) in the HMAC message alongside `HASH_PEPPER`, and delete rows after `expires_at` via `pg_cron`.
  2. Rotate hourly (less effective against slow multi-hour brute force across hour boundary).
- **Recommendation:** Option 1 (daily bucket for HMAC key derivation, sliding/fixed window expiry of 15 min – 24 h per endpoint, purged daily by `pg_cron`).
- **Blocks:** Phase 4.

## OQ-16: Human Translations & Self-Hosted Fonts
- **Why it matters:** Locales are `en`, `ur`, `ks`, `hi`. No machine translation of safety, medical, or legal text is allowed. No third-party font CDNs (e.g., Google Fonts) are allowed.
- **Options:**
  1. Bundle self-hosted open-source fonts (SIL OFL) locally under `public/fonts/` (subsetted WOFF2 for Latin, Devanagari, and Arabic/Nastaliq). Keep `en` as base placeholder and list all missing `ur`, `ks`, `hi` keys in an automated missing-translation report.
- **Recommendation:** Option 1. Confirm which human translators will supply verified `ur`, `ks`, and `hi` copy (note: Kashmiri Perso-Arabic script nuances require native reviewer verification).
- **Blocks:** Phase 3 (fonts selected) & Launch gate (human translations).

## OQ-17: Hosting & Free-Tier Migration Trigger
- **Why it matters:** Vercel Hobby forbids commercial/organisational use in some contexts and Supabase Free pauses after 7 days of inactivity with no automatic backups.
- **Options:**
  1. Use Supabase Free + Vercel Hobby strictly for Phase 1–9 development/demo with **fake data only**.
  2. Upgrade before any pilot with real girls (Launch Gate Section 12).
- **Recommendation:** Option 1 for development, Option 2 mandatory before launch. Documented in `docs/LIMITS.md`.
- **Blocks:** Launch gate only.

## OQ-18: Age and Consent for Anonymous Cases (**Launch Blocker**)
- **Why it matters:** Under-18s will submit cases without accounts. DPDP Act 2023 / Rules 2025 govern children's data, while a parent may be the source of harm. We must not invent a legal consent flow.
- **Decision:** Add an optional `age_band` field on `cases`, make **no** automated decision based on it, do not invent a consent flow, and obtain formal legal advice on consent, exemptions, and mandatory reporting before launch. See [DECISIONS.md](file:///d:/Girls-Guide/docs/DECISIONS.md).
- **Blocks:** Launch gate (optional nullable field included in Phase 2 schema).

## OQ-19: Staff Privilege Escalation Prevention
- **Why it matters:** An `admin` who can invite users and assign roles could grant themselves `safeguarding_lead`, `counsellor`, or `doctor` to read cases.
- **Decision:** Enforced at the database and server layer:
  1. No staff member can change their own role.
  2. Granting `safeguarding_lead`, `counsellor`, or `doctor` requires approval from a second person who is an existing active `safeguarding_lead` (`aal2`). The very first `safeguarding_lead` is bootstrapped once by a documented manual step.
  3. Every role change is written to append-only `audit_log`.
  4. Disabling a staff member (`active = false`) ends their access immediately, including open sessions (enforced in RLS and server-side session revocation).
  5. pgTAP tests prove each rule.
- **Blocks:** Phase 2 (schema, RLS, triggers, pgTAP) & Phase 5 (UI/actions).
