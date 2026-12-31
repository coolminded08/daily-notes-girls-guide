# SRS: Girls’ Safety, Health and Rights Platform

Draft v0.1 · 31 December 2026 · For discussion before design and coding

## 1. Purpose and principles

One place where a girl, in a village or a city, can understand what is happening to her, reach a trusted human and get help. A website full of information is not enough. The platform succeeds only if someone responds.

Assumptions to confirm: users are aged 10 to 24; the pilot is in Budgam and Srinagar; languages are Kashmiri, Urdu, Hindi and English.

These principles override any feature:

1. **Do no harm.** A girl may be watched. Using the platform must never put her in more danger.
2. **Collect the least.** What we do not store cannot be leaked, seized or misused.
3. **A human behind every alarm.** No report goes into an empty inbox.
4. **Her voice and choice.** Explain every step before acting, and say clearly when the law requires us to act.
5. **Reach the last girl.** She may have no smartphone, no privacy and little literacy.
6. **Never blame.** No content or staff response asks what she wore or why she was there.

## 2. Problem map

These are starting hypotheses, to be tested by listening to girls (section 12). Many cross the rural and urban line.

| Area | Often sharper in rural settings | Often sharper in urban settings |
| --- | --- | --- |
| Health | Periods, anaemia, distance to a woman doctor | PCOS, body image, confidential advice |
| Mental health | Isolation, family pressure | Exam and work stress, loneliness |
| Violence at home | Little privacy, few places to go | Hidden abuse, controlling behaviour |
| Public safety | Unsafe routes, poor transport | Harassment on transit and at work |
| Online | Shared phones, morphed photos | Stalking, blackmail, image abuse |
| Education | Dropout, no toilets or transport | Coaching and hostel safety |
| Marriage and dowry | Child marriage, forced engagement | Coercion, dowry demands |
| Money and rights | No ID or bank account, unaware of schemes | Job fraud, workplace rights |

## 3. Users and roles

| Role | Can do | Limit |
| --- | --- | --- |
| Visitor girl (no account) | Read, find help, use quick exit, call helplines | Nothing stored |
| Registered girl | Ask questions, open and track a case | Sees only her own data |
| Trusted helper (ASHA, Anganwadi worker, teacher) | Assist a girl and refer her | No access to her case without permission |
| Counsellor | Handle assigned cases | Assigned cases only |
| Doctor or legal volunteer | Answer referred questions | Sees only what is needed |
| Safeguarding lead | Escalate urgent and child cases | Every action logged |
| Content editor | Publish reviewed content | No case access |
| System admin | Manage accounts and security | Cannot read case contents |

All staff and volunteers need identity checks, background verification, safeguarding training and a signed code of conduct before access.

## 4. Scope

**Release 1 (pilot):** emergency help, verified service directory, health and rights library, anonymous questions, confidential case reporting, counsellor console, period tracker.

**Release 2:** voice line (IVR), offline mode, helper mode, teleconsultation, scholarships and schemes finder.

**Later:** moderated peer circles, mentorship, skills and jobs, anonymised district reports for advocacy.

**Not building:** open public chat, private messaging between users, public profiles, naming of alleged offenders, live location tracking by default, AI that handles crises or diagnoses.

## 5. Functional requirements

Priority: **M** must have for the pilot, **S** should have soon after, **C** could have later.

### 5.1 Safety and emergency

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | One-tap call to 112, women helpline 181, child helpline 1098, cyber fraud helpline 1930 and Tele-MANAS 14416 from every screen | M |
| FR-02 | Quick exit button that jumps to a neutral site, with a plain warning that it does not erase all browsing history | M |
| FR-03 | Guide on hiding her use of the platform and on the limits of that | M |
| FR-04 | Personal safety plan she can build without saving it on the server | S |
| FR-05 | Alert to chosen trusted contacts, only when she triggers it | C |

### 5.2 Reporting and cases

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-10 | Ask for help by text in under 2 minutes, with no real name required | M |
| FR-11 | Before she types, explain who will read it and when we must report | M |
| FR-12 | Triage into urgent, high and routine, decided by a trained person | M |
| FR-13 | She gets a case code and can check replies without a phone number | M |
| FR-14 | She chooses how and when we may contact her, or not at all | M |
| FR-15 | Unanswered urgent cases escalate automatically to the safeguarding lead | M |
| FR-16 | Referral to One Stop Centre, police, Child Welfare Committee, legal aid or clinic, with status tracking | M |
| FR-17 | Evidence upload, encrypted and stripped of location data in shared copies, with the original preserved | S |

