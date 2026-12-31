# Decisions on OPEN_QUESTIONS.md

Recorded on 31 December 2026. These decisions override the recommendations in [OPEN_QUESTIONS.md](file:///d:/Girls-Guide/docs/OPEN_QUESTIONS.md) where they differ. **Fake data only until the launch gate is passed.**

| ID | Decision | Changes and conditions |
| --- | --- | --- |
| OQ-01 | Option 1 | Move to `docs/SRS.md` in Phase 1, contents unchanged. |
| OQ-02 | Option 1 | Build the minimal custom schema. Decide on Primero before any real data. |
| OQ-03 | Option 1 | `priority` is `NULL` until a human triages. Add `self_reported_urgent boolean`. Escalate both kinds. At least two people must hold `safeguarding_lead`. |
| OQ-04 | Option 1 | Text only, length-limited, rate-limited. Code and secret go in a `POST` body, never a URL. Do not persist them in the browser. |
| OQ-05 | Option 1, corrected | `XXXX-XXXXX` is 9 characters. Use `XXXXX-XXXXX` for the code (10 chars, 50 bits) and `XXXX-XXXX-XXXX-XXXX` for the secret (16 chars, 80 bits). Use a cryptographic random generator. |
| OQ-06 | Option 1 | For development only. A console banner does not reach anyone who is not looking, so out-of-band alerting is a **launch blocker**. |
| OQ-07 | Option 1 | Default `enabled: false`. Use `Asia/Kolkata`. No reply time shown unless configured. |
| OQ-08 | Option 2 | Add `case_referrals` with RLS matching `cases`, plus pgTAP tests. |
| OQ-09 | Option 1 | Name **“Daily Notes”**, exit to `https://www.google.com`, both in config. The domain, icon and manifest must also be neutral. |
| OQ-10 | Option 1 | 2 or more of the last 6 cycles. Drop the separate “2 consecutive” rule, which it already covers. Mark `NOT_CLINICALLY_APPROVED`. |
| OQ-11 | Option 1, narrowed | **Never store abuse-check answers**, even encrypted. Pain diary may be stored like period data. |
| OQ-12 | Option 1 | In production, `/ask` and `/case/new` must stay disabled while legal placeholders remain. Test this. |
| OQ-13 | As recommended | Purge expired rate limits now. Written retention periods for cases and audit logs are a **launch blocker**. |
| OQ-14 | Option 1 | Also bind `case_id`, `message_id` and `key_version` as AES-256-GCM Additional Authenticated Data (AAD). Keep an offline key backup, because a lost key means unreadable cases. |
| OQ-15 | Option 1 | Girls may share one network or phone, so set generous limits and never rate-limit help pages. Read the IP only from the header Vercel sets (`x-vercel-forwarded-for` / verify exact Vercel header in docs). |
| OQ-16 | Option 1 | Nastaliq fonts are large. Load each script’s font only for its locale, keep within 500 KB, and fall back to system fonts if needed. |
| OQ-17 | Both options | Free tiers for development, paid or suitable hosting before any real girl uses it. |
| OQ-18 | New gap — **launch blocker** | Age and consent for anonymous cases: add an optional `age_band` field on `cases`, make no automated decision based on it, do not invent a consent flow, and get legal advice on consent, exemptions and mandatory reporting. |
| OQ-19 | New gap — mandatory control | Staff privilege escalation: no one can change their own role; granting `safeguarding_lead`, `counsellor` or `doctor` requires approval from a second person (an existing `safeguarding_lead`); the first lead is bootstrapped once manually; every role change is written to append-only `audit_log`; disabling a staff member ends access immediately including open sessions; pgTAP tests prove each rule. |

## Consolidated Launch Blockers Added by These Decisions
- **OQ-02:** Confirm custom schema vs. Primero before any real data.
- **OQ-03:** At least two vetted humans hold `safeguarding_lead`.
- **OQ-06:** Out-of-band alerting for unanswered urgent cases.
- **OQ-12:** Legal-approved POCSO / mandatory reporting wording (`/ask` and `/case/new` must remain disabled in production while placeholders remain).
- **OQ-13:** Written retention periods for `cases` and `audit_log`.
- **OQ-14:** Verified offline backup of `CASE_ENCRYPTION_KEY` (and previous versions).
- **OQ-17:** Paid or otherwise suitable hosting (no inactivity pause, automated backups).
- **OQ-18:** Legal advice on under-18 anonymous case consent, DPDP exemptions, and mandatory reporting.
