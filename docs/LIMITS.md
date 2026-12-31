# Platform & Free-Tier Limits

This document records the real operational and policy limits of the development stack. Free tiers are for **development and demos with fake data only**. Real girls’ data requires passing the full Launch Gate.

> **Status:** Re-verify pricing, region availability, and terms of service directly on vendor sites before deployment.

## 1. Supabase (Free Tier)

| Constraint | Limit | Impact |
| --- | --- | --- |
| Database size | 500 MB | Sufficient for fake dev data and small text-only pilots; monitor growth on `audit_log` and `case_events`. |
| File storage | 1 GB | Not used for girl uploads (disabled in R1). Public article images use Cloudinary. |
| Inactivity pause | Pauses after 7 days of inactivity | **Unacceptable for a safety service.** A girl checking a case or staff logging in could hit a paused DB. |
| Automatic backups | None | **Unacceptable for real cases.** Loss of DB means loss of active safeguarding records. |
| Region | Mumbai (`ap-south-1`) | Must be selected at project creation; cannot be changed later without migrating. |
| `pg_cron` | Available on Postgres, subject to project remaining active | Escalation jobs will NOT run while a free project is paused. |

### No workaround policy
Do **not** add keep-alive pings to bypass inactivity pausing in production. Production requires a paid or dedicated hosted PostgreSQL plan with continuous availability, PITR/daily encrypted backups, and tested restores.

## 2. Vercel (Hobby Tier)

| Constraint | Limit | Impact |
| --- | --- | --- |
| Permitted use | Personal, non-commercial use only | A registered NGO or public service requires an appropriate commercial/non-profit plan or self-hosting. |
| Function region | Set to Mumbai (`bom1`) | Verify in project settings / `vercel.json`. |
| Preview deployments | Separate env vars required | Preview deployments **must never** point to production Supabase or use production keys. |

## 3. Cloudinary (Free Tier)

| Constraint | Limit | Impact |
| --- | --- | --- |
| Permitted content | **Approved public article images only** | Never upload images or files from a girl or any staff case attachment. |
| Delivery | Loaded from `res.cloudinary.com` | Allowed in CSP `img-src` **only** on public article/library routes if scoped, or strictly controlled. No third-party Cloudinary JS SDK/widget in the browser. |
| Uploads | Signed server-side requests only | API secret stays strictly in server env (`CLOUDINARY_API_SECRET`). |

## 4. Client-Side & Device Limits

| Constraint | Limit | Impact |
| --- | --- | --- |
| Shared / low-cost Android phones | Limited RAM & storage; 3G speeds | Target first load < 500 KB on public pages; Server Components by default; self-hosted subsetted fonts. |
| Browser storage eviction | Browsers may clear IndexedDB under storage pressure | Period tracker warns users that clearing browser data or forgetting the 6+ digit PIN permanently erases data. |
| Quick Exit | `location.replace()` only replaces the current history entry | Cannot wipe full browser history, DNS logs, router logs, or screenshots. UI must say this plainly. |
| Service Worker caching | Public help pages only | Never cache `/case/*`, `/staff/*`, or API responses. Always return `Cache-Control: no-store` on private routes. |

## 5. Security & Operational Limits (Release 1)

- **No recovery for lost case codes or secrets:** Only keyed hashes are stored.
- **No external alerting on free stack:** `pg_cron` logs escalations in the database and highlights them in the staff console; SMS/email/push alerting requires an approved provider.
- **No real-time chat or IVR in R1:** Urgent emergencies must always direct users to `tel:112`, `181`, `1098`, `1930`, and `14416`.