### 5.3 Health

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-20 | Age-appropriate library on periods, anaemia, nutrition, PCOS, reproductive and mental health, reviewed by named doctors | M |
| FR-21 | Anonymous question to a woman doctor, with a stated reply time | M |
| FR-22 | Danger signs that tell her to go to a hospital now | M |
| FR-23 | Private period tracker, stored on her device only, off by default | M |
| FR-24 | Directory of adolescent health clinics and women doctors | M |

### 5.4 Online safety

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-30 | Step-by-step help for blackmail, fake profiles and leaked images | M |
| FR-31 | Links to Take It Down (under 18) and StopNCII (18 and over) for image removal, plus the national cybercrime portal | M |
| FR-32 | Never ask her to upload an intimate image to us | M |

### 5.5 Rights, education and livelihood

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-40 | Plain-language rights guides: child marriage, domestic violence, dowry, stalking, workplace harassment | M |
| FR-41 | Scholarship and government scheme finder with eligibility and documents needed | S |
| FR-42 | School dropout help and re-enrolment referral | S |
| FR-43 | Verified skills and job listings with fraud warnings | C |

### 5.6 Directory, content and administration

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-50 | Services searchable by district and need, each with a last-verified date | M |
| FR-51 | Entries not re-checked in 90 days are flagged | M |
| FR-52 | Content workflow: draft, expert review, publish, review date | M |
| FR-53 | Role-based access and a tamper-evident audit log | M |
| FR-54 | Dashboard of response times and case types, with small numbers hidden so no girl can be identified | S |

## 6. Reaching rural and excluded girls

- Works on a cheap Android phone and a slow connection; a first page under 500 KB.
- Audio versions and simple icons for girls who read little.
- Toll-free missed-call or voice line for girls without a smartphone.
- Emergency numbers and key guides available offline.
- Safe use on a shared phone: no saved login and no revealing notifications, app name or SMS text.
- Access points through schools, Anganwadi centres and health workers, with a private way to use them.
- Screen reader support and WCAG 2.2 AA for girls with disabilities.

## 7. Non-functional requirements

| Area | Target |
| --- | --- |
| Speed | Main pages load within 3 seconds on 3G |
| Availability | 99.5% monthly; helpline numbers work offline |
| Security | Encryption in transit and at rest; two-factor login for all staff; OWASP ASVS Level 2 |
| Testing | Independent security test before launch, then yearly |
| Backup | Daily encrypted backups; restore tested every quarter |
| Privacy | No ad trackers, no third-party analytics on help pages |
| Retention | A written deletion period for each data type |

## 8. Legal and ethical requirements

A lawyer must confirm this list before the pilot.

- **POCSO Act, 2012:** knowledge of a sexual offence against a child must be reported. Every anonymous and chat flow must be designed around this.
- **DPDP Act, 2023 and Rules, 2025:** data of anyone under 18 needs verifiable parental consent, with limited exemptions, and tracking of children is restricted. The main duties are due from May 2027; build for them now.
- **The conflict to solve:** a parent may be the source of harm. Allow reading and calling helplines with no account or data, and get legal advice on which exemptions cover counselling and safety.
- **Other laws to cover:** Prohibition of Child Marriage Act, Domestic Violence Act, Dowry Prohibition Act, POSH Act, IT Act and Bharatiya Nyaya Sanhita.
- **Ownership:** a registered organisation must be legally responsible. One developer should not hold girls’ case data alone.

## 9. People and operations

The software is the smaller half. Before launch we need:

- At least two trained women counsellors and a safeguarding lead.
- Published service hours. Outside them, the screen says no one is reading now and shows 112, 181 and 1098.
- Proposed reply targets: urgent within 15 minutes during service hours, high within 4 hours, routine within 2 working days.
- Written protocols for immediate danger, suicide risk, child abuse, child marriage and image blackmail.
- Partners: One Stop Centre, District Child Protection Unit, legal services authority, health department, schools and local women’s groups.
- Supervision and rest for counsellors.

## 10. Key use cases

1. **A 15-year-old is being married next month.** She or a friend calls or writes. The safeguarding lead assesses risk and alerts the child protection system, without tipping off the family first.
2. **A college student is blackmailed with photos.** She gets immediate steps: do not pay, keep evidence, report. A counsellor supports her through removal and complaint.
3. **A village girl with heavy periods and no smartphone.** She uses the voice line, hears danger signs and is referred to a woman doctor.
4. **A girl is being watched while browsing.** She taps quick exit and finds no notification or message afterwards.

## 11. Risks

