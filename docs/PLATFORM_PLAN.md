# Platform plan

Status: Milestone 1 implemented. Everything below marked M2 to M6 is design, not code.

## 1. Assessment (1 December 2026)

| Area | State |
|---|---|
| Next.js site | Working public pages, Hindi content, design system, SEO. Kept at the repository root. |
| Contact and membership forms | Validated, saved to PostgreSQL, rate limited. Membership form is an interim application without login. |
| Donations | Razorpay order plus signature-verified webhook. Tested against a stub, never against real Razorpay. Its webhook rules are reused for membership fees. |
| `backend/` | Health and readiness endpoints only. Rebuilt in M2 with SQLAlchemy and Alembic. |
| Email | Queued in `email_outbox`; no sender exists. |
| Gallery | JSON file behind `getGallery()`. Moves to the database in M5. |
| Login, dashboard, booking, admin | Do not exist. |
| GitHub | No remote configured; nothing pushed. |
| Hosting | Nothing deployed. The domain serves a WordPress site. |

### Update, 1 December 2026
Registration, subscription payment, member login and a basic dashboard are implemented inside the Next.js app (migrations 003 and 004), because no VPS for FastAPI exists yet. Two rules differ from the original brief at the owner's request: only approved members can log in (applicants follow their status on `/register/payment`), and passwords use bcrypt over a SHA-256 digest. Email verification, emailed password reset, booking and the admin portal are still to be built.

## 2. Decisions

1. **FastAPI owns members, payments, bookings and admin.** Next.js renders pages and proxies `/api/v1/*` to it, so session cookies stay first-party. Authorization is enforced only in FastAPI, never by hiding UI.
2. **Alembic becomes the only migration tool in M2**, with a baseline matching `database/migrations` 001 and 002.
3. **Sessions are opaque random tokens**, stored hashed, in HttpOnly Secure SameSite cookies. Revocable, unlike JWTs. Admin sessions are separate and shorter, with TOTP.
4. **Argon2id** passwords; single-use, hashed, expiring tokens for verification and reset.
5. **The account, the application and the payment have independent statuses.** Login needs a verified email; booking needs an active membership.
6. **Money is integer paise.** Fees are dated rows edited by admins; each payment stores the amount it was created with.
7. **Emails use the outbox**, sent by a worker with bounded retries and logged in `email_logs`.
8. **Permissions, not role names, are checked in code.** Roles are editable bundles of permissions.

## 3. Identity documents: decision required before M2

The brief asks for a stored Aadhaar photo or PDF. UIDAI is reported (Daily Pioneer, 5 November 2026) as saying that keeping an Aadhaar photocopy as proof of verification is **not permitted under the Aadhaar Act**. UIDAI offers registration as an Offline Verification Seeking Entity (OVSE). We have not read the notified regulation itself; the trust should get legal advice.

Recommended: verify once through UIDAI offline verification (after OVSE registration if required), or accept another ID, and store only the result, method, verifier and time. On 1 December 2026 the owner asked for Aadhaar upload to be built. It is implemented with AES-256-GCM encryption in PostgreSQL, consent, and deletion on decision or after 90 days, and stays off until `DOCUMENT_ENCRYPTION_KEY` is set. Legal advice is still recommended before launch.

Whatever is chosen: private bucket, random object keys, no public URLs, streaming through an authorized endpoint, `documents.verify` permission only, explicit versioned consent, every view written to `audit_logs`, automatic deletion after verification. Super Admin does not get document access implicitly.

Personal photographs use a different bucket and are decoded and re-encoded on upload to strip metadata.

## 4. Database architecture

All tables: `uuid` key, `created_at`, `updated_at`. `deleted_at` only where restoring makes sense (gallery, activities, announcements).

| Table | Key columns and rules |
|---|---|
| `users` | email UNIQUE (lowercased), password_hash NULL until set, email_verified_at, disabled_at |
| `sessions`, `auth_tokens` | token_hash UNIQUE, expires_at; purpose on auth_tokens |
| `member_profiles` | user_id UNIQUE FK, full_name, mobile, address, photo_key |
| `membership_applications` | user_id FK, status; one open application per user (partial unique index) |
| `membership_documents` | application_id FK, storage_key, kind, sha256, consent_version, delete_after, deleted_at |
| `memberships` | user_id FK, member_no UNIQUE, starts_on, ends_on, suspended_at |
| `membership_fees` | category, amount_paise > 0, valid_from, valid_to; no overlapping periods (exclusion constraint) |
| `payments` | application_id FK, amount_paise, status, razorpay_order_id UNIQUE, razorpay_payment_id UNIQUE |
| `payment_webhook_events` | event_id PRIMARY KEY (exists) |
| `activities` | kind (`seva`, `bhojan`), name, eligibility, deleted_at |
| `activity_schedules` | activity_id, weekday rule, times, capacity, deadline offset, valid_from, valid_to |
| `booking_slots` | activity_id, schedule_id NULL, slot_date, start/end, capacity, booked, deadline, status; CHECK (booked BETWEEN 0 AND capacity); UNIQUE (schedule_id, slot_date) |
| `bookings` | slot_id, user_id, status, expires_at, internal_notes; UNIQUE (slot_id, user_id) WHERE status holds a seat |
| `booking_status_history`, `booking_attendance` | who, when, from, to; one attendance row per booking |
| `gallery_categories`, `gallery_images` | storage keys, title, description, event_date, published_at |
| `announcements`, `notifications` | audience; user_id, read_at |
| `email_outbox`, `email_logs` | queue; one log row per attempt |
| `admin_users`, `admin_roles`, `admin_permissions`, join tables | permission key UNIQUE |
| `audit_logs` | actor, action, entity, metadata without personal data; application role has no UPDATE or DELETE |
| `public_profile_consents` | user_id, granted, text_version; append-only, latest row wins |
| `site_settings` | booking rules, contact details, navigation text |