| Risk | Response |
| --- | --- |
| Family discovers her use | Discreet design, quick exit, safe contact rules |
| Data breach | Minimal data, encryption, strict access |
| Predator poses as a girl or helper | No user-to-user messaging; staff vetting |
| Urgent case missed | Escalation timer and named duty person |
| Community backlash | Work with schools, health workers and respected local women; lead with health and education |
| Funding ends and service stops | Twelve months of staffing secured before launch; a closure plan for data |

## 12. Before design starts

1. Hold small listening sessions with girls in at least three villages and two urban areas, run by trained women, with consent and no recording of names.
2. Meet the partners in section 9 and test-call every helpline.
3. Decide who owns and funds the service.
4. Confirm pilot area, ages and languages.
5. Then produce user journeys, screen designs, data model and architecture.

**Pilot success measures:** urgent replies on time, referrals completed, girls saying they felt safe and heard, and zero privacy incidents. Page views are not success.

## 13. Tools

### 13.1 Tools for girls inside the platform

| Tool | What it does | Release |
| --- | --- | --- |
| Help now | Calls the right helpline in one tap | 1 |
| Quick exit | Leaves the site at once | 1 |
| Ask privately | Anonymous question to a doctor or counsellor | 1 |
| Case tracker | Follows her request with a case code | 1 |
| Service finder | Finds verified help by district and need | 1 |
| Online safety checklist | Secures accounts and handles blackmail | 1 |
| Safety planner | Builds a plan kept off the server | 2 |
| Scheme and scholarship finder | Shows eligibility and documents | 2 |
| Period tracker | Private, on her device, off by default | 1 |

### 13.2 Proposed tools for building it

A starting proposal, to be confirmed at design stage.

| Purpose | Tool |
| --- | --- |
| Screens and user journeys | Figma |
| Diagrams | draw.io |
| Web app, installable with offline pages | Next.js as a progressive web app |
| Database and login | PostgreSQL with row-level security (Supabase, India region) |
| Case management | Evaluate Primero, an open-source child protection system, before building our own |
| Voice line | An Indian IVR provider such as Exotel |
| Code and task tracking | GitHub |
| Security testing | OWASP ZAP, dependency scanning, independent penetration test |
| Accessibility and speed testing | Lighthouse, axe, a real low-cost phone |
| Uptime and errors | Self-hosted monitoring that records no personal data |

## 14. Period tracker and health tools

### 14.1 Period tracker

She enters the first day of her last period. Everything else is optional.

| ID | Requirement |
| --- | --- |
| PT-01 | Record start date, end date, flow and pain |
| PT-02 | Show days since the last period started |
| PT-03 | Estimate the next period as a date range, after at least 3 recorded cycles |
| PT-04 | Allow “I don’t remember the date” and start from the next period |
| PT-05 | Keep data on her device only, with a PIN and one-tap delete |
| PT-06 | Offer a no-save mode for shared phones |
| PT-07 | No ovulation or fertility prediction, and no guessing at pregnancy |
| PT-08 | Reminders off by default, with neutral wording |

### 14.2 When the tracker tells her to see a doctor

A doctor must approve these rules and messages before launch. Sources: [adolescent cycle review](https://pubmed.ncbi.nlm.nih.gov/35527220/) and [evaluation criteria](https://pmc.ncbi.nlm.nih.gov/articles/PMC2755071).

| What she records | Message |
| --- | --- |
| No first period by age 15 | Please see a doctor |
| No period for 3 months | Please see a doctor |
| Periods often closer than 21 days or further apart than 45 | Please see a doctor |
| Bleeding for 8 days or more | Please see a doctor |
| Soaking a pad every 1 to 2 hours | See a doctor today |
| Heavy bleeding with fainting or severe weakness | Call 112 or go to hospital now |

### 14.3 Other tools

| Tool | What it does | Release |
| --- | --- | --- |
| Pain and symptom diary | Keeps a summary she can show a doctor | 1 |
| Anaemia check | Asks about symptoms and advises a blood test, without diagnosing | 1 |
| “Is this abuse?” check | Simple questions, then a route to help | 1 |
| Mood check-in | Offers support and Tele-MANAS 14416; urgent answers show emergency help at once | 2 |
| Medicine reminder | Iron or prescribed tablets, with neutral wording | 2 |
| Vaccine guide | HPV and other vaccines, and where to get them | 2 |
| Doctor visit notes | Helps her prepare what to say and ask | 2 |

All tools follow the same rules: no account needed, nothing sent to us unless she chooses, and no diagnosis. Girls without a smartphone get a printed period calendar and the voice line.