### Membership states
`Draft > Submitted > Payment Pending > Under Review > Approved | Rejected`; `Approved <> Suspended`.
Only the webhook moves `Payment Pending > Under Review`. Payments: `Not Started > Pending > Successful | Failed`; `Successful > Refunded`. A failed payment can be retried and can still become Successful from a valid capture.

### Booking capacity
A seat is held from the moment of the request, so two people can never be promised the same place. Statuses Requested, Pending Admin Approval, Approved, Completed and No Show hold a seat; Rejected and Cancelled do not.

Request, in one transaction:
```sql
UPDATE booking_slots SET booked = booked + 1
 WHERE id = :slot AND status = 'open' AND deadline > now() AND booked < capacity
RETURNING id;            -- no row: full or closed, stop
INSERT INTO bookings ...; -- unique violation: duplicate, whole transaction rolls back
```
The row lock serialises rivals, and the CHECK constraint is a second barrier. Release updates the booking only if its current status holds a seat, and decrements only when that update changed a row, so a repeated cancel cannot free two seats. Rescheduling locks both slots in id order to avoid deadlock. Capacity cannot be lowered below `booked`. Unanswered requests expire by worker.

The schedule generator inserts with `ON CONFLICT (schedule_id, slot_date) DO NOTHING`, so rerunning it is safe and never overwrites edited slots.

### Roles
| Role | Permissions |
|---|---|
| Super Admin | Roles, settings, everything except identity documents unless granted |
| Admin | Members, bookings, gallery, content, announcements |
| Membership Verification Officer | Applications and identity documents |
| Seva Coordinator | Activities, slots, bookings, attendance |
| Finance Officer | Fees, payments, refunds, payment reports |
| Gallery Manager | Gallery |

## 5. Hosting and deployment

| Part | Where |
|---|---|
| Next.js (repository root) | Hostinger Business Node.js app from GitHub, Root directory `./` |
| `backend/` and worker | Hostinger VPS (Docker) at `api.kumbhswar365birth.com`, behind Caddy or Nginx with HTTPS |
| PostgreSQL | Managed provider in an Indian region; or the same VPS with off-site backups |
| Files | Two private S3-compatible buckets and one public gallery bucket |
| Email | Hostinger SMTP for donations@kumbhswar365birth.com, with SPF, DKIM and DMARC |

Hostinger documents Python as VPS-only. PostgreSQL does not appear in its shared plan limits. Deploying on the live domain replaces WordPress, so use a subdomain first and back up.

**Git:** `main` is deployable; one branch and pull request per milestone; CI runs lint, types, tests and build.
**Backup:** daily encrypted `pg_dump` kept 30 days off-site plus provider point-in-time recovery; bucket versioning except for identity documents; restore rehearsed before launch.

## 6. Milestones

| | Scope | Must pass |
|---|---|---|
| M1 | Monorepo, public pages, navigation | Types, lint, build, browser checks |
| M2 | FastAPI core, Alembic, registration (React Hook Form and Zod), email verification, password, private uploads | Registration, authentication, document access tests |
| M3 | Fees, payments, verification, member dashboard | Webhook forgery, replay, amount and authorization tests |
| M4 | Activities, slots, generator, booking, approval | 50 simultaneous requests for 1 seat give exactly 1 booking |
| M5 | Admin portal, gallery, directory, email, reports | Every role against every permission |
| M6 | Security and load testing, backups, production | Restore rehearsal, live Razorpay test payment |

## 7. Needed from the trust

1. GitHub repository URL (private).
2. Decision on section 3.
3. Membership categories and whether membership is yearly or lifetime.
4. VPS and PostgreSQL choice (M2 can be built without them).
5. SMTP credentials, phone number and Razorpay keys, entered only in environment settings, never in chat or Git.
